import { db } from '../db.js';

/**
 * 生成下一个工号：5 位数字字符串，全局递增。
 * 使用 settings 表中的 employee_no_seq 做原子自增（单条 upsert + RETURNING），
 * 避免并发创建时取到重复工号；超过 99999 后自动扩展为 6 位及以上。
 */
export function nextEmployeeNo() {
  const row = db
    .prepare(
      `INSERT INTO settings (key, value) VALUES ('employee_no_seq', '0')
       ON CONFLICT(key) DO UPDATE SET value = CAST(value AS INTEGER) + 1
       RETURNING CAST(value AS INTEGER) AS seq`
    )
    .get();
  return String(row.seq).padStart(5, '0');
}

/** 预览下一个工号（不占用），用于新建用户表单展示 */
export function peekEmployeeNo() {
  const row = db.prepare("SELECT value FROM settings WHERE key = 'employee_no_seq'").get();
  const seq = row ? Number(row.value) + 1 : 1;
  return String(seq).padStart(5, '0');
}
