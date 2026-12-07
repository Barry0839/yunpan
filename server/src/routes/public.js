import fs from 'node:fs';
import { Router } from 'express';
import { db } from '../db.js';
import { verifyPassword } from '../utils/password.js';
import { objectPath } from '../services/storage.js';
import { shareStatus } from './shares.js';
import { toInt, contentDisposition, safeInlineMime } from '../utils/misc.js';

const router = Router();

function loadShare(token) {
  return db.prepare('SELECT * FROM share_links WHERE token = ?').get(token);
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
  const provided = req.query.password || (req.body && req.body.password) || '';
  return verifyPassword(provided, share.password_hash);
}

/** 判断目录是否位于分享根节点之下，防止通过伪造 dirId 越权浏览其他目录 */
function isDescendant(nodeId, ancestorId) {
  let current = db.prepare('SELECT * FROM nodes WHERE id = ?').get(nodeId);
  while (current) {
    if (current.id === ancestorId) return true;
    if (current.parent_id == null) return false;
    current = db.prepare('SELECT * FROM nodes WHERE id = ?').get(current.parent_id);
  }
  return false;
}

router.get('/:token', (req, res) => {
  const share = loadShare(req.params.token);
  if (!share) return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在' });
  const status = shareStatus(share);
  const node = db.prepare('SELECT * FROM nodes WHERE id = ?').get(share.node_id);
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
    },
  };
  if (!shareUsable(share)) {
    return res.json({ ...base, children: [] });
  }
  // 需要提取码但未提供/错误时，连文件名都不返回，避免泄露分享内容
  if (!checkPassword(req, share)) {
    return res.json({ ...base, node: null, children: [] });
  }
  let children = [];
  if (node.type === 'folder') {
    children = db
      .prepare(
        `SELECT id, name, type, size, mime FROM nodes WHERE parent_id = ? AND deleted_at IS NULL
         ORDER BY CASE type WHEN 'folder' THEN 0 ELSE 1 END, name COLLATE NOCASE`
      )
      .all(node.id);
  }
  res.json({ ...base, node: base.node, children });
});

router.post('/:token/verify', (req, res) => {
  const share = loadShare(req.params.token);
  if (!share || !shareUsable(share)) {
    return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在或已失效' });
  }
  if (!checkPassword(req, share)) {
    return res.status(403).json({ code: 'PASSWORD_WRONG', message: '提取码错误' });
  }
  res.json({ ok: true });
});

router.get('/:token/children', (req, res) => {
  const share = loadShare(req.params.token);
  if (!share || !shareUsable(share)) {
    return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在或已失效' });
  }
  if (!checkPassword(req, share)) {
    return res.status(403).json({ code: 'PASSWORD_WRONG', message: '提取码错误' });
  }
  const dirId = toInt(req.query.dirId, share.node_id);
  if (!isDescendant(dirId, share.node_id)) {
    return res.status(403).json({ code: 'FORBIDDEN', message: '无权访问该目录' });
  }
  const rows = db
    .prepare(
      `SELECT id, name, type, size, mime AS mime FROM nodes WHERE parent_id = ? AND deleted_at IS NULL
       ORDER BY CASE type WHEN 'folder' THEN 0 ELSE 1 END, name COLLATE NOCASE`
    )
    .all(dirId);
  res.json({ items: rows });
});

function sendFileNode(res, node, download) {
  if (node.type !== 'file' || !node.hash) {
    return res.status(400).json({ code: 'NOT_FILE', message: '该条目不是文件' });
  }
  const object = db.prepare('SELECT * FROM objects WHERE hash = ?').get(node.hash);
  const full = object ? objectPath(object) : null;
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
  fs.createReadStream(full).pipe(res);
}

router.get('/:token/download', (req, res) => {
  const share = loadShare(req.params.token);
  if (!share || !shareUsable(share)) {
    return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在或已失效' });
  }
  if (!checkPassword(req, share)) {
    return res.status(403).json({ code: 'PASSWORD_WRONG', message: '提取码错误' });
  }
  const nodeId = req.query.nodeId ? toInt(req.query.nodeId) : share.node_id;
  if (!isDescendant(nodeId, share.node_id)) {
    return res.status(403).json({ code: 'FORBIDDEN', message: '无权访问该文件' });
  }
  const node = db.prepare('SELECT * FROM nodes WHERE id = ? AND deleted_at IS NULL').get(nodeId);
  if (!node) return res.status(404).json({ code: 'NOT_FOUND', message: '文件不存在' });
  // 下载计数用于限制总下载次数；先校验可用性再自增
  db.prepare('UPDATE share_links SET download_count = download_count + 1 WHERE id = ?').run(share.id);
  sendFileNode(res, node, true);
});

router.get('/:token/preview', (req, res) => {
  const share = loadShare(req.params.token);
  if (!share || !shareUsable(share)) {
    return res.status(404).json({ code: 'SHARE_NOT_FOUND', message: '分享不存在或已失效' });
  }
  if (!checkPassword(req, share)) {
    return res.status(403).json({ code: 'PASSWORD_WRONG', message: '提取码错误' });
  }
  const nodeId = req.query.nodeId ? toInt(req.query.nodeId) : share.node_id;
  if (!isDescendant(nodeId, share.node_id)) {
    return res.status(403).json({ code: 'FORBIDDEN', message: '无权访问该文件' });
  }
  const node = db.prepare('SELECT * FROM nodes WHERE id = ? AND deleted_at IS NULL').get(nodeId);
  if (!node) return res.status(404).json({ code: 'NOT_FOUND', message: '文件不存在' });
  sendFileNode(res, node, false);
});

export default router;
