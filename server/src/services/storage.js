import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { STORAGE_DIR } from '../config.js';
import { ensureSmbConnection, isSmbConnected, accessRoot } from './smb.js';

export async function getPolicy(id) {
  return await db.prepare('SELECT * FROM storage_policies WHERE id = ?').get(id);
}

export async function defaultPolicy() {
  return await db
    .prepare(
      "SELECT * FROM storage_policies WHERE status = 'enabled' ORDER BY is_default DESC, id ASC LIMIT 1"
    )
    .get();
}

/** 流式计算文件 SHA-256，避免大文件一次性读入内存 */
export function hashFile(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('error', reject);
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}

/** 移动临时文件到对象目录；跨分区（EXDEV）时退化为“复制 + 删除” */
function moveFile(src, dest) {
  try {
    fs.renameSync(src, dest);
  } catch (err) {
    if (err.code === 'EXDEV') {
      fs.copyFileSync(src, dest);
      fs.unlinkSync(src);
    } else {
      throw err;
    }
  }
}

/**
 * 将临时文件写入对象存储（内容寻址 + 去重 / 秒传）。
 * 对象键为 objects/<哈希前两位>/<完整哈希>：
 * - 哈希相同说明内容完全一致，直接复用已有对象并增加引用计数；
 * - 引用计数归零时才真正删除对象，保证多文件共享同一内容时不误删。
 */
export async function storeObject(tmpPath, hash, size, policy) {
  const existing = await db.prepare('SELECT * FROM objects WHERE hash = ?').get(hash);
  if (existing) {
    await db.prepare('UPDATE objects SET ref_count = ref_count + 1 WHERE hash = ?').run(hash);
    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    // 返回自增后的记录，调用方据此判断是否命中已有对象（秒传）
    return await db.prepare('SELECT * FROM objects WHERE hash = ?').get(hash);
  }
  const key = `objects/${hash.slice(0, 2)}/${hash}`;
  const full = path.join(accessRoot(policy), key);
  // SMB 网络存储：写入前确保共享会话/挂载可用，否则直接返回 503，避免产生半成品对象
  ensureSmbConnection(policy);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  moveFile(tmpPath, full);
  await db.prepare(
    'INSERT INTO objects (hash, size, ref_count, object_key, policy_id, created_at) VALUES (?, ?, 1, ?, ?, ?)'
  ).run(hash, size, key, policy.id, new Date().toISOString());
  return await db.prepare('SELECT * FROM objects WHERE hash = ?').get(hash);
}

export async function objectPath(object) {
  const policy = await getPolicy(object.policy_id);
  if (!policy) return null;
  // 读取对象前同样要确保 SMB 会话存在（下载、预览、删除都会走这里）
  ensureSmbConnection(policy);
  return path.join(accessRoot(policy), object.object_key);
}

/**
 * 生成 Nginx X-Accel-Redirect 内部路径（/__objects/...），由 Nginx 零拷贝直出文件。
 * 仅当对象位于本地存储的 STORAGE_DIR 下时可用；SMB 或自定义根路径返回 null，退回 Node 流式输出。
 */
export async function xAccelPath(object) {
  const policy = await getPolicy(object.policy_id);
  if (!policy || policy.driver !== 'local') return null;
  const base = path.resolve(STORAGE_DIR);
  const full = path.resolve(accessRoot(policy), object.object_key);
  const rel = path.relative(base, full);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
  return `/__objects/${rel.split(path.sep).map(encodeURIComponent).join('/')}`;
}

/** 释放一次对象引用：仅当引用计数降到 0 时才删除物理对象与数据库记录 */
export async function releaseObject(hash) {
  const object = await db.prepare('SELECT * FROM objects WHERE hash = ?').get(hash);
  if (!object) return;
  if (object.ref_count > 1) {
    await db.prepare('UPDATE objects SET ref_count = ref_count - 1 WHERE hash = ?').run(hash);
    return;
  }
  const full = await objectPath(object);
  if (full && fs.existsSync(full)) {
    try {
      fs.unlinkSync(full);
    } catch {
      /* ignore */
    }
  }
  await db.prepare('DELETE FROM objects WHERE hash = ?').run(hash);
}

export async function policyUsage(policyId) {
  return await db
    .prepare('SELECT COUNT(*) AS objects, COALESCE(SUM(size), 0) AS bytes FROM objects WHERE policy_id = ?')
    .get(policyId);
}

/** 读取策略根路径所在磁盘的真实容量；SMB 共享在连接可用时同样读取真实容量 */
export function policyDisk(policy) {
  if (!policy || !['local', 'smb'].includes(policy.driver)) return null;
  // SMB 未连接时直接返回 null，避免管理页容量轮询被同步 net use 阻塞；
  // 管理接口会异步预热连接，下次轮询即可读取真实容量
  if (policy.driver === 'smb' && !isSmbConnected(policy)) return null;
  try {
    ensureSmbConnection(policy);
    const stats = fs.statfsSync(accessRoot(policy));
    const blockSize = Number(stats.bsize || stats.frsize || 0);
    const totalBytes = blockSize * Number(stats.blocks || 0);
    // 普通用户可用量取 bavail；已用量按 bfree 计算，不含 root 预留块，避免虚高
    const freeBytes = blockSize * Number(stats.bavail ?? stats.bfree ?? 0);
    const usedBytes = Math.max(0, totalBytes - blockSize * Number(stats.bfree ?? stats.bavail ?? 0));
    if (!totalBytes) return null;
    return { totalBytes, freeBytes, usedBytes };
  } catch {
    return null;
  }
}

/**
 * 汇总多个策略的磁盘容量：同一物理卷（相同设备号）只统计一次，
 * 否则多个策略指向同一磁盘时会重复累加容量。
 */
export function diskSummary(policies) {
  const volumes = new Map();
  for (const policy of policies) {
    const disk = policyDisk(policy);
    if (!disk) continue;
    let key = accessRoot(policy);
    try {
      const root = path.parse(accessRoot(policy)).root.toLowerCase();
      key = `${fs.statSync(accessRoot(policy)).dev}:${root}`;
    } catch {
      // 路径不可访问时退回策略路径作为分组键
    }
    if (!volumes.has(key)) volumes.set(key, disk);
  }
  const list = [...volumes.values()];
  return {
    totalBytes: list.reduce((sum, item) => sum + item.totalBytes, 0),
    usedBytes: list.reduce((sum, item) => sum + item.usedBytes, 0),
    freeBytes: list.reduce((sum, item) => sum + item.freeBytes, 0),
    volumes: list.length,
  };
}
