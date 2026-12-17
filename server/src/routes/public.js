import fs from 'node:fs';
import { Router } from 'express';
import { db } from '../db.js';
import { verifyPassword } from '../utils/password.js';
import { objectPath, xAccelPath } from '../services/storage.js';
import { shareStatus } from './shares.js';
import { USE_X_ACCEL } from '../config.js';
import { authOptional, clientIp } from '../middleware/auth.js';
import { audit } from '../services/audit.js';
import { toInt, contentDisposition, safeInlineMime, extName } from '../utils/misc.js';
import { extractWordText } from '../services/docText.js';
import { ah } from '../utils/async.js';

const router = Router();

// 定向分享要求访问者已登录；这里只解析身份，不强制拦截，便于区分“未登录”和“未授权”
router.use(authOptional);

async function loadShare(token) {
  return await db.prepare('SELECT * FROM share_links WHERE token = ?').get(token);
}

/** 访问权限：创建人本人、指定成员，或指定部门的成员 */
function allowAccess(req, share) {
  if (!share.target_type) return false;
  if (req.user && Number(req.user.id) === Number(share.creator_id)) return true;
  if (!req.user) return false;
  if (share.target_type === 'user') {
    return Number(req.user.id) === Number(share.target_user_id);
  }
  if (share.target_type === 'department') {
    return !!req.user.department && req.user.department === share.target_department;
  }
  return false;
}

/** 统一门禁：未登录返回 401 便于前端引导登录，已登录但非分享对象返回 403 */
function gateShare(req, res, share) {
  if (allowAccess(req, share)) return true;
  if (!req.user) {
    res.status(401).json({ code: 'LOGIN_REQUIRED', message: '请先登录后访问该分享' });
  } else {
    res.status(403).json({ code: 'NOT_SHARED_TO_YOU', message: '该分享未授权给你' });
  }
  return false;
}

/** 外链访问留痕：记录分享 token；个人空间内容隐去文件名，避免管理员通过日志获知私人文件 */
async function auditShare(req, share, action, node) {
  const detail = { share: share.token };
  if (node && node.space !== 'personal') detail.name = node.name;
  await audit(
    req.user || { display_name: '匿名访客' },
    action,
    node ? node.type : 'share',
    node ? node.id : null,
    detail,
    clientIp(req)
  );
}

/** 公开访问统一判定：禁用、过期、下载次数用尽都视为不可用 */
function shareUsable(share) {
  if (!share) return false;
  const status = shareStatus(share);
  return status === 'active';
}

/** 提取码允许放在查询串（预览/下载）或请求体（校验接口）中 */
function checkPassword(req, share) {
  if (!share.password_hash) return true;
  // 设置了提取码的分享，任何访问者（含分享创建人与已登录的指定接收人）都必须输入正确提取码，
  // 登录身份只决定「能否访问该分享」，不再免除提取码校验
  const provided = req.query.password || (req.body && req.body.password) || '';
  return verifyPassword(provided, share.password_hash);
}

/** 判断目录是否位于分享根节点之下，防止通过伪造 dirId 越权浏览其他目录 */
async function isDescendant(nodeId, ancestorId) {
  let current = await db.prepare('SELECT * FROM nodes WHERE id = ?').get(nodeId);
  while (current) {
    if (current.id === ancestorId) return true;
    if (current.parent_id == null) return false;
    current = await db.prepare('SELECT * FROM nodes WHERE id = ?').get(current.parent_id);
  }
  return false;
}

/**
 * 分享内容的辅助信息：内容版本号 + 密文格式。
 * - contentTag：对象哈希前 12 位，接收端与链接中的 v 比对，即可判断「文件在分享后被更新」导致旧链接失效；
 * - cipher：密文魔数（YPC1/YPC2），用于区分「旧版共用主密钥格式」与「一文件一密钥格式」。
 * 两者都不含任何密钥材料，服务端仍然无法解密文件内容。
 */
async function contentInfo(node) {
  const contentTag = node && node.hash ? String(node.hash).slice(0, 12) : null;
  if (!node || node.type !== 'file' || !node.hash) return { contentTag, cipher: null };
  try {
    const object = await db.prepare('SELECT * FROM objects WHERE hash = ?').get(node.hash);
    const full = object ? await objectPath(object) : null;
    if (!full) return { contentTag, cipher: null };
    const handle = await fs.promises.open(full, 'r');
    try {
      const buf = Buffer.alloc(4);
      const { bytesRead } = await handle.read(buf, 0, 4, 0);
      const magic = bytesRead === 4 ? buf.toString('latin1') : '';
      return { contentTag, cipher: magic === 'YPC1' || magic === 'YPC2' ? magic : null };
    } finally {
      await handle.close();
    }
  } catch {
    // 读取失败不影响分享展示，仅退化为没有格式提示
    return { contentTag, cipher: null };
  }
}

router.get('/:token', ah(async (req, res) => {
  const share = await loadShare(req.params.token);
  if (!share) return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在' });
  if (!gateShare(req, res, share)) return;
  const status = shareStatus(share);
  const node = await db.prepare('SELECT * FROM nodes WHERE id = ?').get(share.node_id);
  if (!node || node.deleted_at) {
    return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享内容已被删除' });
  }
  const base = {
    token: share.token,
    status,
    needPassword: !!share.password_hash,
    expireAt: share.expire_at,
    maxDownloads: share.max_downloads,
    downloadCount: share.download_count,
    node: {
      id: node.id,
      name: node.name,
      type: node.type,
      size: node.size,
      mime: node.mime,
      // 加密文件仅返回密文；解密所需密钥只存在于分享链接 # 片段中，不经过服务器
      encrypted: !!node.encrypted,
      // personal=来自分享者的个人空间：目录本身不加密，但其子文件为密文，前端据此提示补录密钥
      space: node.space || 'normal',
      ...(await contentInfo(node)),
    },
  };
  if (!shareUsable(share)) {
    return res.json({ ...base, children: [] });
  }
  // 需要提取码但未提供/错误时，连文件名都不返回，避免泄露分享内容
  if (!checkPassword(req, share)) {
    return res.json({ ...base, node: null, children: [] });
  }
  // 打开分享页留痕：仅在通过提取码校验、内容可见时记录一次
  await auditShare(req, share, 'share.view', node);
  let children = [];
  if (node.type === 'folder') {
    const rows = await db
      .prepare(
        `SELECT id, name, type, size, mime, encrypted, hash FROM nodes WHERE parent_id = ? AND deleted_at IS NULL
         ORDER BY CASE type WHEN 'folder' THEN 0 ELSE 1 END, name COLLATE NOCASE`
      )
      .all(node.id);
    children = await Promise.all(
      rows.map(async (row) => {
        const { hash, ...rest } = row;
        return { ...rest, ...(await contentInfo(row)) };
      })
    );
  }
  res.json({ ...base, node: base.node, children });
}));

router.post('/:token/verify', ah(async (req, res) => {
  const share = await loadShare(req.params.token);
  if (!share) return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在或已失效' });
  if (!gateShare(req, res, share)) return;
  if (!shareUsable(share)) {
    return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在或已失效' });
  }
  if (!checkPassword(req, share)) {
    return res.status(403).json({ code: 'PASSWORD_WRONG', message: '提取码错误' });
  }
  res.json({ ok: true });
}));

router.get('/:token/children', ah(async (req, res) => {
  const share = await loadShare(req.params.token);
  if (!share) return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在或已失效' });
  if (!gateShare(req, res, share)) return;
  if (!shareUsable(share)) {
    return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在或已失效' });
  }
  if (!checkPassword(req, share)) {
    return res.status(403).json({ code: 'PASSWORD_WRONG', message: '提取码错误' });
  }
  const dirId = toInt(req.query.dirId, share.node_id);
  if (!(await isDescendant(dirId, share.node_id))) {
    return res.status(403).json({ code: 'FORBIDDEN', message: '无权访问该目录' });
  }
  const rows = await db
    .prepare(
      `SELECT id, name, type, size, mime AS mime, encrypted, hash FROM nodes WHERE parent_id = ? AND deleted_at IS NULL
       ORDER BY CASE type WHEN 'folder' THEN 0 ELSE 1 END, name COLLATE NOCASE`
    )
    .all(dirId);
  // 目录列表同样带内容版本号与密文格式，子文件的密钥问题也能被精确提示
  const items = await Promise.all(
    rows.map(async (row) => {
      const { hash, ...rest } = row;
      return { ...rest, ...(await contentInfo(row)) };
    })
  );
  res.json({ items });
}));

async function sendFileNode(res, node, download) {
  if (node.type !== 'file' || !node.hash) {
    return res.status(400).json({ code: 'NOT_FILE', message: '该条目不是文件' });
  }
  const object = await db.prepare('SELECT * FROM objects WHERE hash = ?').get(node.hash);
  const full = object ? await objectPath(object) : null;
  if (!full || !fs.existsSync(full)) {
    return res.status(404).json({ code: 'OBJECT_MISSING', message: '文件数据不存在' });
  }
  const originalMime = node.mime || 'application/octet-stream';
  const previewMime = safeInlineMime(originalMime);
  res.setHeader('Content-Type', previewMime);
  res.setHeader('Content-Disposition', contentDisposition(node.name, download ? 'attachment' : 'inline'));
  // 预览内容已被降级时追加沙箱，双重阻断脚本执行
  if (previewMime !== originalMime) {
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  }
  // Nginx 前置时由 Nginx 直出，原生支持 Range，便于下载工具断点续传
  const accel = USE_X_ACCEL ? await xAccelPath(object) : null;
  if (accel) {
    res.setHeader('X-Accel-Redirect', accel);
    return res.end();
  }
  fs.createReadStream(full).pipe(res);
}

router.get('/:token/download', ah(async (req, res) => {
  const share = await loadShare(req.params.token);
  if (!share) return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在或已失效' });
  if (!gateShare(req, res, share)) return;
  if (!shareUsable(share)) {
    return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在或已失效' });
  }
  if (!checkPassword(req, share)) {
    return res.status(403).json({ code: 'PASSWORD_WRONG', message: '提取码错误' });
  }
  if (!req.user.allow_download) {
    return res.status(403).json({ code: 'DOWNLOAD_DISABLED', message: '当前用户组未开启下载权限，仅支持在线预览' });
  }
  const nodeId = req.query.nodeId ? toInt(req.query.nodeId) : share.node_id;
  if (!(await isDescendant(nodeId, share.node_id))) {
    return res.status(403).json({ code: 'FORBIDDEN', message: '无权访问该文件' });
  }
  const node = await db.prepare('SELECT * FROM nodes WHERE id = ? AND deleted_at IS NULL').get(nodeId);
  if (!node) return res.status(404).json({ code: 'NOT_FOUND', message: '文件不存在' });
  await auditShare(req, share, 'share.download', node);
  // 下载计数用于限制总下载次数；先校验可用性再自增
  await db.prepare('UPDATE share_links SET download_count = download_count + 1 WHERE id = ?').run(share.id);
  await sendFileNode(res, node, true);
}));

router.get('/:token/preview', ah(async (req, res) => {
  const share = await loadShare(req.params.token);
  if (!share) return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在或已失效' });
  if (!gateShare(req, res, share)) return;
  if (!shareUsable(share)) {
    return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在或已失效' });
  }
  if (!checkPassword(req, share)) {
    return res.status(403).json({ code: 'PASSWORD_WRONG', message: '提取码错误' });
  }
  const nodeId = req.query.nodeId ? toInt(req.query.nodeId) : share.node_id;
  if (!(await isDescendant(nodeId, share.node_id))) {
    return res.status(403).json({ code: 'FORBIDDEN', message: '无权访问该文件' });
  }
  const node = await db.prepare('SELECT * FROM nodes WHERE id = ? AND deleted_at IS NULL').get(nodeId);
  if (!node) return res.status(404).json({ code: 'NOT_FOUND', message: '文件不存在' });
  // 预览留痕：Range 分段只在首段记录，避免一次预览产生多条日志
  const rangeStart = /^bytes=(\d+)-/.exec(req.headers.range || '');
  if (!rangeStart || Number(rangeStart[1]) === 0) {
    await auditShare(req, share, 'share.preview', node);
  }
  await sendFileNode(res, node, false);
}));

/** Word 97-2003(.doc) 文本降级预览；.docx 由前端直接渲染 */
router.get('/:token/doc-text', ah(async (req, res) => {
  const share = await loadShare(req.params.token);
  if (!share) return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在或已失效' });
  if (!gateShare(req, res, share)) return;
  if (!shareUsable(share)) {
    return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在或已失效' });
  }
  if (!checkPassword(req, share)) {
    return res.status(403).json({ code: 'PASSWORD_WRONG', message: '提取码错误' });
  }
  const nodeId = req.query.nodeId ? toInt(req.query.nodeId) : share.node_id;
  if (!(await isDescendant(nodeId, share.node_id))) {
    return res.status(403).json({ code: 'FORBIDDEN', message: '无权访问该文件' });
  }
  const node = await db.prepare('SELECT * FROM nodes WHERE id = ? AND deleted_at IS NULL').get(nodeId);
  if (!node) return res.status(404).json({ code: 'NOT_FOUND', message: '文件不存在' });
  if (node.type !== 'file' || !node.hash || !['doc', 'docx'].includes(extName(node.name))) {
    return res.status(400).json({ code: 'NOT_WORD', message: '该文件不是 Word 文档' });
  }
  const object = await db.prepare('SELECT * FROM objects WHERE hash = ?').get(node.hash);
  const full = object ? await objectPath(object) : null;
  if (!full || !fs.existsSync(full)) {
    return res.status(404).json({ code: 'OBJECT_MISSING', message: '文件数据不存在' });
  }
  await auditShare(req, share, 'share.preview', node);
  try {
    const text = await extractWordText(full);
    res.json({ text });
  } catch (err) {
    console.error('[doc-text] share', share.token, err.message);
    res.status(422).json({ code: 'DOC_PARSE_FAILED', message: '文档解析失败，请下载查看' });
  }
}));

export default router;
