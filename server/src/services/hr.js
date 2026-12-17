import { db } from '../db.js';

/**
 * 生成下一个工号：5 位数字字符串，全局递增。
 * 事务内「upsert 原子自增 + 回读」，避免并发创建时取到重复工号；
 * 不使用 RETURNING，以保证 SQLite / MySQL 8.0 / PostgreSQL 14+ 三方言写法一致。
 * 超过 99999 后自动扩展为 6 位及以上。
 */
export async function nextEmployeeNo() {
  const seq = await db.tx(async () => {
    await db
      .prepare(
        `INSERT INTO settings (key, value) VALUES ('employee_no_seq', '1')
         ON CONFLICT(key) DO UPDATE SET value = CAST(value AS INTEGER) + 1`
      )
      .run();
    const row = await db.prepare("SELECT value FROM settings WHERE key = 'employee_no_seq'").get();
    return Number(row.value);
  });
  return String(seq).padStart(5, '0');
}

/** 预览下一个工号（不占用），用于新建用户表单展示 */
export async function peekEmployeeNo() {
  const row = await db.prepare("SELECT value FROM settings WHERE key = 'employee_no_seq'").get();
  const seq = row ? Number(row.value) + 1 : 1;
  return String(seq).padStart(5, '0');
}
