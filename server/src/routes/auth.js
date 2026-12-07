import { Router } from 'express';
import { db } from '../db.js';
import { signToken, auth, clientIp } from '../middleware/auth.js';
import { verifyPassword, hashPassword } from '../utils/password.js';
import { userWithGroup, userUsage } from '../services/quota.js';
import { audit } from '../services/audit.js';
import { now } from '../utils/misc.js';

const router = Router();

function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    displayName: user.display_name,
    role: user.role,
    department: user.department,
    employeeNo: user.employee_no,
    companyId: user.company_id,
    companyName: user.company_name,
    status: user.status,
    groupId: user.group_id,
    groupName: user.group_name,
    mustChangePassword: !!user.must_change_password,
    lastLoginAt: user.last_login_at,
  };
}

export function sessionPayload(user) {
  const setting = (key, fallback) => {
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
    return row ? Number(row.value) : fallback;
  };
  return {
    user: publicUser(user),
    usage: userUsage(user),
    group: {
      id: user.group_id,
      name: user.group_name,
      quotaBytes: user.quota_bytes,
      singleFileLimitBytes: user.single_file_limit_bytes,
      allowExternalShare: !!user.allow_external_share,
      allowWebdav: !!user.allow_webdav,
    },
    sharePolicy: {
      defaultExpireDays: setting('share_default_expire_days', 7),
      maxExpireDays: setting('share_max_expire_days', 30),
    },
  };
}

router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ code: 'BAD_REQUEST', message: '请输入用户名和密码' });
  }
  const account = String(username).trim();
  // 登录支持两种账号：用户名，或工号（employee_no）。优先精确匹配用户名，再回退匹配工号。
  let user = db.prepare('SELECT * FROM users WHERE username = ?').get(account);
  if (!user) user = db.prepare('SELECT * FROM users WHERE employee_no = ?').get(account);
  // 用户不存在与密码错误返回同一提示，避免账号枚举
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ code: 'LOGIN_FAILED', message: '用户名、工号或密码错误' });
  }
  if (user.status === 'frozen') {
    return res.status(403).json({ code: 'ACCOUNT_FROZEN', message: '账号已冻结，请联系管理员' });
  }
  const ts = now();
  db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(ts, user.id);
  const full = userWithGroup(user.id);
  audit(full, 'auth.login', 'user', full.id, { username: full.username }, clientIp(req));
  res.json({ token: signToken(full), ...sessionPayload(full) });
});

router.get('/me', auth, (req, res) => {
  res.json(sessionPayload(req.user));
});

router.post('/change-password', auth, (req, res) => {
  const { oldPassword, newPassword } = req.body || {};
  if (!verifyPassword(oldPassword || '', req.user.password_hash)) {
    return res.status(400).json({ code: 'OLD_PASSWORD_WRONG', message: '原密码不正确' });
  }
  if (typeof newPassword !== 'string' || newPassword.length < 8) {
    return res.status(400).json({ code: 'WEAK_PASSWORD', message: '新密码至少 8 位' });
  }
  if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
    return res.status(400).json({ code: 'WEAK_PASSWORD', message: '新密码需同时包含字母和数字' });
  }
  // 递增 token_version，使所有旧 JWT 立即失效，再为当前会话签发新令牌
  db.prepare(
    'UPDATE users SET password_hash = ?, must_change_password = 0, token_version = token_version + 1 WHERE id = ?'
  ).run(hashPassword(newPassword), req.user.id);
  audit(req.user, 'auth.change_password', 'user', req.user.id, {}, clientIp(req));
  // 旧令牌全部失效，为当前会话签发新令牌
  const full = userWithGroup(req.user.id);
  res.json({ ok: true, token: signToken(full) });
});

router.post('/logout', auth, (req, res) => {
  // 服务端吊销：递增版本号，客户端即使保存了旧令牌也无法再使用
  db.prepare('UPDATE users SET token_version = token_version + 1 WHERE id = ?').run(req.user.id);
  audit(req.user, 'auth.logout', 'user', req.user.id, {}, clientIp(req));
  res.json({ ok: true });
});

export default router;
