import { Router } from 'express';
import { db } from '../db.js';
import { clientIp } from '../middleware/auth.js';
import { audit } from '../services/audit.js';
import { releaseObject } from '../services/storage.js';
import { ensureSubtreeLinks, removeSubtreeLinks } from '../services/mirror.js';
import { userUsage } from '../services/quota.js';
import { now, safeName, toInt } from '../utils/misc.js';

const router = Router();

function subtree(rootId) {
  return db
    .prepare(
      `WITH RECURSIVE sub(id) AS (
         SELECT id FROM nodes WHERE id = ?
         UNION ALL
         SELECT n.id FROM nodes n JOIN sub ON n.parent_id = sub.id
       ) SELECT * FROM nodes WHERE id IN (SELECT id FROM sub)`
    )
    .all(rootId);
}

function uniqueName(ownerId, parentId, rawName) {
  const base = safeName(rawName) || '未命名';
  const exists = (name) =>
    !!db
      .prepare(
        `SELECT id FROM nodes WHERE owner_id = ? AND parent_id IS ? AND name = ? AND deleted_at IS NULL`
      )
      .get(ownerId, parentId, name);
  if (!exists(base)) return base;
  const dot = base.lastIndexOf('.');
  const stem = dot > 0 ? base.slice(0, dot) : base;
  const ext = dot > 0 ? base.slice(dot) : '';
  let i = 1;
  while (exists(`${stem} (${i})${ext}`)) i += 1;
  return `${stem} (${i})${ext}`;
}

router.get('/', (req, res) => {
  const rows = db
    .prepare(
      // 只展示“回收站根节点”：父节点仍在回收站的条目随父节点一起管理，避免重复列出
      `SELECT n.* FROM nodes n
       WHERE n.owner_id = ? AND n.deleted_at IS NOT NULL
         AND (n.parent_id IS NULL OR NOT EXISTS (
           SELECT 1 FROM nodes p WHERE p.id = n.parent_id AND p.deleted_at IS NOT NULL
         ))
       ORDER BY n.deleted_at DESC`
    )
    .all(req.user.id);
  const retentionRow = db.prepare("SELECT value FROM settings WHERE key = 'recycle_retention_days'").get();
  const retention = retentionRow ? Number(retentionRow.value) : 30;
  res.json({
    retentionDays: retention,
    items: rows.map((n) => ({
      id: n.id,
      name: n.name,
      type: n.type,
      size: n.size,
      mime: n.mime,
      deletedAt: n.deleted_at,
      expireAt: new Date(new Date(n.deleted_at).getTime() + retention * 86400000).toISOString(),
    })),
  });
});

router.post('/:id/restore', (req, res) => {
  const node = db
    .prepare('SELECT * FROM nodes WHERE id = ? AND owner_id = ? AND deleted_at IS NOT NULL')
    .get(toInt(req.params.id), req.user.id);
  if (!node) return res.status(404).json({ code: 'NOT_FOUND', message: '回收站中不存在该文件' });
  const items = subtree(node.id);
  // 还原会重新占用配额，因此按整棵子树大小做 95% 上限校验
  const size = items.filter((i) => i.type === 'file').reduce((sum, i) => sum + i.size, 0);
  const usage = userUsage(req.user);
  if (usage.quota > 0 && (usage.used + size) / usage.quota >= 0.95) {
    return res.status(409).json({ code: 'QUOTA_LIMIT_EXCEEDED', message: '配额不足，无法还原，请先清理空间' });
  }
  // 原位置可能已有同名文件，自动改名避免冲突
  const newName = uniqueName(req.user.id, node.parent_id, node.name);
  db.prepare('UPDATE nodes SET name = ? WHERE id = ?').run(newName, node.id);
  const stmt = db.prepare('UPDATE nodes SET deleted_at = NULL, updated_at = ? WHERE id = ?');
  for (const item of items) stmt.run(now(), item.id);
  try {
    // 还原后按当前路径重建整棵子树的物理镜像
    ensureSubtreeLinks(node.id);
  } catch (err) {
    console.error('[mirror] restore', node.id, err.message);
  }
  audit(req.user, 'file.restore', node.type, node.id, { name: newName, items: items.length }, clientIp(req));
  res.json({ ok: true });
});

function purgeNode(user, node) {
  const items = subtree(node.id);
  try {
    // 彻底删除：先清理物理镜像，再释放对象引用（引用归零时对象才会真正删除）
    removeSubtreeLinks(node.id);
  } catch (err) {
    console.error('[mirror] purge', node.id, err.message);
  }
  for (const item of items) {
    if (item.type === 'file' && item.hash) releaseObject(item.hash);
  }
  // 先清理指向这些节点的外链，避免外键约束阻止彻底删除
  const delShare = db.prepare('DELETE FROM share_links WHERE node_id = ?');
  for (const item of items) delShare.run(item.id);
  const del = db.prepare('DELETE FROM nodes WHERE id = ?');
  for (const item of items) del.run(item.id);
  audit(user, 'file.purge', node.type, node.id, { name: node.name, items: items.length }, '');
}

router.delete('/:id', (req, res) => {
  const node = db
    .prepare('SELECT * FROM nodes WHERE id = ? AND owner_id = ? AND deleted_at IS NOT NULL')
    .get(toInt(req.params.id), req.user.id);
  if (!node) return res.status(404).json({ code: 'NOT_FOUND', message: '回收站中不存在该文件' });
  purgeNode(req.user, node);
  res.json({ ok: true });
});

router.delete('/', (req, res) => {
  const roots = db
    .prepare(
      `SELECT * FROM nodes n WHERE n.owner_id = ? AND n.deleted_at IS NOT NULL
         AND (n.parent_id IS NULL OR NOT EXISTS (
           SELECT 1 FROM nodes p WHERE p.id = n.parent_id AND p.deleted_at IS NOT NULL
         ))`
    )
    .all(req.user.id);
  for (const node of roots) purgeNode(req.user, node);
  audit(req.user, 'file.purge_all', 'recycle', null, { count: roots.length }, clientIp(req));
  res.json({ ok: true, count: roots.length });
});

export default router;
