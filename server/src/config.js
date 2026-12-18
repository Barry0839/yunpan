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

/**
 * 数据库配置：默认 SQLite（零配置可用）；通过根目录 config.json 或环境变量切换 MySQL 8.0 / PostgreSQL 14+ / 达梦 DM8。
 * config.json 结构见根目录 config.example.json：
 *   { "database": { "driver": "sqlite|mysql|postgres|dm", "mysql": {...}, "postgres": {...}, "dm": {...} } }
 * 环境变量优先级高于配置文件：YUNPAN_DB_DRIVER / YUNPAN_DB_HOST / YUNPAN_DB_PORT /
 * YUNPAN_DB_USER / YUNPAN_DB_PASSWORD / YUNPAN_DB_NAME / YUNPAN_DB_POOL / YUNPAN_DB_SSL / YUNPAN_DB_FILE
 * DM8 说明：端口默认 5236，database 对应登录模式（schema），留空则使用账号默认模式。
 */
export const DB_CONFIG = (() => {
  const cfgFile = process.env.YUNPAN_CONFIG || path.join(ROOT, 'config.json');
  let file = {};
  // 配置文件不存在 => 保持零配置 SQLite；存在但解析失败 => 直接报错，
  // 避免管理员已切换 MySQL/PostgreSQL/DM8 却因格式错误（如 Windows 编辑器写入的 BOM）静默退回 SQLite
  if (fs.existsSync(cfgFile)) {
    const text = fs.readFileSync(cfgFile, 'utf8').replace(/^\uFEFF/, '');
    try {
      file = JSON.parse(text) || {};
    } catch (err) {
      throw new Error(`数据库配置文件解析失败: ${cfgFile}（${err.message}）`);
    }
  }
  let driver = String(
    process.env.YUNPAN_DB_DRIVER || file?.database?.driver || 'sqlite'
  ).toLowerCase();
  // 达梦常用写法 dm8 / dameng，统一归一为 dm
  if (driver === 'dm8' || driver === 'dameng') driver = 'dm';
  if (!['sqlite', 'mysql', 'postgres', 'dm'].includes(driver)) {
    throw new Error(`不支持的数据库驱动: ${driver}（可选 sqlite / mysql / postgres / dm，dm 亦可写作 dm8）`);
  }
  if (driver === 'sqlite') {
    // 显式配置的路径按项目根目录解析（相对路径不会随启动目录漂移）；留空则用数据目录下的默认库
    const rawFile = process.env.YUNPAN_DB_FILE || file?.database?.sqlite?.file || '';
    return { driver, file: rawFile ? path.resolve(ROOT, rawFile) : DB_FILE };
  }
  const defaults = {
    mysql: { port: 3306, user: 'yunpan', database: 'yunpan' },
    postgres: { port: 5432, user: 'yunpan', database: 'yunpan' },
    dm: { port: 5236, user: 'SYSDBA', database: '' },
  }[driver];
  return {
    driver,
    host: process.env.YUNPAN_DB_HOST || file?.database?.[driver]?.host || '127.0.0.1',
    port: Number(process.env.YUNPAN_DB_PORT || file?.database?.[driver]?.port || defaults.port),
    user: process.env.YUNPAN_DB_USER || file?.database?.[driver]?.user || defaults.user,
    password: process.env.YUNPAN_DB_PASSWORD || file?.database?.[driver]?.password || '',
    database:
      process.env.YUNPAN_DB_NAME ?? file?.database?.[driver]?.database ?? defaults.database,
    poolSize: Number(process.env.YUNPAN_DB_POOL || file?.database?.[driver]?.poolSize || 10),
    ssl: String(process.env.YUNPAN_DB_SSL || file?.database?.[driver]?.ssl || 'false') === 'true',
  };
})();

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

// 全站强制 HTTPS：HTTPS_PORT 沿用 PORT；HTTP_PORT 监听纯 HTTP 并 301 跳转到 HTTPS
export const HTTPS_PORT = Number(process.env.HTTPS_PORT || PORT);
export const HTTP_PORT = Number(process.env.HTTP_PORT || 80);
// Nginx 前置部署（可选）：由 Nginx 终止 TLS、托管静态资源并直出文件，
// Node 只监听内网 HTTP，避免重复握手开销；配合 deploy/nginx.conf 使用
export const BEHIND_NGINX = process.env.BEHIND_NGINX === '1';
// 下载/预览通过 X-Accel-Redirect 交给 Nginx 发送（需 Nginx 配置 /__objects/ 内部 location）
export const USE_X_ACCEL = process.env.USE_X_ACCEL === '1';
// 监听地址；Nginx 前置时建议 127.0.0.1，避免绕过代理直接访问后端
export const BIND_HOST = process.env.BIND_HOST || '';
// 证书优先取环境变量指定路径；未指定时默认放在数据目录 tls/ 下（可由 openssl 自动生成）
export const HTTPS_CERT = process.env.HTTPS_CERT
  ? path.resolve(process.env.HTTPS_CERT)
  : path.join(DATA_DIR, 'tls', 'cert.pem');
export const HTTPS_KEY = process.env.HTTPS_KEY
  ? path.resolve(process.env.HTTPS_KEY)
  : path.join(DATA_DIR, 'tls', 'key.pem');
