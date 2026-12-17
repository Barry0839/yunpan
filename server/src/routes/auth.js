import { Router } from 'express';
import { db } from '../db.js';
import { signToken, auth, clientIp } from '../middleware/auth.js';
import { verifyPassword, hashPassword } from '../utils/password.js';
import { userWithGroup, userUsage, personalUsage } from '../services/quota.js';
import { audit } from '../services/audit.js';
import { now } from '../utils/misc.js';
import { ah } from '../utils/async.js';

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

export async function sessionPayload(user) {
  const setting = async (key, fallback) => {
    const row = await db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
    return row ? Number(row.value) : fallback;
  };
  return {
    user: publicUser(user),
    usage: await userUsage(user),
    // 个人空间独立配额；未分配时 quota 为 0，前端不展示入口
    personal: await personalUsage(user),
    group: {
      id: user.group_id,
      name: user.group_name,
      quotaBytes: user.quota_bytes,
      singleFileLimitBytes: user.single_file_limit_bytes,
      allowShare: !!user.allow_external_share,
      allowDownload: !!user.allow_download,
    },
    sharePolicy: {
      defaultExpireDays: await setting('share_default_expire_days', 7),
      maxExpireDays: await setting('share_max_expire_days', 30),
    },
  };
}

router.post('/login', ah(async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ code: 'BAD_REQUEST', message: '请输入用户名和密码' });
  }
  const account = String(username).trim();
  // 登录支持两种账号：用户名，或工号（employee_no）。优先精确匹配用户名，再回退匹配工号。
  let user = await db.prepare('SELECT * FROM users WHERE username = ?').get(account);
  if (!user) user = await db.prepare('SELECT * FROM users WHERE employee_no = ?').get(account);
  // 用户不存在与密码错误返回同一提示，避免账号枚举
  if (!user) {
    return res.status(401).json({ code: 'LOGIN_FAILED', message: '用户名、工号或密码错误' });
  }
  // 登录锁定：锁定未到期时直接拒绝，不再校验密码，也不累加失败次数
  if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
    const minutes = Math.ceil((new Date(user.locked_until).getTime() - Date.now()) / 60000);
    return res
      .status(423)
      .json({ code: 'ACCOUNT_LOCKED', message: `连续登录失败，账号已锁定，请 ${minutes} 分钟后重试` });
  }
  if (!verifyPassword(password, user.password_hash)) {
    // 连续 5 次失败锁定 15 分钟；锁定成功后清零计数器，避免解锁后误判
    const attempts = (Number(user.failed_login_attempts) || 0) + 1;
    if (attempts >= 5) {
      const until = new Date(Date.now() + 15 * 60 * 1000).toISOString();
      await db.prepare('UPDATE users SET failed_login_attempts = 0, locked_until = ? WHERE id = ?').run(
        until,
        user.id
      );
      return res
        .status(423)
        .json({ code: 'ACCOUNT_LOCKED', message: '连续 5 次登录失败，账号已锁定 15 分钟' });
    }
    await db.prepare('UPDATE users SET failed_login_attempts = ? WHERE id = ?').run(attempts, user.id);
    return res.status(401).json({ code: 'LOGIN_FAILED', message: '用户名、工号或密码错误' });
  }
  if (user.status === 'frozen') {
    return res.status(403).json({ code: 'ACCOUNT_FROZEN', message: '账号已冻结，请联系管理员' });
  }
  // 登录成功：清零失败次数并解除锁定
  await db.prepare('UPDATE users SET failed_login_attempts = 0, locked_until = NULL WHERE id = ?').run(user.id);
  const ts = now();
  const ip = clientIp(req);
  const ua = String(req.headers['user-agent'] || '').slice(0, 200);
  // 异地/新设备检测：上次 IP 存在且与本次不同 → 异地；同 IP 但 UA 变化 → 新设备（首次登录不提示）
  let loginAlert = null;
  if (user.last_login_ip && user.last_login_ip !== ip) {
    loginAlert = `检测到异地登录：上次登录 IP 为 ${user.last_login_ip}，本次为 ${ip}，如非本人操作请尽快修改密码`;
  } else if (user.last_login_at && user.last_login_ua && user.last_login_ua !== ua) {
    loginAlert = '检测到新的设备/浏览器登录，如非本人操作请尽快修改密码';
  }
  await db.prepare('UPDATE users SET last_login_at = ?, last_login_ip = ?, last_login_ua = ? WHERE id = ?').run(
    ts,
    ip,
    ua,
    user.id
  );
  const full = await userWithGroup(user.id);
  await audit(full, 'auth.login', 'user', full.id, { username: full.username, ip, ipChanged: !!loginAlert }, ip);
  res.json({ token: signToken(full), ...(await sessionPayload(full)), loginAlert });
}));

router.get('/me', auth, ah(async (req, res) => {
  res.json(await sessionPayload(req.user));
}));

router.post('/change-password', auth, ah(async (req, res) => {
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
  await db.prepare(
    'UPDATE users SET password_hash = ?, must_change_password = 0, token_version = token_version + 1 WHERE id = ?'
  ).run(hashPassword(newPassword), req.user.id);
  await audit(req.user, 'auth.change_password', 'user', req.user.id, {}, clientIp(req));
  // 旧令牌全部失效，为当前会话签发新令牌
  const full = await userWithGroup(req.user.id);
  res.json({ ok: true, token: signToken(full) });
}));

router.post('/logout', auth, ah(async (req, res) => {
  // 服务端吊销：递增版本号，客户端即使保存了旧令牌也无法再使用
  await db.prepare('UPDATE users SET token_version = token_version + 1 WHERE id = ?').run(req.user.id);
  await audit(req.user, 'auth.logout', 'user', req.user.id, {}, clientIp(req));
  res.json({ ok: true });
}));

export default router;
