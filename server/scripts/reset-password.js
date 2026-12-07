/**
 * 密码重置离线工具（break-glass）
 *
 * 用途：当用户（尤其是唯一系统管理员 R1）忘记密码、无法通过页面登录时，
 *       可在服务器上直接执行本脚本重置其密码。
 *
 * 用法：
 *   node scripts/reset-password.js <用户名或工号> [新密码]
 *
 * 说明：
 *   - 不传新密码时自动生成随机临时密码并打印一次，账号首次登录会被强制改密；
 *   - 账号可用登录用户名（新账号即工号）或工号匹配；
 *   - 重置会递增 token_version，使该账号此前的所有登录令牌立即失效。
 */
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { DB_FILE } from '../src/config.js';
import { hashPassword } from '../src/utils/password.js';

const args = process.argv.slice(2);
const target = String(args[0] || '').trim();
const explicit = args[1];

if (!target) {
  console.error('用法: node scripts/reset-password.js <用户名或工号> [新密码]');
  process.exit(1);
}

// 显式密码需满足与在线改密一致的强度：至少 8 位且同时包含字母和数字
if (explicit && !(explicit.length >= 8 && /[A-Za-z]/.test(explicit) && /\d/.test(explicit))) {
  console.error('新密码至少 8 位，且需同时包含字母和数字');
  process.exit(3);
}

const db = new DatabaseSync(DB_FILE);
// 服务可能正在运行（WAL 模式），设置忙等待避免偶发写锁冲突
db.exec('PRAGMA busy_timeout = 5000');

const user = db
  .prepare('SELECT id, username, employee_no, display_name FROM users WHERE username = ? OR employee_no = ?')
  .get(target, target);

if (!user) {
  console.error(`未找到用户名或工号为「${target}」的账号`);
  db.close();
  process.exit(2);
}

const tempPassword = explicit || `Yp@${crypto.randomBytes(6).toString('base64url')}`;

db.prepare(
  'UPDATE users SET password_hash = ?, must_change_password = 1, token_version = token_version + 1 WHERE id = ?'
).run(hashPassword(tempPassword), user.id);

console.log('密码已重置');
console.log(`  账号：${user.username}（工号 ${user.employee_no || '-'}，姓名 ${user.display_name}）`);
console.log(`  临时密码：${tempPassword}`);
console.log('  该账号此前的登录状态已全部失效，首次登录需修改密码。');

db.close();