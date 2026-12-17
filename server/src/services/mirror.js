import fs from 'node:fs';
import path from 'node:path';
import { db } from '../db.js';
import { getPolicy, objectPath, defaultPolicy } from './storage.js';
import { ensureSmbConnection, accessRoot } from './smb.js';

const MIRROR_DIR = 'files';

/**
 * 将云盘名称转换为当前文件系统可用的路径片段：
 * 1. 替换 Windows 非法字符与控制字符；
 * 2. 去掉末尾的点和空格（Windows 会自动截断，导致路径错位）；
 * 3. 避开 CON/PRN/NUL 等系统保留设备名；
 * 4. 限制长度，避免超过文件系统单段上限。
 */
export function safeSegment(raw) {
  let name = String(raw ?? '')
    .replace(/[\\/:*?"<>|\x00-\x1f]/g, '_')
    .replace(/[. ]+$/g, '');
  if (!name || name === '.' || name === '..') name = '_';
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i.test(name)) name = `_${name}`;
  return name.slice(0, 120);
}

/**
 * 向上收集父目录名称（不含当前节点），用于拼接物理路径。
 * guard 防止历史脏数据形成环时无限循环。
 */
async function ancestorsOf(node) {
  const chain = [];
  let current = node.parent_id
    ? await db.prepare('SELECT id, parent_id, name FROM nodes WHERE id = ?').get(node.parent_id)
    : null;
  let guard = 0;
  while (current && guard < 64) {
    chain.unshift(current.name);
    current = current.parent_id
      ? await db.prepare('SELECT id, parent_id, name FROM nodes WHERE id = ?').get(current.parent_id)
      : null;
    guard += 1;
  }
  return chain;
}

/**
 * 节点在存储介质中的路径片段：[用户工号, 目录..., 文件名]。
 * 用户个人文件夹统一以工号命名（不再用中文拼音用户名），避免重名并便于核对。
 * 工号缺失时回退到 u{id}，保证路径可用。
 */
export async function segmentsForNode(node) {
  const owner = await db.prepare('SELECT employee_no FROM users WHERE id = ?').get(node.owner_id);
  const name = safeSegment(owner && owner.employee_no ? owner.employee_no : `u${node.owner_id}`);
  return [name, ...(await ancestorsOf(node)).map(safeSegment), safeSegment(node.name)];
}

/** 文件在存储介质中的完整路径（不保证已存在） */
export async function mirrorPathFor(node) {
  if (!node || node.type !== 'file') return null;
  const policy = await getPolicy(node.policy_id);
  if (!policy) return null;
  return path.join(accessRoot(policy), MIRROR_DIR, ...(await segmentsForNode(node)));
}

async function blobPath(node) {
  if (!node.hash) return null;
  const object = await db.prepare('SELECT * FROM objects WHERE hash = ?').get(node.hash);
  if (!object) return null;
  const full = await objectPath(object);
  return full && fs.existsSync(full) ? full : null;
}

/** 删除单个镜像文件；Windows 下中文路径使用 rmSync 会静默失败，必须用 unlinkSync */
function removeFile(target) {
  try {
    fs.unlinkSync(target);
  } catch (err) {
    if (err.code !== 'ENOENT') console.error('[mirror] unlink', target, err.code);
  }
}

/**
 * 在镜像路径创建指向内容对象的硬链接：
 * - 硬链接不额外占用空间，实现“相同内容只存一份”；
 * - 跨卷或文件系统不支持硬链接时，退化为复制，保证路径仍然可用。
 */
function writeLink(blob, target) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  removeFile(target);
  try {
    fs.linkSync(blob, target);
  } catch {
    fs.copyFileSync(blob, target);
  }
}

/**
 * 递归删除“已经不在云盘结构中”的空目录树（含传入的目录本身）。
 * 只递归处理子目录，遇到仍有文件的目录会保留，绝不向上删除父目录。
 */
function removeEmptyTree(dir) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.isDirectory()) removeEmptyTree(path.join(dir, entry.name));
  }
  try {
    fs.rmdirSync(dir);
  } catch {
    /* 目录非空或被占用时保留 */
  }
}

/** 为单个文件建立与云盘路径一致的物理链接（硬链接，失败时复制） */
export async function ensureNodeLink(node) {
  if (!node || node.type !== 'file' || node.deleted_at) return null;
  const policy = await getPolicy(node.policy_id);
  if (policy) ensureSmbConnection(policy);
  const blob = await blobPath(node);
  if (!policy || !blob) return null;
  const target = path.join(accessRoot(policy), MIRROR_DIR, ...(await segmentsForNode(node)));
  writeLink(blob, target);
  return target;
}

/** 删除单个文件在存储介质中的镜像；只删文件，保留仍然存在的云盘文件夹 */
export async function removeNodeLink(node) {
  if (!node || node.type !== 'file') return;
  const policy = await getPolicy(node.policy_id);
  if (!policy) return;
  ensureSmbConnection(policy);
  const segments = await segmentsForNode(node);
  const target = path.join(accessRoot(policy), MIRROR_DIR, ...segments);
  removeFile(target);
}

/** 递归查询某节点及其全部后代（含已软删除节点），用于移动/还原/彻底删除时批量同步镜像 */
async function subtreeNodes(rootId) {
  return await db
    .prepare(
      `WITH RECURSIVE sub(id) AS (
         SELECT id FROM nodes WHERE id = ?
         UNION ALL
         SELECT n.id FROM nodes n JOIN sub ON n.parent_id = sub.id
       ) SELECT n.* FROM nodes n WHERE n.id IN (SELECT id FROM sub)`
    )
    .all(rootId);
}

/** 还原/恢复后，为整棵子树重建镜像文件 */
export async function ensureSubtreeLinks(rootId) {
  for (const node of await subtreeNodes(rootId)) {
    if (node.type === 'file' && !node.deleted_at) {
      try {
        await ensureNodeLink(node);
      } catch (err) {
        console.error('[mirror] ensure', node.id, err.message);
      }
    }
  }
}

/** 软删除后，移除整棵子树在存储介质中的镜像；文件夹节点本身被删除时才清理其目录树 */
export async function removeSubtreeLinks(rootId) {
  const nodes = await subtreeNodes(rootId);
  for (const node of nodes) {
    if (node.type === 'file') await removeNodeLink(node);
  }
  const root = nodes.find((n) => n.id === rootId);
  if (!root || root.type !== 'folder') return;
  // 文件夹已整体删除：清理它在各存储策略下的空目录树（含该文件夹本身），不触碰父目录
  const policies = new Set(nodes.filter((n) => n.type === 'file' && n.policy_id).map((n) => n.policy_id));
  if (!policies.size) {
    const policy = await defaultPolicy();
    if (policy) policies.add(policy.id);
  }
  for (const id of policies) {
    const policy = await getPolicy(id);
    if (!policy) continue;
    try {
      ensureSmbConnection(policy);
      removeEmptyTree(path.join(accessRoot(policy), MIRROR_DIR, ...(await segmentsForNode(root))));
    } catch (err) {
      console.error('[mirror] remove dir', policy.id, err.message);
    }
  }
}

/**
 * 重命名/移动后同步镜像路径。
 * 目录移动时其子节点数据库中的 parent_id 不变，因此需要以“旧路径前缀 + 新名称”
 * 推算出每个后代在移动前的物理路径，先删除旧文件再按新路径重建。
 * @param {number} movedId 被移动的节点
 * @param {string[]} oldSegments 移动前的路径片段（含用户名与旧名称）
 */
export async function syncMovedNode(movedId, oldSegments) {
  const moved = await db.prepare('SELECT * FROM nodes WHERE id = ?').get(movedId);
  if (!moved) return;
  const newPrefix = await segmentsForNode(moved);
  const nodes = await subtreeNodes(movedId);
  for (const node of nodes) {
    if (node.type !== 'file' || node.deleted_at) continue;
    try {
      const policy = await getPolicy(node.policy_id);
      if (policy) ensureSmbConnection(policy);
      const blob = await blobPath(node);
      if (!policy || !blob) continue;
      const segments = await segmentsForNode(node);
      const suffix = segments.slice(newPrefix.length);
      const oldPath = path.join(accessRoot(policy), MIRROR_DIR, ...oldSegments, ...suffix);
      const newPath = path.join(accessRoot(policy), MIRROR_DIR, ...segments);
      // 只删除旧路径中的文件，不清理其所在文件夹（文件夹可能仍存在于云盘）
      if (oldPath !== newPath) removeFile(oldPath);
      writeLink(blob, newPath);
    } catch (err) {
      console.error('[mirror] sync', node.id, err.message);
    }
  }

  // 文件夹整体移动/重命名后，原位置的文件夹已不存在于云盘，才清理其空目录树
  if (moved.type === 'folder') {
    const policies = new Set(nodes.filter((n) => n.type === 'file' && n.policy_id).map((n) => n.policy_id));
    if (!policies.size) {
      const policy = await defaultPolicy();
      if (policy) policies.add(policy.id);
    }
    for (const id of policies) {
      const policy = await getPolicy(id);
      if (!policy) continue;
      try {
        ensureSmbConnection(policy);
        removeEmptyTree(path.join(accessRoot(policy), MIRROR_DIR, ...oldSegments));
      } catch (err) {
        console.error('[mirror] remove old dir', policy.id, err.message);
      }
    }
  }
}

/**
 * 幂等迁移：把存储介质中按“旧用户名（拼音）”命名的用户个人文件夹，
 * 重命名为对应工号，保证物理目录命名与工号一致。
 * 只在旧目录存在且目标工号目录不存在时重命名；其余残留文件交由 reconcileMirror 清理。
 */
export async function migrateUserFolderNames() {
  const users = await db
    .prepare("SELECT username, employee_no FROM users WHERE employee_no IS NOT NULL AND employee_no != ''")
    .all();
  let renamed = 0;
  for (const policy of await db.prepare('SELECT * FROM storage_policies').all()) {
    try {
      ensureSmbConnection(policy);
    } catch {
      continue;
    }
    for (const u of users) {
      const from = path.join(accessRoot(policy), MIRROR_DIR, safeSegment(u.username));
      const to = path.join(accessRoot(policy), MIRROR_DIR, safeSegment(u.employee_no));
      if (from === to) continue;
      if (fs.existsSync(from) && !fs.existsSync(to)) {
        try {
          fs.renameSync(from, to);
          renamed += 1;
        } catch (err) {
          console.error('[mirror] migrate user folder', u.username, err.message);
        }
      }
    }
  }
  return renamed;
}

/** 首次升级时为存量文件补建镜像路径 */
export async function backfillMirror() {
  const done = await db.prepare("SELECT value FROM settings WHERE key = 'mirror_backfill_done'").get();
  if (done && done.value === '1') return { skipped: true, linked: 0, failed: 0 };
  const files = await db.prepare("SELECT * FROM nodes WHERE type = 'file' AND deleted_at IS NULL").all();
  let linked = 0;
  let failed = 0;
  for (const node of files) {
    try {
      if (await ensureNodeLink(node)) linked += 1;
    } catch (err) {
      failed += 1;
      console.error('[mirror] backfill', node.id, err.message);
    }
  }
  await db.prepare(
    "INSERT INTO settings (key, value) VALUES ('mirror_backfill_done', '1') ON CONFLICT(key) DO UPDATE SET value = '1'"
  ).run();
  return { skipped: false, linked, failed };
}

/**
 * 启动校准：按数据库中的云盘结构重建/校正镜像，并删除镜像目录中不再被引用的残留文件。
 * 用于修复历史版本遗留的旧路径文件，保证“云盘结构 = 存储介质结构”。
 */
export async function reconcileMirror() {
  const expected = new Set();
  const files = await db.prepare("SELECT * FROM nodes WHERE type = 'file' AND deleted_at IS NULL").all();
  for (const node of files) {
    const target = await mirrorPathFor(node);
    if (!target) continue;
    expected.add(path.resolve(target));
    try {
      await ensureNodeLink(node);
    } catch (err) {
      console.error('[mirror] reconcile', node.id, err.message);
    }
  }

  let removed = 0;
  const walk = (dir) => {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (!expected.has(path.resolve(full))) {
        removeFile(full);
        removed += 1;
      }
    }
    // 注意：这里不删除空目录。空目录可能对应云盘中仍然存在的空文件夹，
    // 删除文件夹物理目录只发生在“文件夹被移动/删除”时。
  };

  for (const policy of await db.prepare('SELECT * FROM storage_policies').all()) {
    try {
      ensureSmbConnection(policy);
    } catch (err) {
      // SMB 暂时不可达时跳过该校准，避免启动失败；恢复连接后下次启动会再次校准
      console.error('[mirror] reconcile skip', policy.id, err.message);
      continue;
    }
    const base = path.join(accessRoot(policy), MIRROR_DIR);
    if (fs.existsSync(base)) walk(base);
  }
  return removed;
}
