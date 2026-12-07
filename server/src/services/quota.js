import { db } from '../db.js';

/** 已用容量只统计“未删除”的文件；回收站中的文件不占用配额（方案约定） */
export function usedBytes(userId) {
  return db
    .prepare(
      "SELECT COALESCE(SUM(size), 0) AS bytes FROM nodes WHERE owner_id = ? AND type = 'file' AND deleted_at IS NULL"
    )
    .get(userId).bytes;
}

export function userWithGroup(userId) {
  return db
    .prepare(
      `SELECT u.*, g.name AS group_name, g.quota_bytes, g.single_file_limit_bytes,
              g.allow_external_share, g.allow_webdav, c.name AS company_name
       FROM users u
       JOIN groups g ON g.id = u.group_id
       LEFT JOIN companies c ON c.id = u.company_id
       WHERE u.id = ?`
    )
    .get(userId);
}

/** 计算配额使用率：>=80% 前端告警，>=95% 禁止继续写入 */
export function userUsage(user) {
  const used = usedBytes(user.id);
  const quota = user.quota_bytes || 0;
  const ratio = quota > 0 ? used / quota : 0;
  return {
    used,
    quota,
    ratio,
    warning: ratio >= 0.8,
    limit: ratio >= 0.95,
  };
}

/** 校验容量：80% 提示、95% 禁止继续上传（方案 AC-06） */
export function assertQuota(user, incomingBytes) {
  const usage = userUsage(user);
  if (usage.quota <= 0) return usage;
  if ((usage.used + incomingBytes) / usage.quota >= 0.95) {
    const err = new Error('已超过 95% 配额上限，暂时无法上传，请联系管理员扩容');
    err.status = 409;
    err.code = 'QUOTA_LIMIT_EXCEEDED';
    throw err;
  }
  return usage;
}
