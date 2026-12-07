import crypto from 'node:crypto';

const KEY_LEN = 64;

/** 口令加盐哈希：scrypt + 随机盐，存储格式为 "salt:hash" */
export function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(plain), salt, KEY_LEN).toString('hex');
  return `${salt}:${hash}`;
}

/** 使用恒定时间比较，避免通过响应时间差异探测口令 */
export function verifyPassword(plain, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const candidate = crypto.scryptSync(String(plain), salt, KEY_LEN);
  const expected = Buffer.from(hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

export function randomToken(bytes = 10) {
  return crypto.randomBytes(bytes).toString('hex');
}
