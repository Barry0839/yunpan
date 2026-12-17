import jwt from 'jsonwebtoken';
import { db } from '../db.js';
import { JWT_SECRET } from '../config.js';
import { ah } from '../utils/async.js';
import { userWithGroup } from '../services/quota.js';

/**
 * 签发 JWT：携带 token_version（用户改密/被强制下线时递增），
 * 使旧令牌立即失效，解决“JWT 无法主动吊销”的问题。
 */
export function signToken(user) {
  return jwt.sign(
    { uid: user.id, role: user.role, ver: Number(user.token_version || 0) },
    JWT_SECRET,
    { expiresIn: '12h' }
  );
}

export const auth = ah(async (req, res, next) => {
  // 仅接受标准 Bearer 头，避免从 Cookie/查询串中读取令牌造成 CSRF/泄漏
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ code: 'UNAUTHORIZED', message: '请先登录' });
  }
  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    return res.status(401).json({ code: 'TOKEN_INVALID', message: '登录已过期，请重新登录' });
  }
  // 每次请求都回查用户：账号被删除/冻结、角色变更、令牌版本变化都会立刻生效
  const user = await userWithGroup(payload.uid);
  if (!user) {
    return res.status(401).json({ code: 'UNAUTHORIZED', message: '账号不存在' });
  }
  if (Number(payload.ver || 0) !== Number(user.token_version || 0)) {
    return res.status(401).json({ code: 'TOKEN_REVOKED', message: '登录状态已失效，请重新登录' });
  }
  if (user.status === 'frozen') {
    return res.status(403).json({ code: 'ACCOUNT_FROZEN', message: '账号已冻结，请联系管理员' });
  }
  req.user = user;
  // 除认证相关接口外，初始密码未修改的账号不能访问任何业务接口
  if (user.must_change_password && !req.originalUrl.startsWith('/api/auth')) {
    return res.status(403).json({ code: 'PASSWORD_CHANGE_REQUIRED', message: '请先修改初始密码' });
  }
  next();
});

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ code: 'FORBIDDEN', message: '无权访问该资源' });
    }
    next();
  };
}

/**
 * 可选登录：定向分享页需要识别访问者身份，但未登录时不直接拦截，
 * 由具体接口返回 LOGIN_REQUIRED，便于前端展示“请先登录”引导。
 */
export const authOptional = ah(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (token) {
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      const user = await userWithGroup(payload.uid);
      const valid =
        user &&
        user.status !== 'frozen' &&
        !user.must_change_password &&
        Number(payload.ver || 0) === Number(user.token_version || 0);
      if (valid) req.user = user;
    } catch {
      /* 令牌无效按未登录处理，避免泄露具体原因 */
    }
  }
  next();
});

/** 取客户端 IP：优先代理头；仅在可信反向代理后部署时使用，否则可被伪造 */
export function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length) return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress?.replace('::ffff:', '') || '';
}
