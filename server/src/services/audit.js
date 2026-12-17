import { db } from '../db.js';
import { now } from '../utils/misc.js';

export async function audit(actor, action, targetType, targetId, detail = {}, ip = '') {
  await db.prepare(
    'INSERT INTO audit_logs (actor_id, actor_name, action, target_type, target_id, detail, ip, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(
    actor?.id ?? null,
    actor?.display_name ?? actor?.username ?? 'system',
    action,
    targetType ?? null,
    targetId != null ? String(targetId) : null,
    JSON.stringify(detail ?? {}),
    ip || null,
    now()
  );
}

export async function queryAudit({ from, to, action, actor, actorIds, page = 1, pageSize = 20 }) {
  const where = [];
  const params = [];
  if (from) {
    where.push('created_at >= ?');
    params.push(from);
  }
  if (to) {
    where.push('created_at <= ?');
    params.push(to);
  }
  if (action) {
    where.push('action = ?');
    params.push(action);
  }
  if (actor) {
    where.push('actor_name LIKE ?');
    params.push(`%${actor}%`);
  }
  // actorIds 为空数组表示“当前身份看不到任何操作者”（如部门无下属），应返回空结果；
  // undefined 表示不按操作者过滤（如 R1 管理员）。
  if (actorIds && actorIds.length) {
    where.push(`actor_id IN (${actorIds.map(() => '?').join(',')})`);
    params.push(...actorIds);
  } else if (actorIds) {
    where.push('1 = 0');
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = (await db.prepare(`SELECT COUNT(*) AS c FROM audit_logs ${clause}`).get(...params)).c;
  // 分页参数做上限保护，避免一次拉取过多数据
  const safePage = Math.max(1, Number(page) || 1);
  const safeSize = Math.min(100, Math.max(1, Number(pageSize) || 20));
  // 左连用户表带出操作人工号，供日志页展示；ORDER BY 必须限定主表避免与 users.id 歧义
  const rows = await db
    .prepare(
      `SELECT audit_logs.*, u.employee_no AS actor_employee_no
       FROM audit_logs LEFT JOIN users u ON u.id = audit_logs.actor_id
       ${clause} ORDER BY audit_logs.id DESC LIMIT ? OFFSET ?`
    )
    .all(...params, safeSize, (safePage - 1) * safeSize);
  return { total, page: safePage, pageSize: safeSize, items: rows };
}

export async function auditAll({ from, to, action, actor, actorIds }) {
  const where = [];
  const params = [];
  if (from) {
    where.push('created_at >= ?');
    params.push(from);
  }
  if (to) {
    where.push('created_at <= ?');
    params.push(to);
  }
  if (action) {
    where.push('action = ?');
    params.push(action);
  }
  if (actor) {
    where.push('actor_name LIKE ?');
    params.push(`%${actor}%`);
  }
  if (actorIds && actorIds.length) {
    where.push(`actor_id IN (${actorIds.map(() => '?').join(',')})`);
    params.push(...actorIds);
  } else if (actorIds) {
    // 空数组 -> 无可见操作者，强制返回空集
    where.push('1 = 0');
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  // 导出上限 5000 条，避免一次导出拖垮服务；同样左连用户表带出工号
  return await db
    .prepare(
      `SELECT audit_logs.*, u.employee_no AS actor_employee_no
       FROM audit_logs LEFT JOIN users u ON u.id = audit_logs.actor_id
       ${clause} ORDER BY audit_logs.id DESC LIMIT 5000`
    )
    .all(...params);
}

