import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const ROOT = path.resolve(__dirname, '../..');

// 软件版本号统一取自项目根目录 VERSION（安装/更新脚本也读取同一文件做版本比对）
// VERSION 为 k-v 格式：VERSION=1.0.0 / BUILD_TIME=YYYY-MM-DD HH:mm:ss，同时兼容早期纯文本
function readVersion() {
  const file = path.join(ROOT, 'VERSION');
  try {
    const text = fs.readFileSync(file, 'utf8');
    const match = text.match(/^\s*VERSION\s*=\s*(.+)$/m);
    if (match) return match[1].trim().replace(/^["']|["']$/g, '');
    const plain = text.trim();
    if (plain && !plain.includes('=')) return plain;
  } catch {
    /* 回退到 package.json */
  }
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, 'server/package.json'), 'utf8')).version || 'unknown';
  } catch {
    return 'unknown';
  }
}

export const APP_VERSION = readVersion();
export const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(ROOT, 'data');
export const UPLOAD_TMP = path.join(DATA_DIR, 'tmp');
export const STORAGE_DIR = path.join(DATA_DIR, 'storage');
export const DB_FILE = path.join(DATA_DIR, 'yunpan.db');

for (const dir of [DATA_DIR, UPLOAD_TMP, STORAGE_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

// JWT 密钥优先取环境变量；未配置时在数据目录生成并持久化，避免重启后令牌全部失效
const secretFile = path.join(DATA_DIR, '.jwt-secret');
let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  if (fs.existsSync(secretFile)) {
    jwtSecret = fs.readFileSync(secretFile, 'utf8').trim();
  } else {
    jwtSecret = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(secretFile, jwtSecret);
  }
}

export const JWT_SECRET = jwtSecret;
export const TOKEN_TTL = '12h';
export const PORT = Number(process.env.PORT || 4000);
export const GB = 1024 ** 3;
export const MB = 1024 ** 2;
