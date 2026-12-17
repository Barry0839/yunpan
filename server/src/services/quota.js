import { db } from '../db.js';

/** 已用容量只统计“未删除”的文件；space 区分普通空间与个人空间（个人空间使用独立配额） */
export async function usedBytes(userId, space = 'normal') {
  const row = await db
    .prepare(
      "SELECT COALESCE(SUM(size), 0) AS bytes FROM nodes WHERE owner_id = ? AND type = 'file' AND deleted_at IS NULL AND space = ?"
    )
    .get(userId, space);
  return row.bytes;
}

export async function userWithGroup(userId) {
  return await db
    .prepare(
      `SELECT u.*, g.name AS group_name, g.quota_bytes, g.single_file_limit_bytes,
              g.allow_external_share, g.allow_download, g.allow_webdav, c.name AS company_name
       FROM users u
       JOIN groups g ON g.id = u.group_id
       LEFT JOIN companies c ON c.id = u.company_id
       WHERE u.id = ?`
    )
    .get(userId);
}

/** 计算指定空间的配额使用率：>=80% 前端告警，>=95% 禁止继续写入 */
export async function spaceUsage(user, space = 'normal') {
  const used = await usedBytes(user.id, space);
  const quota = (space === 'personal' ? user.personal_quota_bytes : user.quota_bytes) || 0;
  const ratio = quota > 0 ? used / quota : 0;
  return {
    used,
    quota,
    ratio,
    warning: ratio >= 0.8,
    limit: ratio >= 0.95,
  };
}

/** 「我的文件」配额使用率（个人空间不计入用户组配额） */
export async function userUsage(user) {
  return await spaceUsage(user, 'normal');
}

/** 个人空间配额使用率 */
export async function personalUsage(user) {
  return await spaceUsage(user, 'personal');
}

/** 校验容量：80% 提示、95% 禁止继续上传（方案 AC-06） */
export async function assertQuota(user, incomingBytes, space = 'normal') {
  const usage = await spaceUsage(user, space);
  if (usage.quota <= 0) return usage;
  if ((usage.used + incomingBytes) / usage.quota >= 0.95) {
    const err = new Error(
      space === 'personal'
        ? '个人空间已超过 95% 配额上限，暂时无法上传，请联系管理员扩容'
        : '已超过 95% 配额上限，暂时无法上传，请联系管理员扩容'
    );
    err.status = 409;
    err.code = 'QUOTA_LIMIT_EXCEEDED';
    throw err;
  }
  return usage;
}
