import { Router } from 'express';
import { db } from '../db.js';
import { clientIp } from '../middleware/auth.js';
import { audit } from '../services/audit.js';
import { hashPassword } from '../utils/password.js';
import { randomToken } from '../utils/password.js';
import { addDays, now, toInt } from '../utils/misc.js';

const router = Router();

function settingInt(key, fallback) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? Number(row.value) : fallback;
}

/** 根据有效期/下载次数/禁用状态计算外链的实时状态（不依赖定时任务） */
function shareStatus(share) {
  if (share.status !== 'active') return 'disabled';
  if (share.expire_at && new Date(share.expire_at).getTime() < Date.now()) return 'expired';
  if (share.max_downloads && share.download_count >= share.max_downloads) return 'exhausted';
  return 'active';
}

router.get('/', (req, res) => {
  const rows = db
    .prepare(
      `SELECT s.*, n.name AS node_name, n.type AS node_type, n.size AS node_size, n.mime AS node_mime
       FROM share_links s JOIN nodes n ON n.id = s.node_id
       WHERE s.creator_id = ? ORDER BY s.id DESC`
    )
    .all(req.user.id);
  res.json({
    items: rows.map((s) => ({
      id: s.id,
      token: s.token,
      nodeId: s.node_id,
      name: s.node_name,
      nodeType: s.node_type,
      size: s.node_size,
      mime: s.node_mime,
      hasPassword: !!s.password_hash,
      expireAt: s.expire_at,
      maxDownloads: s.max_downloads,
      downloadCount: s.download_count,
      status: shareStatus(s),
      createdAt: s.created_at,
      url: `/s/${s.token}`,
    })),
    limits: {
      defaultExpireDays: settingInt('share_default_expire_days', 7),
      maxExpireDays: settingInt('share_max_expire_days', 30),
    },
  });
});

router.post('/', (req, res) => {
  const { nodeId, expireDays, password, maxDownloads } = req.body || {};
  const node = db.prepare('SELECT * FROM nodes WHERE id = ?').get(toInt(nodeId));
  if (!node || node.owner_id !== req.user.id || node.deleted_at) {
    return res.status(404).json({ code: 'NOT_FOUND', message: '文件不存在或无权操作' });
  }
  if (!req.user.allow_external_share) {
    return res.status(403).json({ code: 'SHARE_DISABLED', message: '当前用户组未开启外链分享' });
  }
  // 分享前校验：归属、用户组是否允许外链、祖先目录是否被禁止分享
  let cursor = node;
  while (cursor) {
    if (cursor.shareable === 0) {
      return res.status(403).json({ code: 'SHARE_FORBIDDEN', message: '该目录已禁止外链分享' });
    }
    cursor = cursor.parent_id ? db.prepare('SELECT * FROM nodes WHERE id = ?').get(cursor.parent_id) : null;
  }
  const maxDays = settingInt('share_max_expire_days', 30);
  // 有效期强制夹在 [1, 管理员上限] 之间，防止绕过系统策略
  const days = Math.min(Math.max(toInt(expireDays, settingInt('share_default_expire_days', 7)), 1), maxDays);
  if (password && String(password).length < 4) {
    return res.status(400).json({ code: 'WEAK_PASSWORD', message: '提取码至少 4 位' });
  }
  const token = randomToken(8);
  const result = db
    .prepare(
      `INSERT INTO share_links (token, node_id, creator_id, password_hash, expire_at, max_downloads, download_count, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, 'active', ?)`
    )
    .run(
      token,
      node.id,
      req.user.id,
      password ? hashPassword(password) : null,
      addDays(days),
      maxDownloads ? toInt(maxDownloads) : null,
      now()
    );
  audit(
    req.user,
    'share.create',
    'share',
    Number(result.lastInsertRowid),
    { name: node.name, expireDays: days, password: !!password, maxDownloads: maxDownloads || null },
    clientIp(req)
  );
  res.status(201).json({
    id: Number(result.lastInsertRowid),
    token,
    url: `/s/${token}`,
    expireAt: addDays(days),
    maxDownloads: maxDownloads || null,
    downloadCount: 0,
    hasPassword: !!password,
    name: node.name,
    status: 'active',
  });
});

router.delete('/:id', (req, res) => {
  // 取消分享只置为 disabled，保留记录便于审计与问题追溯
  const share = db.prepare('SELECT * FROM share_links WHERE id = ? AND creator_id = ?').get(
    toInt(req.params.id),
    req.user.id
  );
  if (!share) return res.status(404).json({ code: 'NOT_FOUND', message: '分享不存在' });
  db.prepare("UPDATE share_links SET status = 'disabled' WHERE id = ?").run(share.id);
  audit(req.user, 'share.disable', 'share', share.id, {}, clientIp(req));
  res.json({ ok: true });
});

export { shareStatus };
export default router;
