import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import { db } from '../db.js';
import { DATA_DIR } from '../config.js';
import { now } from '../utils/misc.js';

/** 分片大小固定 8MB：单个请求体量可控，失败只需重传该分片 */
export const CHUNK_SIZE = 8 * 1024 * 1024;
/** 服务端单文件硬上限，实际生效值还要与用户组单文件上限取较小者 */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024 * 1024;
/** 未完成的上传会话保留 24 小时，超时后清理分片释放磁盘 */
const SESSION_TTL_MS = 24 * 3600 * 1000;

const UPLOAD_DIR = path.join(DATA_DIR, 'tmp', 'uploads');

function sessionDir(id) {
  return path.join(UPLOAD_DIR, id);
}

export function chunkPath(id, index) {
  return path.join(sessionDir(id), `${index}.part`);
}

export async function getSession(id) {
  return await db.prepare('SELECT * FROM upload_sessions WHERE id = ?').get(String(id || ''));
}

/** 按“上传人 + 文件指纹 + 目标位置”查找未完成会话，命中即从已上传分片继续 */
export async function findSession(ownerId, fingerprint, parentId, nodeId) {
  if (!fingerprint) return null;
  return await db
    .prepare(
      `SELECT * FROM upload_sessions
       WHERE owner_id = ? AND fingerprint = ? AND parent_id IS ? AND node_id IS ?
       ORDER BY created_at DESC LIMIT 1`
    )
    .get(ownerId, fingerprint, parentId, nodeId);
}

export async function createSession({ ownerId, parentId, nodeId, name, size, fingerprint }) {
  const id = crypto.randomUUID();
  const total = Math.max(1, Math.ceil(size / CHUNK_SIZE));
  fs.mkdirSync(sessionDir(id), { recursive: true });
  const ts = now();
  await db.prepare(
    `INSERT INTO upload_sessions
       (id, owner_id, parent_id, node_id, name, size, chunk_size, total_chunks, fingerprint, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, ownerId, parentId, nodeId, name, size, CHUNK_SIZE, total, fingerprint, ts, ts);
  return await getSession(id);
}

/**
 * 流式写入分片：请求体边收边写磁盘，内存占用与分片大小无关（避免并发上传撑爆堆内存）。
 * 超过预期字节立即中断；写完后校验长度，再原子改名，避免中断留下半截分片被误认为已完成。
 */
export async function saveChunkStream(id, index, expected, source) {
  const dest = chunkPath(id, index);
  const tmp = `${dest}.tmp`;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  let received = 0;
  try {
    await pipeline(
      source,
      async function* (input) {
        for await (const chunk of input) {
          received += chunk.length;
          if (received > expected) {
            const err = new Error('分片大小超出预期，请重新上传该分片');
            err.status = 400;
            err.code = 'CHUNK_SIZE_MISMATCH';
            throw err;
          }
          yield chunk;
        }
      },
      fs.createWriteStream(tmp)
    );
  } catch (err) {
    fs.rmSync(tmp, { force: true });
    throw err;
  }
  if (received !== expected) {
    fs.rmSync(tmp, { force: true });
    const err = new Error(`分片大小不符（期望 ${expected} 字节，实际 ${received} 字节）`);
    err.status = 400;
    err.code = 'CHUNK_SIZE_MISMATCH';
    throw err;
  }
  fs.renameSync(tmp, dest);
  await db.prepare('UPDATE upload_sessions SET updated_at = ? WHERE id = ?').run(now(), id);
  return received;
}

export function listUploaded(id, total) {
  const done = [];
  for (let i = 0; i < total; i += 1) {
    if (fs.existsSync(chunkPath(id, i))) done.push(i);
  }
  return done;
}

/** 每个分片的预期字节数：只有最后一个分片可能不足 chunk_size */
export function expectedChunkSize(session, index) {
  if (index < session.total_chunks - 1) return session.chunk_size;
  return session.size - session.chunk_size * (session.total_chunks - 1);
}

export async function removeSession(id) {
  await db.prepare('DELETE FROM upload_sessions WHERE id = ?').run(id);
  fs.rmSync(sessionDir(id), { recursive: true, force: true });
}

/**
 * 按序合并分片并同时计算 SHA-256，只读一遍数据。
 * 返回的临时文件可直接交给 storeObject；失败时保留分片供断点续传。
 */
export async function assemble(session) {
  const dir = sessionDir(session.id);
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, 'assembled.bin');
  fs.rmSync(out, { force: true });
  const hash = crypto.createHash('sha256');
  for (let i = 0; i < session.total_chunks; i += 1) {
    const part = chunkPath(session.id, i);
    if (!fs.existsSync(part)) {
      const err = new Error(`分片 ${i + 1}/${session.total_chunks} 缺失，请重新上传`);
      err.status = 409;
      err.code = 'CHUNK_MISSING';
      throw err;
    }
    await pipeline(
      fs.createReadStream(part),
      async function* (source) {
        for await (const chunk of source) {
          hash.update(chunk);
          yield chunk;
        }
      },
      fs.createWriteStream(out, { flags: 'a' })
    );
  }
  const size = fs.statSync(out).size;
  if (size !== session.size) {
    fs.rmSync(out, { force: true });
    const err = new Error('分片合并后大小与原始文件不一致，请重新上传');
    err.status = 409;
    err.code = 'SIZE_MISMATCH';
    throw err;
  }
  return { tmpPath: out, hash: hash.digest('hex'), size };
}

/** 清理超时未完成的上传会话及其分片；只做一次索引查询，失败不影响上传主流程 */
export async function sweepExpiredSessions() {
  try {
    const cutoff = new Date(Date.now() - SESSION_TTL_MS).toISOString();
    const rows = await db.prepare('SELECT id FROM upload_sessions WHERE updated_at < ?').all(cutoff);
    for (const row of rows) await removeSession(row.id);
    // 会话记录已丢失（如手工删库）时，遗留的分片目录同样按修改时间清理
    if (!fs.existsSync(UPLOAD_DIR)) return;
    for (const name of fs.readdirSync(UPLOAD_DIR)) {
      const dir = path.join(UPLOAD_DIR, name);
      try {
        if (fs.statSync(dir).mtimeMs < Date.now() - SESSION_TTL_MS) {
          fs.rmSync(dir, { recursive: true, force: true });
        }
      } catch {
        /* 单目录清理失败不阻断整体流程 */
      }
    }
  } catch (err) {
    console.error('[upload-sweep]', err.message);
  }
}
