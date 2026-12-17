import fs from 'node:fs';
import { Router } from 'express';
import mime from 'mime-types';
import { db } from '../db.js';
import { clientIp, requireRole } from '../middleware/auth.js';
import { audit } from '../services/audit.js';
import { userUsage, spaceUsage, assertQuota } from '../services/quota.js';
import { defaultPolicy, storeObject, objectPath, releaseObject, xAccelPath } from '../services/storage.js';
import { USE_X_ACCEL } from '../config.js';
import {
  MAX_UPLOAD_BYTES,
  getSession,
  findSession,
  createSession,
  listUploaded,
  saveChunkStream,
  expectedChunkSize,
  assemble,
  removeSession,
  sweepExpiredSessions,
} from '../services/chunks.js';
import {
  ensureNodeLink,
  removeNodeLink,
  removeSubtreeLinks,
  syncMovedNode,
  segmentsForNode,
  mirrorPathFor,
} from '../services/mirror.js';
import { ah } from '../utils/async.js';
import { now, safeName, toInt, contentDisposition, safeInlineMime, extName } from '../utils/misc.js';
import { accessRoot } from '../services/smb.js';
import { extractWordText } from '../services/docText.js';

const router = Router();

// 个人文件能力仅开放给普通员工（R3）与部门管理员（R2）；系统管理员默认无文件内容访问，外部协作暂不支持文件操作
router.use(requireRole('R2', 'R3'));

/** 统一节点出参，避免把 hash / policy_id 等内部字段暴露给前端 */
function serialize(node) {
  return {
    id: node.id,
    parentId: node.parent_id,
    name: node.name,
    type: node.type,
    size: node.size,
    mime: node.mime,
    shareable: !!node.shareable,
    deletedAt: node.deleted_at,
    createdAt: node.created_at,
    updatedAt: node.updated_at,
    // normal=我的文件；personal=个人空间（仅本人可见）
    space: node.space || 'normal',
    // 客户端加密文件：服务端仅保存密文，下载后需在浏览器端用本地密钥解密
    encrypted: !!node.encrypted,
  };
}

/** 个人空间操作写入审计明细时隐去文件名，避免管理员通过审计日志获知私人文件信息 */
function auditDetail(node, detail = {}) {
  if (node?.space !== 'personal') return detail;
  const { name, from, to, ...rest } = detail;
  return rest;
}

async function getNode(id) {
  return await db.prepare('SELECT * FROM nodes WHERE id = ?').get(id);
}

/**
 * 校验节点归属：必须是当前用户、未删除的文件/文件夹。
 * 统一返回 404，避免通过状态码判断资源是否存在（防止横向越权探测）。
 */
async function ensureOwned(req, res) {
  const node = await getNode(toInt(req.params.id));
  if (!node || node.owner_id !== req.user.id || node.deleted_at) {
    res.status(404).json({ code: 'NOT_FOUND', message: '文件不存在或无权访问' });
    return null;
  }
  return node;
}

/** 目标目录必须属于当前用户且为未删除的文件夹；null 表示根目录 */
async function ensureFolder(userId, parentId) {
  if (parentId === null || parentId === undefined) return null;
  const folder = await getNode(parentId);
  if (!folder || folder.type !== 'folder' || folder.owner_id !== userId || folder.deleted_at) {
    const err = new Error('目标目录不存在或无权访问');
    err.status = 400;
    err.code = 'INVALID_PARENT';
    throw err;
  }
  return folder;
}

async function siblingExists(ownerId, parentId, name, excludeId = 0) {
  const row = await db
    .prepare(
      `SELECT id FROM nodes WHERE owner_id = ? AND parent_id IS ? AND name = ? AND deleted_at IS NULL AND id != ?`
    )
    .get(ownerId, parentId, name, excludeId);
  return !!row;
}

/**
 * 同级重名处理：存在同名时自动追加 (1)、(2)…，并保留扩展名，
 * 避免上传/新建时直接失败，也保证物理路径唯一。
 */
async function uniqueName(ownerId, parentId, rawName) {
  const name = safeName(rawName) || '未命名';
  if (!(await siblingExists(ownerId, parentId, name))) return name;
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : '';
  let i = 1;
  while (await siblingExists(ownerId, parentId, `${base} (${i})${ext}`)) i += 1;
  return `${base} (${i})${ext}`;
}

/** 找出节点及其所有后代 id（用于删除 / 回收站） */
async function subtreeIds(rootId) {
  const rows = await db
    .prepare(
      `WITH RECURSIVE sub(id) AS (
         SELECT id FROM nodes WHERE id = ?
         UNION ALL
         SELECT n.id FROM nodes n JOIN sub ON n.parent_id = sub.id
       ) SELECT id FROM sub`
    )
    .all(rootId);
  return rows.map((r) => r.id);
}

/** 判断 nodeId 是否位于 ancestorId 的子树中（移动目录时用于阻止移入自身） */
async function isDescendant(nodeId, ancestorId) {
  let current = await getNode(nodeId);
  while (current) {
    if (current.id === ancestorId) return true;
    if (current.parent_id == null) return false;
    current = await getNode(current.parent_id);
  }
  return false;
}

/** 任一祖先目录被设为“禁止分享”时，后代文件也不可外链（权限向下继承） */
async function ancestorsShareable(node) {
  let current = node;
  while (current) {
    if (current.shareable === 0) return false;
    if (current.parent_id == null) return true;
    current = await getNode(current.parent_id);
  }
  return true;
}

// 文件历史版本上限：保留最近 10 个（满足“≥5 个可一键恢复”的要求）
const MAX_VERSIONS = 10;

async function nextVersionNo(nodeId) {
  const row = await db
    .prepare('SELECT COALESCE(MAX(version_no), 0) AS m FROM file_versions WHERE node_id = ?')
    .get(nodeId);
  return Number(row.m) + 1;
}

/** 把节点当前内容快照为一条历史版本（引用权从节点转移到版本行，不增减对象引用计数） */
async function snapshotVersion(node, uploaderId) {
  await db.prepare(
    `INSERT INTO file_versions (node_id, version_no, hash, size, mime, policy_id, uploader_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(node.id, await nextVersionNo(node.id), node.hash, node.size, node.mime, node.policy_id, uploaderId, now());
}

/** 仅保留最近 MAX_VERSIONS 个历史版本，多余的行释放对应对象引用后删除 */
async function pruneVersions(nodeId) {
  const rows = await db
    .prepare('SELECT * FROM file_versions WHERE node_id = ? ORDER BY version_no DESC')
    .all(nodeId);
  const drop = rows.slice(MAX_VERSIONS);
  for (const row of drop) {
    await db.prepare('DELETE FROM file_versions WHERE id = ?').run(row.id);
    if (row.hash) await releaseObject(row.hash);
  }
}

router.get('/', ah(async (req, res) => {
  // parentId 为空/null/空串都表示根目录；否则必须先校验目标目录归属
  const parentParam = req.query.parentId;
  const parentId =
    parentParam === undefined || parentParam === 'null' || parentParam === '' ? null : toInt(parentParam);
  if (parentId !== null) await ensureFolder(req.user.id, parentId);
  const rows = await db
    .prepare(
      // 「个人空间」始终置顶；其余文件夹排在文件前面，同类型按名称不区分大小写排序
      `SELECT * FROM nodes WHERE owner_id = ? AND parent_id IS ? AND deleted_at IS NULL
       ORDER BY CASE WHEN space = 'personal' THEN 0 ELSE 1 END,
                CASE type WHEN 'folder' THEN 0 ELSE 1 END, name COLLATE NOCASE`
    )
    .all(req.user.id, parentId);
  res.json({
    parentId,
    items: rows.map(serialize),
    usage: await userUsage(req.user),
  });
}));

router.get('/breadcrumb', ah(async (req, res) => {
  const parentParam = req.query.parentId;
  const trail = [];
  let currentId = parentParam === undefined || parentParam === 'null' || parentParam === '' ? null : toInt(parentParam);
  let guard = 0;
  // guard 防止历史脏数据形成父子环时死循环
  while (currentId !== null && guard < 64) {
    const node = await getNode(currentId);
    if (!node || node.owner_id !== req.user.id) break;
    trail.unshift({ id: node.id, name: node.name, space: node.space || 'normal' });
    currentId = node.parent_id;
    guard += 1;
  }
  res.json({ items: trail });
}));

router.get('/search', ah(async (req, res) => {
  // 仅搜索当前用户自己的文件，LIKE 参数走预编译占位符，避免 SQL 注入
  const q = String(req.query.q || '').trim();
  if (!q) return res.json({ items: [] });
  const rows = await db
    .prepare(
      `SELECT * FROM nodes WHERE owner_id = ? AND deleted_at IS NULL AND type = 'file' AND name LIKE ?
       ORDER BY updated_at DESC LIMIT 100`
    )
    .all(req.user.id, `%${q}%`);
  res.json({ items: rows.map(serialize) });
}));

/** 当前用户的全部目录（供移动文件时选择目标路径） */
router.get('/folders', ah(async (req, res) => {
  const rows = await db
    .prepare(
      `SELECT * FROM nodes WHERE owner_id = ? AND type = 'folder' AND deleted_at IS NULL
       ORDER BY name COLLATE NOCASE`
    )
    .all(req.user.id);
  const byId = new Map(rows.map((row) => [row.id, row]));
  // 用内存 Map 向上回溯拼出完整逻辑路径，供移动弹窗展示
  const pathOf = (row) => {
    const names = [];
    let current = row;
    let guard = 0;
    while (current && guard < 64) {
      names.unshift(current.name);
      current = current.parent_id ? byId.get(current.parent_id) : null;
      guard += 1;
    }
    // 个人空间自身的名字已包含在回溯路径中，不再追加「全部文件」前缀
    return [...(row.space === 'personal' ? [] : ['全部文件']), ...names].join(' / ');
  };
  res.json({
    items: rows.map((row) => ({
      id: row.id,
      parentId: row.parent_id,
      name: row.name,
      space: row.space || 'normal',
      path: pathOf(row),
    })),
  });
}));

router.get('/usage', ah(async (req, res) => {
  res.json(await userUsage(req.user));
}));

router.post('/folders', ah(async (req, res) => {
  const { parentId = null, name } = req.body || {};
  const pid = parentId === null || parentId === '' ? null : toInt(parentId);
  const parent = await ensureFolder(req.user.id, pid);
  // 「个人空间」为系统分配的保留目录，普通目录不允许占用同名
  if (pid === null && safeName(String(name || '')) === '个人空间') {
    return res.status(400).json({ code: 'RESERVED_NAME', message: '「个人空间」为系统保留目录名称' });
  }
  const space = parent?.space === 'personal' ? 'personal' : 'normal';
  const folderName = await uniqueName(req.user.id, pid, name);
  const ts = now();
  const result = await db
    .prepare(
      `INSERT INTO nodes (owner_id, parent_id, name, type, size, mime, hash, policy_id, shareable, deleted_at, created_at, updated_at, space)
       VALUES (?, ?, ?, 'folder', 0, NULL, NULL, NULL, 1, NULL, ?, ?, ?)`
    )
    .run(req.user.id, pid, folderName, ts, ts, space);
  const node = await getNode(Number(result.lastInsertRowid));
  await audit(req.user, 'file.mkdir', 'folder', node.id, auditDetail(node, { name: folderName }), clientIp(req));
  res.status(201).json(serialize(node));
}));

/* ---------------- 分片上传 / 断点续传 ---------------- */

/** 上传会话只允许创建者本人操作；其他人的会话一律按不存在处理 */
async function ownedSession(req, res) {
  const session = await getSession(req.params.uploadId);
  if (!session || session.owner_id !== req.user.id) {
    res.status(404).json({ code: 'NOT_FOUND', message: '上传会话不存在或已过期，请重新上传' });
    return null;
  }
  return session;
}

async function sessionPayload(session) {
  return {
    uploadId: session.id,
    chunkSize: session.chunk_size,
    totalChunks: session.total_chunks,
    uploaded: listUploaded(session.id, session.total_chunks),
  };
}

/** 初始化上传会话：同一文件（名称+大小+修改时间）重复选择时复用未完成会话，实现断点续传 */
router.post('/uploads/init', ah(async (req, res, next) => {
  try {
    const body = req.body || {};
    const fileName = safeName(String(body.name || ''));
    const size = toInt(body.size, -1);
    if (!fileName) return res.status(400).json({ code: 'INVALID_NAME', message: '文件名不合法' });
    if (size < 0) return res.status(400).json({ code: 'INVALID_SIZE', message: '文件大小不合法' });
    if (size > MAX_UPLOAD_BYTES || size > req.user.single_file_limit_bytes) {
      return res.status(413).json({ code: 'FILE_TOO_LARGE', message: '文件超过允许的单文件大小上限' });
    }
    const nodeId = body.nodeId ? toInt(body.nodeId) : null;
    const parentId =
      body.parentId === null || body.parentId === undefined || body.parentId === ''
        ? null
        : toInt(body.parentId);
    if (nodeId) {
      // 上传新版本：只校验目标文件归属，容量按“新旧大小增量”在完成阶段校验
      const node = await getNode(nodeId);
      if (!node || node.owner_id !== req.user.id || node.deleted_at || node.type !== 'file') {
        return res.status(404).json({ code: 'NOT_FOUND', message: '文件不存在或无权访问' });
      }
    } else {
      const parent = await ensureFolder(req.user.id, parentId);
      // 个人空间使用独立配额；普通目录仍按用户组配额校验
      await assertQuota(req.user, size, parent?.space === 'personal' ? 'personal' : 'normal');
    }
    await sweepExpiredSessions();
    const fingerprint = String(body.fingerprint || '').slice(0, 300);
    const session =
      (await findSession(req.user.id, fingerprint, parentId, nodeId)) ||
      (await createSession({ ownerId: req.user.id, parentId, nodeId, name: fileName, size, fingerprint }));
    res.json(await sessionPayload(session));
  } catch (err) {
    next(err);
  }
}));

/** 查询已上传分片：页面刷新后重新选择同一文件即可从断点继续 */
router.get('/uploads/:uploadId', ah(async (req, res) => {
  const session = await ownedSession(req, res);
  if (!session) return;
  res.json(await sessionPayload(session));
}));

/** 上传单个分片：请求体流式落盘，内存占用与分片大小无关 */
router.put('/uploads/:uploadId/chunks/:index', ah(async (req, res, next) => {
  try {
    const session = await ownedSession(req, res);
    if (!session) {
      req.resume();
      return;
    }
    const index = toInt(req.params.index, -1);
    if (index < 0 || index >= session.total_chunks) {
      req.resume();
      return res.status(400).json({ code: 'INVALID_CHUNK', message: '分片序号超出范围' });
    }
    const expected = expectedChunkSize(session, index);
    const declared = Number(req.headers['content-length']);
    // 浏览器分片请求会带 Content-Length；长度不符直接拒绝，不把错误数据写进磁盘
    if (Number.isFinite(declared) && declared !== expected) {
      req.resume();
      return res.status(400).json({
        code: 'CHUNK_SIZE_MISMATCH',
        message: `分片大小不符（期望 ${expected} 字节，实际 ${declared} 字节）`,
      });
    }
    const received = await saveChunkStream(session.id, index, expected, req);
    res.json({ index, received });
  } catch (err) {
    next(err);
  }
}));

/** 取消上传：删除会话记录与已落地的分片 */
router.delete('/uploads/:uploadId', ah(async (req, res) => {
  const session = await ownedSession(req, res);
  if (!session) return;
  await removeSession(session.id);
  res.json({ ok: true });
}));

/** 新文件落库：合并分片后按内容寻址存储，同内容自动秒传 */
async function saveNewFile(req, session, tmpPath, hash, size) {
  const policy = await defaultPolicy();
  if (!policy) {
    fs.rmSync(tmpPath, { force: true });
    const err = new Error('没有可用的存储策略');
    err.status = 500;
    err.code = 'NO_POLICY';
    throw err;
  }
  const parent = await ensureFolder(req.user.id, session.parent_id);
  const space = parent?.space === 'personal' ? 'personal' : 'normal';
  await assertQuota(req.user, size, space);
  const object = await storeObject(tmpPath, hash, size, policy);
  const name = (await uniqueName(req.user.id, session.parent_id, session.name)) || session.name;
  const mimeType = mime.lookup(name) || 'application/octet-stream';
  const ts = now();
  const result = await db
    .prepare(
      `INSERT INTO nodes (owner_id, parent_id, name, type, size, mime, hash, policy_id, shareable, deleted_at, created_at, updated_at, space, encrypted)
       VALUES (?, ?, ?, 'file', ?, ?, ?, ?, 1, NULL, ?, ?, ?, ?)`
    )
    .run(req.user.id, session.parent_id, name, size, mimeType, object.hash, object.policy_id, ts, ts, space, space === 'personal' ? 1 : 0);
  const node = await getNode(Number(result.lastInsertRowid));
  try {
    // 建立“云盘路径 = 存储介质路径”的镜像硬链接
    await ensureNodeLink(node);
  } catch (err) {
    console.error('[mirror] upload', node.id, err.message);
  }
  await audit(req.user, 'file.upload', 'file', node.id, auditDetail(node, { name, size }), clientIp(req));
  return { ...serialize(node), instant: object.ref_count > 1 };
}

/** 新版本落库：当前内容先快照为历史，再用新对象替换节点内容并裁剪历史 */
async function saveNewVersion(req, session, node, tmpPath, hash, size) {
  if (hash === node.hash) {
    fs.rmSync(tmpPath, { force: true });
    await removeSession(session.id);
    const err = new Error('新版本内容与当前一致，未创建版本');
    err.status = 400;
    err.code = 'SAME_CONTENT';
    throw err;
  }
  // 历史版本保留旧对象（不被配额扣除），因此只需校验净增量是否超限；个人空间按独立配额校验
  const usage = await spaceUsage(req.user, node.space === 'personal' ? 'personal' : 'normal');
  const delta = size - node.size;
  if (usage.quota > 0 && (usage.used + delta) / usage.quota >= 0.95) {
    fs.rmSync(tmpPath, { force: true });
    const err = new Error('配额不足，无法上传新版本');
    err.status = 409;
    err.code = 'QUOTA_LIMIT_EXCEEDED';
    throw err;
  }
  const policy = await defaultPolicy();
  if (!policy) {
    fs.rmSync(tmpPath, { force: true });
    const err = new Error('没有可用的存储策略');
    err.status = 500;
    err.code = 'NO_POLICY';
    throw err;
  }
  const object = await storeObject(tmpPath, hash, size, policy);
  // 旧内容快照为历史版本；再以新内容替换节点
  await snapshotVersion(node, req.user.id);
  const ts = now();
  const mimeType = mime.lookup(node.name) || node.mime || 'application/octet-stream';
  await db.prepare('UPDATE nodes SET hash = ?, size = ?, mime = ?, policy_id = ?, encrypted = ?, updated_at = ? WHERE id = ?').run(
    object.hash,
    size,
    mimeType,
    object.policy_id,
    node.space === 'personal' ? 1 : 0,
    ts,
    node.id
  );
  const updated = await getNode(node.id);
  // 内容已换，删除旧镜像硬链接并按新对象重建
  try {
    await removeNodeLink(node);
  } catch (err) {
    console.error('[mirror] version remove', node.id, err.message);
  }
  try {
    await ensureNodeLink(updated);
  } catch (err) {
    console.error('[mirror] version ensure', node.id, err.message);
  }
  await pruneVersions(node.id);
  await audit(req.user, 'file.new_version', 'file', node.id, auditDetail(node, { name: node.name, size }), clientIp(req));
  return { ...serialize(updated), instant: object.ref_count > 1 };
}

/** 完成上传：校验分片齐全后合并（同时计算哈希）并落库 */
router.post('/uploads/:uploadId/complete', ah(async (req, res, next) => {
  const session = await ownedSession(req, res);
  if (!session) return;
  const uploaded = listUploaded(session.id, session.total_chunks);
  if (uploaded.length !== session.total_chunks) {
    return res.status(409).json({
      code: 'CHUNK_MISSING',
      message: `还有 ${session.total_chunks - uploaded.length} 个分片未上传，请继续上传`,
    });
  }
  try {
    const { tmpPath, hash, size } = await assemble(session);
    let payload;
    if (session.node_id) {
      const node = await getNode(session.node_id);
      if (!node || node.owner_id !== req.user.id || node.deleted_at || node.type !== 'file') {
        fs.rmSync(tmpPath, { force: true });
        return res.status(404).json({ code: 'NOT_FOUND', message: '文件不存在或无权访问' });
      }
      payload = await saveNewVersion(req, session, node, tmpPath, hash, size);
    } else {
      payload = await saveNewFile(req, session, tmpPath, hash, size);
    }
    // 落库成功后分片与合并临时文件都已无用
    await removeSession(session.id);
    res.status(201).json(payload);
  } catch (err) {
    next(err);
  }
}));

router.patch('/:id', ah(async (req, res) => {
  const node = await ensureOwned(req, res);
  if (!node) return;
  const { name, shareable } = req.body || {};
  let changed = null;
  let oldSegments = null;
  if (name !== undefined) {
    if (node.space === 'personal' && node.parent_id === null) {
      return res.status(403).json({ code: 'PERSONAL_ROOT', message: '个人空间为系统目录，不支持重命名' });
    }
    const newName = safeName(name);
    if (!newName) return res.status(400).json({ code: 'INVALID_NAME', message: '名称不能为空' });
    if (await siblingExists(req.user.id, node.parent_id, newName, node.id)) {
      return res.status(409).json({ code: 'NAME_EXISTS', message: '同级目录已存在同名文件' });
    }
    // 必须在 UPDATE 之前记录旧路径片段，数据库更新后就无法再推算出旧物理路径
    oldSegments = await segmentsForNode(node);
    await db.prepare('UPDATE nodes SET name = ?, updated_at = ? WHERE id = ?').run(newName, now(), node.id);
    changed = newName;
    try {
      // 同步重命名整棵子树的物理镜像（目录重命名时子文件路径也会变化）
      await syncMovedNode(node.id, oldSegments);
    } catch (err) {
      console.error('[mirror] rename', node.id, err.message);
    }
    await audit(req.user, 'file.rename', node.type, node.id, auditDetail(node, { from: node.name, to: newName }), clientIp(req));
  }
  if (shareable !== undefined) {
    await db.prepare('UPDATE nodes SET shareable = ?, updated_at = ? WHERE id = ?').run(
      shareable ? 1 : 0,
      now(),
      node.id
    );
    await audit(
      req.user,
      'file.shareable',
      node.type,
      node.id,
      auditDetail(node, { name: node.name, shareable: !!shareable }),
      clientIp(req)
    );
  }
  res.json(serialize(await getNode(node.id)));
}));

/** 移动文件/文件夹到指定目录 */
router.post('/:id/move', ah(async (req, res) => {
  const node = await ensureOwned(req, res);
  if (!node) return;
  // 个人空间根目录为系统目录，不允许移动
  if (node.space === 'personal' && node.parent_id === null) {
    return res.status(403).json({ code: 'PERSONAL_ROOT', message: '个人空间为系统目录，不支持移动' });
  }
  const raw = req.body?.targetParentId;
  const targetId = raw === null || raw === undefined || raw === '' || raw === 'root' ? null : toInt(raw);
  const targetFolder = await ensureFolder(req.user.id, targetId);
  // 个人空间与「我的文件」物理隔离，禁止跨空间移动
  const targetSpace = targetFolder?.space === 'personal' ? 'personal' : 'normal';
  if ((node.space || 'normal') !== targetSpace) {
    return res.status(400).json({
      code: 'CROSS_SPACE',
      message: '「个人空间」与「我的文件」之间不支持移动',
    });
  }
  if (node.parent_id === targetId) {
    return res.status(400).json({ code: 'SAME_PARENT', message: '文件已在该目录中' });
  }
  // 移动前做三项校验：目标目录归属、是否移入自身子树、目标目录是否重名
  if (node.type === 'folder' && targetId !== null && (await isDescendant(targetId, node.id))) {
    return res.status(400).json({ code: 'INVALID_TARGET', message: '不能移动到自身或其子目录' });
  }
  if (await siblingExists(req.user.id, targetId, node.name, node.id)) {
    return res.status(409).json({ code: 'NAME_EXISTS', message: '目标目录已存在同名文件' });
  }
  // 同样先保存旧路径片段，再更新 parent_id，最后按新路径重建镜像并删除旧文件
  const oldSegments = await segmentsForNode(node);
  await db.prepare('UPDATE nodes SET parent_id = ?, updated_at = ? WHERE id = ?').run(targetId, now(), node.id);
  try {
    await syncMovedNode(node.id, oldSegments);
  } catch (err) {
    console.error('[mirror] move', node.id, err.message);
  }
  await audit(
    req.user,
    'file.move',
    node.type,
    node.id,
    auditDetail(node, { name: node.name, from: node.parent_id, to: targetId }),
    clientIp(req)
  );
  res.json(serialize(await getNode(node.id)));
}));

/** 查看文件逻辑路径与物理存储位置 */
router.get('/:id/path', ah(async (req, res) => {
  const node = await ensureOwned(req, res);
  if (!node) return;
  const names = [];
  let current = node;
  let guard = 0;
  while (current && guard < 64) {
    names.unshift(current.name);
    current = current.parent_id ? await getNode(current.parent_id) : null;
    guard += 1;
  }
  const logicalPath = ['全部文件', ...names].join(' / ');
  const relativePath = names.join(' / ');
  let storage = null;
  if (node.type === 'file' && node.hash) {
    const object = await db.prepare('SELECT * FROM objects WHERE hash = ?').get(node.hash);
    const policy = object
      ? await db.prepare('SELECT * FROM storage_policies WHERE id = ?').get(object.policy_id)
      : null;
    if (object && policy) {
      try {
        // 惰性自愈：查看路径时若镜像缺失则自动补建，保证展示与实际介质一致
        await ensureNodeLink(node);
      } catch (err) {
        console.error('[mirror] path', node.id, err.message);
      }
      const storagePath = await mirrorPathFor(node);
      storage = {
        policyId: policy.id,
        policyName: policy.name,
        driver: policy.driver,
        rootPath: accessRoot(policy),
        objectKey: object.object_key,
        storagePath,
        exists: storagePath ? fs.existsSync(storagePath) : false,
        size: node.size,
      };
    }
  }
  res.json({ node: serialize(node), logicalPath, relativePath, storage });
}));

/** 历史版本列表：不暴露 hash/policy_id 等内部字段，仅列出版本号/大小/时间/上传人 */
router.get('/:id/versions', ah(async (req, res) => {
  const node = await ensureOwned(req, res);
  if (!node) return;
  if (node.type !== 'file') {
    return res.status(400).json({ code: 'NOT_FILE', message: '目录没有历史版本' });
  }
  const rows = await db
    .prepare(
      `SELECT v.*, u.display_name AS uploader_name FROM file_versions v
       LEFT JOIN users u ON u.id = v.uploader_id
       WHERE v.node_id = ? ORDER BY v.version_no DESC`
    )
    .all(node.id);
  res.json({
    items: rows.map((v) => ({
      id: v.id,
      versionNo: v.version_no,
      size: v.size,
      mime: v.mime,
      createdAt: v.created_at,
      uploaderName: v.uploader_name || '-',
    })),
    maxVersions: MAX_VERSIONS,
  });
}));

/** 一键恢复历史版本：当前内容先快照，再以目标版本内容替换节点 */
router.post('/:id/versions/:vid/restore', ah(async (req, res) => {
  const node = await ensureOwned(req, res);
  if (!node) return;
  if (node.type !== 'file') {
    return res.status(400).json({ code: 'NOT_FILE', message: '目录没有历史版本' });
  }
  const version = await db
    .prepare('SELECT * FROM file_versions WHERE id = ? AND node_id = ?')
    .get(toInt(req.params.vid), node.id);
  if (!version) {
    return res.status(404).json({ code: 'NOT_FOUND', message: '历史版本不存在' });
  }
  if (version.hash === node.hash) {
    return res.status(400).json({ code: 'SAME_CONTENT', message: '该版本与当前内容一致，无需恢复' });
  }
  // 当前内容快照为历史；目标版本行删除后其引用转移到节点（不做增减）
  await snapshotVersion(node, req.user.id);
  await db.prepare('DELETE FROM file_versions WHERE id = ?').run(version.id);
  const ts = now();
  await db.prepare('UPDATE nodes SET hash = ?, size = ?, mime = ?, policy_id = ?, updated_at = ? WHERE id = ?').run(
    version.hash,
    version.size,
    version.mime || node.mime,
    version.policy_id || node.policy_id,
    ts,
    node.id
  );
  const updated = await getNode(node.id);
  try {
    await removeNodeLink(node);
  } catch (err) {
    console.error('[mirror] restore version remove', node.id, err.message);
  }
  try {
    await ensureNodeLink(updated);
  } catch (err) {
    console.error('[mirror] restore version ensure', node.id, err.message);
  }
  await audit(req.user, 'file.restore_version', 'file', node.id, auditDetail(node, { name: node.name, versionNo: version.version_no }), clientIp(req));
  res.json({ ...serialize(updated) });
}));

router.delete('/:id', ah(async (req, res) => {
  const node = await ensureOwned(req, res);
  if (!node) return;
  // 个人空间根目录为系统分配目录，不允许删除
  if (node.space === 'personal' && node.parent_id === null) {
    return res.status(403).json({ code: 'PERSONAL_ROOT', message: '个人空间为系统目录，不支持删除' });
  }
  const ids = await subtreeIds(node.id);
  const ts = now();
  // 软删除整棵子树（回收站），不立即释放对象，便于还原
  const stmt = db.prepare('UPDATE nodes SET deleted_at = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL');
  let count = 0;
  for (const id of ids) {
    count += (await stmt.run(ts, ts, id)).changes;
  }
  try {
    // 回收站中的文件不再出现在云盘结构中，立即移除物理镜像；对象数据仍保留
    await removeSubtreeLinks(node.id);
  } catch (err) {
    console.error('[mirror] delete', node.id, err.message);
  }
  await audit(req.user, 'file.delete', node.type, node.id, auditDetail(node, { name: node.name, items: count }), clientIp(req));
  res.json({ ok: true, items: count });
}));

router.get('/:id/download', ah(async (req, res) => {
  const node = await ensureOwned(req, res);
  if (!node) return;
  if (!req.user.allow_download) {
    return res.status(403).json({ code: 'DOWNLOAD_DISABLED', message: '当前用户组未开启下载权限，仅支持在线预览' });
  }
  if (node.type !== 'file' || !node.hash) {
    return res.status(400).json({ code: 'NOT_FILE', message: '目录不支持直接下载' });
  }
  const object = await db.prepare('SELECT * FROM objects WHERE hash = ?').get(node.hash);
  const full = object ? await objectPath(object) : null;
  if (!full || !fs.existsSync(full)) {
    return res.status(404).json({ code: 'OBJECT_MISSING', message: '文件数据不存在' });
  }
  await audit(req.user, 'file.download', 'file', node.id, auditDetail(node, { name: node.name }), clientIp(req));
  // Nginx 前置时由 Nginx 内部直出对象（支持 Range/零拷贝），Node 只负责鉴权与审计
  const accel = USE_X_ACCEL ? await xAccelPath(object) : null;
  if (accel) {
    res.setHeader('Content-Disposition', contentDisposition(node.name, 'attachment'));
    res.setHeader('X-Accel-Redirect', accel);
    return res.end();
  }
  res.download(full, node.name);
}));

router.get('/:id/preview', ah(async (req, res) => {
  const node = await ensureOwned(req, res);
  if (!node) return;
  if (node.type !== 'file' || !node.hash) {
    return res.status(400).json({ code: 'NOT_FILE', message: '目录不支持预览' });
  }
  const object = await db.prepare('SELECT * FROM objects WHERE hash = ?').get(node.hash);
  const full = object ? await objectPath(object) : null;
  if (!full || !fs.existsSync(full)) {
    return res.status(404).json({ code: 'OBJECT_MISSING', message: '文件数据不存在' });
  }
  // 在线预览留痕：个人空间隐去文件名；Range 分段（拖拽 PDF/视频进度）只在首段记录，避免刷屏
  const rangeStart = /^bytes=(\d+)-/.exec(req.headers.range || '');
  if (!rangeStart || Number(rangeStart[1]) === 0) {
    await audit(req.user, 'file.preview', 'file', node.id, auditDetail(node, { name: node.name }), clientIp(req));
  }
  const originalMime = node.mime || 'application/octet-stream';
  // 预览 MIME 走白名单：HTML/SVG 等主动内容降级为 text/plain，并加 CSP sandbox 防同源 XSS
  const previewMime = safeInlineMime(originalMime);
  res.setHeader('Content-Type', previewMime);
  res.setHeader('Content-Disposition', contentDisposition(node.name, 'inline'));
  if (previewMime !== originalMime) {
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  }
  // 交给 Nginx 直出可原生支持 Range（PDF/视频拖动进度），否则退回 Node 流式输出
  const accel = USE_X_ACCEL ? await xAccelPath(object) : null;
  if (accel) {
    res.setHeader('X-Accel-Redirect', accel);
    return res.end();
  }
  fs.createReadStream(full).pipe(res);
}));

// 分享方生成文件专属密钥：只回传密文头前 96 字节，解包在浏览器内完成，服务端不接触任何密钥
const KEY_HEADER_LEN = 96;
router.get('/:id/key-header', ah(async (req, res) => {
  const node = await ensureOwned(req, res);
  if (!node) return;
  if (node.type !== 'file' || !node.hash) {
    return res.status(400).json({ code: 'NOT_FILE', message: '目录没有独立的文件密钥' });
  }
  const object = await db.prepare('SELECT * FROM objects WHERE hash = ?').get(node.hash);
  const full = object ? await objectPath(object) : null;
  if (!full || !fs.existsSync(full)) {
    return res.status(404).json({ code: 'OBJECT_MISSING', message: '文件数据不存在' });
  }
  // 读取密文头属于密钥分发的关键动作，与预览同口径留痕
  await audit(req.user, 'file.preview', 'file', node.id, auditDetail(node, { name: node.name, keyHeader: true }), clientIp(req));
  const handle = await fs.promises.open(full, 'r');
  try {
    const buf = Buffer.alloc(KEY_HEADER_LEN);
    const { bytesRead } = await handle.read(buf, 0, KEY_HEADER_LEN, 0);
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    // 内容版本号（对象哈希前 12 位，不含任何密钥材料）：前端写入分享链接，用于识别文件被更新后的旧链接
    res.setHeader('X-Content-Tag', String(node.hash).slice(0, 12));
    res.send(buf.subarray(0, bytesRead));
  } finally {
    await handle.close();
  }
}));

router.get('/:id/doc-text', ah(async (req, res) => {
  const node = await ensureOwned(req, res);
  if (!node) return;
  if (node.type !== 'file' || !node.hash) {
    return res.status(400).json({ code: 'NOT_FILE', message: '目录不支持预览' });
  }
  if (!['doc', 'docx'].includes(extName(node.name))) {
    return res.status(400).json({ code: 'NOT_WORD', message: '该文件不是 Word 文档' });
  }
  const object = await db.prepare('SELECT * FROM objects WHERE hash = ?').get(node.hash);
  const full = object ? await objectPath(object) : null;
  if (!full || !fs.existsSync(full)) {
    return res.status(404).json({ code: 'OBJECT_MISSING', message: '文件数据不存在' });
  }
  // Word 文档降级预览同属“预览”链路，一并留痕
  await audit(req.user, 'file.preview', 'file', node.id, auditDetail(node, { name: node.name, docText: true }), clientIp(req));
  try {
    const text = await extractWordText(full);
    res.json({ text });
  } catch (err) {
    console.error('[doc-text]', node.id, err.message);
    res.status(422).json({ code: 'DOC_PARSE_FAILED', message: '文档解析失败，请下载查看' });
  }
}));

export { subtreeIds, isDescendant, ancestorsShareable, getNode, siblingExists };
export default router;
