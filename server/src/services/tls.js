import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { HTTPS_CERT, HTTPS_KEY } from '../config.js';

/** 证书缺失时用 openssl 生成自签名证书（有效期 10 年），保证“强制 HTTPS”始终可用 */
function ensureCert() {
  if (fs.existsSync(HTTPS_CERT) && fs.existsSync(HTTPS_KEY)) return true;
  try {
    fs.mkdirSync(path.dirname(HTTPS_CERT), { recursive: true });
    fs.mkdirSync(path.dirname(HTTPS_KEY), { recursive: true });
    execFileSync(
      'openssl',
      [
        'req',
        '-x509',
        '-newkey',
        'rsa:2048',
        '-keyout',
        HTTPS_KEY,
        '-out',
        HTTPS_CERT,
        '-days',
        '3650',
        '-nodes',
        '-subj',
        '/CN=yunpan',
      ],
      { stdio: 'ignore' }
    );
    return fs.existsSync(HTTPS_CERT) && fs.existsSync(HTTPS_KEY);
  } catch {
    return false;
  }
}

/** 返回 Node https.createServer 所需的 { key, cert }；证书不可用时返回 null（回退 HTTP） */
export function httpsOptions() {
  if (!ensureCert()) return null;
  try {
    return { key: fs.readFileSync(HTTPS_KEY), cert: fs.readFileSync(HTTPS_CERT) };
  } catch {
    return null;
  }
}