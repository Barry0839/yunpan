import fs from 'node:fs';
import { Router } from 'express';
import multer from 'multer';
import mime from 'mime-types';
import { db } from '../db.js';
import { UPLOAD_TMP } from '../config.js';
import { clientIp } from '../middleware/auth.js';
import { audit } from '../services/audit.js';
import { userUsage, assertQuota } from '../services/quota.js';
import { defaultPolicy, hashFile, storeObject, objectPath } from '../services/storage.js';
import {
  ensureNodeLink,
  removeSubtreeLinks,
  syncMovedNode,
  segmentsForNode,
  mirrorPathFor,
} from '../services/mirror.js';
import { now, safeName, toInt, contentDisposition, safeInlineMime } from '../utils/misc.js';
import { accessRoot } from '../services/smb.js';

const router = Router();

// 上传先落临时目录，计算哈希后再移入内容对象目录；5GB 为服务端硬上限
const upload = multer({
  dest: UPLOAD_TMP,
  limits: { fileSize: 5 * 1024 * 1024 * 1024 },
});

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
  };
}

function getNode(id) {
  return db.prepare('SELECT * FROM nodes WHERE id = ?').get(id);
}

/**
 * 校验节点归属：必须是当前用户、未删除的文件/文件夹。
 * 统一返回 404，避免通过状态码判断资源是否存在（防止横向越权探测）。
 */
function ensureOwned(req, res) {
  const node = getNode(toInt(req.params.id));
  if (!node || node.owner_id !== req.user.id || node.deleted_at) {
    res.status(404).json({ code: 'NOT_FOUND', message: '文件不存在或无权访问' });
    return null;
  }
  return node;
}

/** 目标目录必须属于当前用户且为未删除的文件夹；null 表示根目录 */
function ensureFolder(userId, parentId) {
  if (parentId === null || parentId === undefined) return null;
  const folder = getNode(parentId);
  if (!folder || folder.type !== 'folder' || folder.owner_id !== userId || folder.deleted_at) {
    const err = new Error('目标目录不存在或无权访问');
    err.status = 400;
    err.code = 'INVALID_PARENT';
    throw err;
  }
  return folder;
}

function siblingExists(ownerId, parentId, name, excludeId = 0) {
  const row = db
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
function uniqueName(ownerId, parentId, rawName) {
  const name = safeName(rawName) || '未命名';
  if (!siblingExists(ownerId, parentId, name)) return name;
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : '';
  let i = 1;
  while (siblingExists(ownerId, parentId, `${base} (${i})${ext}`)) i += 1;
  return `${base} (${i})${ext}`;
}

/** 找出节点及其所有后代 id（用于删除 / 回收站） */
function subtreeIds(rootId) {
  const rows = db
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
function isDescendant(nodeId, ancestorId) {
  let current = getNode(nodeId);
  while (current) {
    if (current.id === ancestorId) return true;
    if (current.parent_id == null) return false;
    current = getNode(current.parent_id);
  }
  return false;
}

/** 任一祖先目录被设为“禁止分享”时，后代文件也不可外链（权限向下继承） */
function ancestorsShareable(node) {
  let current = node;
  while (current) {
    if (current.shareable === 0) return false;
    if (current.parent_id == null) return true;
    current = getNode(current.parent_id);
  }
  return true;
}

function cleanupTemp(file) {
  if (file?.path && fs.existsSync(file.path)) {
    try {
      fs.unlinkSync(file.path);
    } catch {
      /* ignore */
    }
  }
}

router.get('/', (req, res) => {
  // parentId 为空/null/空串都表示根目录；否则必须先校验目标目录归属
  const parentParam = req.query.parentId;
  const parentId =
    parentParam === undefined || parentParam === 'null' || parentParam === '' ? null : toInt(parentParam);
  if (parentId !== null) ensureFolder(req.user.id, parentId);
  const rows = db
    .prepare(
      // 文件夹排在文件前面，其余按名称不区分大小写排序
      `SELECT * FROM nodes WHERE owner_id = ? AND parent_id IS ? AND deleted_at IS NULL
       ORDER BY CASE type WHEN 'folder' THEN 0 ELSE 1 END, name COLLATE NOCASE`
    )
    .all(req.user.id, parentId);
  res.json({
    parentId,
    items: rows.map(serialize),
    usage: userUsage(req.user),
  });
});

router.get('/breadcrumb', (req, res) => {
  const parentParam = req.query.parentId;
  const trail = [];
  let currentId = parentParam === undefined || parentParam === 'null' || parentParam === '' ? null : toInt(parentParam);
  let guard = 0;
  // guard 防止历史脏数据形成父子环时死循环
  while (currentId !== null && guard < 64) {
    const node = getNode(currentId);
    if (!node || node.owner_id !== req.user.id) break;
    trail.unshift({ id: node.id, name: node.name });
    currentId = node.parent_id;
    guard += 1;
  }
  res.json({ items: trail });
});

router.get('/search', (req, res) => {
  // 仅搜索当前用户自己的文件，LIKE 参数走预编译占位符，避免 SQL 注入
  const q = String(req.query.q || '').trim();
  if (!q) return res.json({ items: [] });
  const rows = db
    .prepare(
      `SELECT * FROM nodes WHERE owner_id = ? AND deleted_at IS NULL AND type = 'file' AND name LIKE ?
       ORDER BY updated_at DESC LIMIT 100`
    )
    .all(req.user.id, `%${q}%`);
  res.json({ items: rows.map(serialize) });
});

/** 当前用户的全部目录（供移动文件时选择目标路径） */
router.get('/folders', (req, res) => {
  const rows = db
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
    return ['全部文件', ...names].join(' / ');
  };
  res.json({
    items: rows.map((row) => ({
      id: row.id,
      parentId: row.parent_id,
      name: row.name,
      path: pathOf(row),
    })),
  });
});

router.get('/usage', (req, res) => {
  res.json(userUsage(req.user));
});

router.post('/folders', (req, res) => {
  const { parentId = null, name } = req.body || {};
  const pid = parentId === null || parentId === '' ? null : toInt(parentId);
  ensureFolder(req.user.id, pid);
  const folderName = uniqueName(req.user.id, pid, name);
  const ts = now();
  const result = db
    .prepare(
      `INSERT INTO nodes (owner_id, parent_id, name, type, size, mime, hash, policy_id, shareable, deleted_at, created_at, updated_at)
       VALUES (?, ?, ?, 'folder', 0, NULL, NULL, NULL, 1, NULL, ?, ?)`
    )
    .run(req.user.id, pid, folderName, ts, ts);
  const node = getNode(Number(result.lastInsertRowid));
  audit(req.user, 'file.mkdir', 'folder', node.id, { name: folderName }, clientIp(req));
  res.status(201).json(serialize(node));
});

router.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ code: 'NO_FILE', message: '未接收到文件' });
    }
    const parentId = req.body.parentId ? toInt(req.body.parentId) : null;
    ensureFolder(req.user.id, parentId);
    const size = req.file.size;
    // 先校验单文件上限与用户配额，再计算哈希，避免无效大文件占用 IO
    if (size > req.user.single_file_limit_bytes) {
      cleanupTemp(req.file);
      return res.status(413).json({
        code: 'FILE_TOO_LARGE',
        message: '文件超过用户组允许的单文件大小上限',
      });
    }
    assertQuota(req.user, size);
    const policy = defaultPolicy();
    if (!policy) {
      cleanupTemp(req.file);
      return res.status(500).json({ code: 'NO_POLICY', message: '没有可用的存储策略' });
    }
    const hash = await hashFile(req.file.path);
    // 内容寻址落盘：相同内容秒传复用（ref_count 增加），否则移入对象目录
    const object = storeObject(req.file.path, hash, size, policy);
    // multer 以 latin1 解析文件名，这里转回 UTF-8，保证中文文件名正确
    const originalName = safeName(Buffer.from(req.file.originalname, 'latin1').toString('utf8')) || req.file.originalname;
    const name = uniqueName(req.user.id, parentId, originalName);
    const mimeType = mime.lookup(name) || 'application/octet-stream';
    const ts = now();
    const result = db
      .prepare(
        `INSERT INTO nodes (owner_id, parent_id, name, type, size, mime, hash, policy_id, shareable, deleted_at, created_at, updated_at)
         VALUES (?, ?, ?, 'file', ?, ?, ?, ?, 1, NULL, ?, ?)`
      )
      .run(req.user.id, parentId, name, size, mimeType, object.hash, object.policy_id, ts, ts);
    const node = getNode(Number(result.lastInsertRowid));
    try {
      // 建立“云盘路径 = 存储介质路径”的镜像硬链接
      ensureNodeLink(node);
    } catch (err) {
      console.error('[mirror] upload', node.id, err.message);
    }
    audit(req.user, 'file.upload', 'file', node.id, { name, size }, clientIp(req));
    // instant=true 表示命中了已有对象（秒传）
    res.status(201).json({ ...serialize(node), instant: object.ref_count > 1 });
  } catch (err) {
    cleanupTemp(req.file);
    next(err);
  }
});

router.patch('/:id', (req, res) => {
  const node = ensureOwned(req, res);
  if (!node) return;
  const { name, shareable } = req.body || {};
  let changed = null;
  let oldSegments = null;
  if (name !== undefined) {
    const newName = safeName(name);
    if (!newName) return res.status(400).json({ code: 'INVALID_NAME', message: '名称不能为空' });
    if (siblingExists(req.user.id, node.parent_id, newName, node.id)) {
      return res.status(409).json({ code: 'NAME_EXISTS', message: '同级目录已存在同名文件' });
    }
    // 必须在 UPDATE 之前记录旧路径片段，数据库更新后就无法再推算出旧物理路径
    oldSegments = segmentsForNode(node);
    db.prepare('UPDATE nodes SET name = ?, updated_at = ? WHERE id = ?').run(newName, now(), node.id);
    changed = newName;
    try {
      // 同步重命名整棵子树的物理镜像（目录重命名时子文件路径也会变化）
      syncMovedNode(node.id, oldSegments);
    } catch (err) {
      console.error('[mirror] rename', node.id, err.message);
    }
    audit(req.user, 'file.rename', node.type, node.id, { from: node.name, to: newName }, clientIp(req));
  }
  if (shareable !== undefined) {
    db.prepare('UPDATE nodes SET shareable = ?, updated_at = ? WHERE id = ?').run(
      shareable ? 1 : 0,
      now(),
      node.id
    );
    audit(
      req.user,
      'file.shareable',
      node.type,
      node.id,
      { name: node.name, shareable: !!shareable },
      clientIp(req)
    );
  }
  res.json(serialize(getNode(node.id)));
});

/** 移动文件/文件夹到指定目录 */
router.post('/:id/move', (req, res) => {
  const node = ensureOwned(req, res);
  if (!node) return;
  const raw = req.body?.targetParentId;
  const targetId = raw === null || raw === undefined || raw === '' || raw === 'root' ? null : toInt(raw);
  ensureFolder(req.user.id, targetId);
  if (node.parent_id === targetId) {
    return res.status(400).json({ code: 'SAME_PARENT', message: '文件已在该目录中' });
  }
  // 移动前做三项校验：目标目录归属、是否移入自身子树、目标目录是否重名
  if (node.type === 'folder' && targetId !== null && isDescendant(targetId, node.id)) {
    return res.status(400).json({ code: 'INVALID_TARGET', message: '不能移动到自身或其子目录' });
  }
  if (siblingExists(req.user.id, targetId, node.name, node.id)) {
    return res.status(409).json({ code: 'NAME_EXISTS', message: '目标目录已存在同名文件' });
  }
  // 同样先保存旧路径片段，再更新 parent_id，最后按新路径重建镜像并删除旧文件
  const oldSegments = segmentsForNode(node);
  db.prepare('UPDATE nodes SET parent_id = ?, updated_at = ? WHERE id = ?').run(targetId, now(), node.id);
  try {
    syncMovedNode(node.id, oldSegments);
  } catch (err) {
    console.error('[mirror] move', node.id, err.message);
  }
  audit(
    req.user,
    'file.move',
    node.type,
    node.id,
    { name: node.name, from: node.parent_id, to: targetId },
    clientIp(req)
  );
  res.json(serialize(getNode(node.id)));
});

/** 查看文件逻辑路径与物理存储位置 */
router.get('/:id/path', (req, res) => {
  const node = ensureOwned(req, res);
  if (!node) return;
  const names = [];
  let current = node;
  let guard = 0;
  while (current && guard < 64) {
    names.unshift(current.name);
    current = current.parent_id ? getNode(current.parent_id) : null;
    guard += 1;
  }
  const logicalPath = ['全部文件', ...names].join(' / ');
  const relativePath = names.join(' / ');
  let storage = null;
  if (node.type === 'file' && node.hash) {
    const object = db.prepare('SELECT * FROM objects WHERE hash = ?').get(node.hash);
    const policy = object
      ? db.prepare('SELECT * FROM storage_policies WHERE id = ?').get(object.policy_id)
      : null;
    if (object && policy) {
      try {
        // 惰性自愈：查看路径时若镜像缺失则自动补建，保证展示与实际介质一致
        ensureNodeLink(node);
      } catch (err) {
        console.error('[mirror] path', node.id, err.message);
      }
      const storagePath = mirrorPathFor(node);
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
});

router.delete('/:id', (req, res) => {
  const node = ensureOwned(req, res);
  if (!node) return;
  const ids = subtreeIds(node.id);
  const ts = now();
  // 软删除整棵子树（回收站），不立即释放对象，便于还原
  const stmt = db.prepare('UPDATE nodes SET deleted_at = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL');
  let count = 0;
  for (const id of ids) {
    count += stmt.run(ts, ts, id).changes;
  }
  try {
    // 回收站中的文件不再出现在云盘结构中，立即移除物理镜像；对象数据仍保留
    removeSubtreeLinks(node.id);
  } catch (err) {
    console.error('[mirror] delete', node.id, err.message);
  }
  audit(req.user, 'file.delete', node.type, node.id, { name: node.name, items: count }, clientIp(req));
  res.json({ ok: true, items: count });
});

router.get('/:id/download', (req, res) => {
  const node = ensureOwned(req, res);
  if (!node) return;
  if (node.type !== 'file' || !node.hash) {
    return res.status(400).json({ code: 'NOT_FILE', message: '目录不支持直接下载' });
  }
  const object = db.prepare('SELECT * FROM objects WHERE hash = ?').get(node.hash);
  const full = object ? objectPath(object) : null;
  if (!full || !fs.existsSync(full)) {
    return res.status(404).json({ code: 'OBJECT_MISSING', message: '文件数据不存在' });
  }
  audit(req.user, 'file.download', 'file', node.id, { name: node.name }, clientIp(req));
  res.download(full, node.name);
});

router.get('/:id/preview', (req, res) => {
  const node = ensureOwned(req, res);
  if (!node) return;
  if (node.type !== 'file' || !node.hash) {
    return res.status(400).json({ code: 'NOT_FILE', message: '目录不支持预览' });
  }
  const object = db.prepare('SELECT * FROM objects WHERE hash = ?').get(node.hash);
  const full = object ? objectPath(object) : null;
  if (!full || !fs.existsSync(full)) {
    return res.status(404).json({ code: 'OBJECT_MISSING', message: '文件数据不存在' });
  }
  const originalMime = node.mime || 'application/octet-stream';
  // 预览 MIME 走白名单：HTML/SVG 等主动内容降级为 text/plain，并加 CSP sandbox 防同源 XSS
  const previewMime = safeInlineMime(originalMime);
  res.setHeader('Content-Type', previewMime);
  res.setHeader('Content-Disposition', contentDisposition(node.name, 'inline'));
  if (previewMime !== originalMime) {
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  }
  fs.createReadStream(full).pipe(res);
});

export { subtreeIds, isDescendant, ancestorsShareable, getNode, siblingExists };
export default router;
