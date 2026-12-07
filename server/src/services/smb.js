import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { JWT_SECRET, DATA_DIR } from '../config.js';

/**
 * SMB/CIFS 网络共享（异地存储）支持，跨平台：
 * - Windows：通过 UNC 路径（\\IP\共享名\子目录）访问，net use 建立凭据会话；
 * - Linux  （UOS/统信/CentOS 等）：通过 mount.cifs 将共享挂载到本地挂载点，
 *           然后按本地路径访问；密码经 credentials 文件传递，避免出现在命令行。
 * 密码统一 AES-256-GCM 加密后入库。
 *
 * accessRoot(policy) 是唯一需要向外暴露的“可访问根路径”入口：
 * - local 策略返回其 root_path；
 * - SMB 策略在 Windows 返回 UNC、Linux 返回挂载点 + 子目录。
 */

const isWin = process.platform === 'win32';

const KEY = crypto.createHash('sha256').update(`yunpan-smb:${JWT_SECRET}`).digest();

// Windows：已在当前进程内建立过会话的共享，避免每次文件操作都执行 net use
const connectedShares = new Set();
// Linux：已确认挂载的共享，避免重复 mount
const mountedShares = new Set();
// 正在异步预热的共享（仅 Windows），避免管理页轮询重复发起连接
const pendingShares = new Set();
// 失败后的冷却时间，避免共享离线时反复拉起 net use / mount
const retryAfter = new Map();

/** 加密 SMB 密码；空密码返回 null */
export function encryptSecret(plain) {
  if (!plain) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const encrypted = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('base64')}.${tag.toString('base64')}.${encrypted.toString('base64')}`;
}

/** 解密 SMB 密码；密钥变更等原因解密失败返回 null */
export function decryptSecret(payload) {
  if (!payload) return null;
  try {
    const [ivText, tagText, dataText] = String(payload).split('.');
    const decipher = crypto.createDecipheriv('aes-256-gcm', KEY, Buffer.from(ivText, 'base64'));
    decipher.setAuthTag(Buffer.from(tagText, 'base64'));
    return Buffer.concat([decipher.update(Buffer.from(dataText, 'base64')), decipher.final()]).toString('utf8');
  } catch {
    return null;
  }
}

/** 规范化服务器地址：允许 IP、主机名，或误填的 smb://、\\IP 前缀 */
export function normalizeSmbHost(raw) {
  const host = String(raw || '')
    .trim()
    .replace(/^smb:\/\//i, '')
    .replace(/^\\\\/, '')
    .replace(/^\/\//, '')
    .split(/[\\/]/)[0];
  if (!/^[a-zA-Z0-9._-]{1,253}$/.test(host)) {
    throw Object.assign(new Error('服务器 IP/主机名格式不正确'), { code: 'INVALID_SMB_HOST' });
  }
  return host;
}

/** 规范化共享名：去掉首尾斜杠，禁止路径分隔符 */
export function normalizeSmbShare(raw) {
  const share = String(raw || '')
    .trim()
    .replace(/^[\\/]+|[\\/]+$/g, '');
  if (!share || /[\\/:*?"<>|]/.test(share)) {
    throw Object.assign(new Error('共享名格式不正确'), { code: 'INVALID_SMB_SHARE' });
  }
  return share;
}

/** 规范化共享内子目录：禁止 . / .. 与 Windows 非法字符；入库统一用反斜杠存储，运行时再按平台拆分 */
export function normalizeSmbSubPath(raw) {
  const parts = String(raw || '')
    .trim()
    .split(/[\\/]+/)
    .filter(Boolean);
  if (parts.some((part) => part === '.' || part === '..' || /[:*?"<>|\x00-\x1f]/.test(part))) {
    throw Object.assign(new Error('共享子目录格式不正确'), { code: 'INVALID_SMB_SUBPATH' });
  }
  return parts.join('\\');
}

/** 生成 Windows UNC 路径：\\IP\共享名[\子目录] */
export function buildUncPath(host, share, subPath = '') {
  return `\\\\${host}\\${share}${subPath ? `\\${subPath}` : ''}`;
}

/** 共享根（Windows net use 使用）：\\IP\共享名 */
function shareRootOf(policy) {
  return `\\\\${policy.smb_host}\\${policy.smb_share}`;
}

/** Linux mount 使用的共享源：//IP/共享名 */
function unixShareSource(policy) {
  return `//${policy.smb_host}/${policy.smb_share}`;
}

/** 共享去重键：同 host+share 复用同一会话/挂载点 */
function shareKeyOf(policy) {
  return `${policy.smb_host}/${policy.smb_share}`.toLowerCase();
}

/** SMB 子目录按平台拆分（运行时拆分二次规范，保证 path.join 正确） */
function smbSubPathParts(policy) {
  return String(policy.smb_subpath || '')
    .split(/[\\/]+/)
    .filter(Boolean);
}

/** Linux 本地挂载点：固定到程序数据目录下，按 host+share 哈希，避免策略 ID 变化导致挂载点漂移 */
function mountPointOf(policy) {
  const id = crypto
    .createHash('sha1')
    .update(`${policy.smb_host}\u0000${policy.smb_share}`.toLowerCase())
    .digest('hex')
    .slice(0, 16);
  return path.join(DATA_DIR, 'mounts', `smb-${id}`);
}

/** 解码 /proc/mounts 中的八进制转义（空格等） */
function decodeMountField(s) {
  return s.replace(/\\([0-7]{3})/g, (_, o) => String.fromCharCode(parseInt(o, 8)));
}

/** Linux 下判断指定目录是否已被挂载（读取 /proc/self/mounts） */
function isCifsMounted(mp) {
  try {
    const text = fs.readFileSync('/proc/self/mounts', 'utf8');
    const target = path.resolve(mp);
    return text.split('\n').some((line) => {
      const cols = line.split(' ');
      return cols.length >= 2 && path.resolve(decodeMountField(cols[1])) === target;
    });
  } catch {
    return false;
  }
}

/** 当前是否有可用的 SMB 访问通道（Windows 会话 / Linux 挂载） */
export function isSmbConnected(policy) {
  if (!policy || policy.driver !== 'smb') return false;
  const key = shareKeyOf(policy);
  if (isWin) return connectedShares.has(key);
  return mountedShares.has(key) || isCifsMounted(mountPointOf(policy));
}

/** 计算策略当前平台下“可用 fs 直接访问的根路径”（不建立连接，纯路径计算） */
export function accessRoot(policy) {
  if (!policy) return null;
  if (policy.driver !== 'smb') return policy.root_path;
  if (isWin) return buildUncPath(policy.smb_host, policy.smb_share, policy.smb_subpath);
  return path.join(mountPointOf(policy), ...smbSubPathParts(policy));
}

/**
 * 异步预热：仅 Windows 需要（net use 异步），用于管理页容量轮询等不能阻塞主线程的场景。
 * Linux 下挂载由首次真实访问触发的 ensureSmbConnection 完成，避免容量轮询反复 mount。
 */
export function warmSmbConnection(policy) {
  if (!policy || policy.driver !== 'smb' || !isWin) return;
  const key = shareKeyOf(policy);
  if (connectedShares.has(key) || pendingShares.has(key)) return;
  if ((retryAfter.get(key) || 0) > Date.now()) return;
  const root = shareRootOf(policy);
  const password = decryptSecret(policy.smb_password_enc);
  const args = ['use', root];
  if (policy.smb_username) {
    if (password) args.push(password);
    args.push(`/user:${policy.smb_username}`);
  }
  pendingShares.add(key);
  const child = spawn('net', args, { windowsHide: true, stdio: 'ignore' });
  let done = false;
  const finish = (ok) => {
    if (done) return;
    done = true;
    const stillPending = pendingShares.has(key);
    pendingShares.delete(key);
    if (ok && stillPending && fs.existsSync(root)) {
      connectedShares.add(key);
      retryAfter.delete(key);
    } else if (!ok) {
      retryAfter.set(key, Date.now() + 30000);
    }
  };
  child.on('error', () => finish(false));
  child.on('close', (code) => finish(code === 0));
  setTimeout(() => {
    try {
      child.kill();
    } catch {
      /* ignore */
    }
    finish(false);
  }, 20000).unref();
}

/** Windows：net use 建立凭据会话 */
function ensureSmbWin(policy) {
  const key = shareKeyOf(policy);
  if (connectedShares.has(key)) return;
  if ((retryAfter.get(key) || 0) > Date.now()) {
    throw Object.assign(new Error(`SMB 共享暂不可用，请稍后重试：${shareRootOf(policy)}`), {
      code: 'SMB_UNAVAILABLE',
      status: 503,
    });
  }
  const root = shareRootOf(policy);
  const password = decryptSecret(policy.smb_password_enc);
  const args = ['use', root];
  if (policy.smb_username) {
    // net use 语法：net use \\host\share [password] [/user:username]
    if (password) args.push(password);
    args.push(`/user:${policy.smb_username}`);
  }
  const result = spawnSync('net', args, { windowsHide: true, encoding: 'utf8', timeout: 20000 });
  const output = `${result.stdout || ''}\n${result.stderr || ''}`.trim();
  // 1219：该共享已用其他凭据连接，若当前凭据仍能访问则继续复用
  const conflict = /1219/.test(output);
  if (result.error || (result.status !== 0 && !conflict)) {
    retryAfter.set(key, Date.now() + 30000);
    throw Object.assign(
      new Error(`无法连接 SMB 共享 ${root}${output ? `：${output.split(/\r?\n/)[0]}` : ''}`),
      { code: 'SMB_CONNECT_FAILED', status: 503 }
    );
  }
  if (!fs.existsSync(root)) {
    retryAfter.set(key, Date.now() + 30000);
    throw Object.assign(new Error(`SMB 共享不可访问：${root}`), { code: 'SMB_UNAVAILABLE', status: 503 });
  }
  connectedShares.add(key);
  retryAfter.delete(key);
}

/** Linux：mount -t cifs 挂载共享到本地挂载点 */
function ensureSmbLinux(policy) {
  const key = shareKeyOf(policy);
  const mp = mountPointOf(policy);
  if (mountedShares.has(key)) return;
  if (isCifsMounted(mp)) {
    mountedShares.add(key);
    return;
  }
  if ((retryAfter.get(key) || 0) > Date.now()) {
    throw Object.assign(new Error(`SMB 共享暂不可用，请稍后重试：${unixShareSource(policy)}`), {
      code: 'SMB_UNAVAILABLE',
      status: 503,
    });
  }
  const source = unixShareSource(policy);
  fs.mkdirSync(mp, { recursive: true });

  // 凭据通过独立 credentials 文件传递，避免密码出现在 ps 输出；空账号用 guest 访问
  const username = policy.smb_username || '';
  const password = decryptSecret(policy.smb_password_enc) || '';
  const opts = ['iocharset=utf8'];
  let credFile = null;
  if (username) {
    credFile = `${mp}.cred`;
    fs.writeFileSync(credFile, `username=${username}\npassword=${password}\n`, { mode: 0o600 });
    opts.push(`credentials=${credFile}`);
  } else {
    opts.push('guest');
  }

  const result = spawnSync('mount', ['-t', 'cifs', source, mp, '-o', opts.join(',')], {
    encoding: 'utf8',
    timeout: 30000,
  });
  const ok = result.status === 0 && isCifsMounted(mp);
  if (credFile) {
    try {
      fs.unlinkSync(credFile);
    } catch {
      /* ignore */
    }
  }
  if (!ok) {
    retryAfter.set(key, Date.now() + 30000);
    const detail = `${result.stderr || result.stdout || ''}`.trim().split('\n')[0];
    throw Object.assign(
      new Error(
        `无法挂载 SMB 共享 ${source}：${detail || '请确认已安装 cifs-utils 且服务以 root 运行'}`
      ),
      { code: 'SMB_CONNECT_FAILED', status: 503 }
    );
  }
  mountedShares.add(key);
  retryAfter.delete(key);
}

/** 确保策略对应的 SMB 共享当前可访问（Windows 建会话 / Linux 挂载） */
export function ensureSmbConnection(policy) {
  if (!policy || policy.driver !== 'smb') return;
  if (isWin) ensureSmbWin(policy);
  else ensureSmbLinux(policy);
}

/** 清除连接缓存；force=true 时同时断开现有会话/卸载挂载，确保凭据变更后重新认证 */
export function resetSmbConnection(policy, force = false) {
  if (!policy || policy.driver !== 'smb') return;
  const key = shareKeyOf(policy);
  connectedShares.delete(key);
  mountedShares.delete(key);
  pendingShares.delete(key);
  retryAfter.delete(key);
  if (!force) return;
  if (isWin) {
    if (policy.smb_host && policy.smb_share) {
      // net use 若不断开旧会话，改凭据后仍会沿用旧凭据
      spawnSync('net', ['use', shareRootOf(policy), '/delete', '/y'], {
        windowsHide: true,
        encoding: 'utf8',
        timeout: 10000,
      });
    }
  } else {
    const mp = mountPointOf(policy);
    if (isCifsMounted(mp)) {
      spawnSync('umount', [mp], { encoding: 'utf8', timeout: 15000 });
    }
  }
}

/**
 * 测试 SMB 连接：建立会话/挂载后实际写入并读取一个探针文件，验证“可连接 + 可写”。
 * 探针文件会在测试结束前删除。
 */
export function testSmbConnection({ host, share, subPath, username, password, passwordEnc }) {
  const policy = {
    driver: 'smb',
    smb_host: host,
    smb_share: share,
    smb_subpath: subPath || '',
    smb_username: username || '',
    smb_password_enc: passwordEnc || encryptSecret(password),
  };
  // 带凭据测试时先断开旧会话/卸载，避免沿用旧凭据误判为成功
  resetSmbConnection(policy, !!(username || password || passwordEnc));
  ensureSmbConnection(policy);
  const target = accessRoot(policy);
  fs.mkdirSync(target, { recursive: true });
  const probe = path.join(target, `.yunpan-probe-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`);
  try {
    fs.writeFileSync(probe, `ok:${os.hostname()}`, 'utf8');
    const content = fs.readFileSync(probe, 'utf8');
    if (!content.startsWith('ok:')) throw new Error('写入校验失败');
  } finally {
    try {
      fs.unlinkSync(probe);
    } catch {
      /* ignore */
    }
  }
  return { path: target };
}