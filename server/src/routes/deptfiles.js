import fs from 'node:fs';
import { Router } from 'express';
import { db } from '../db.js';
import { clientIp, requireRole } from '../middleware/auth.js';
import { audit } from '../services/audit.js';
import { objectPath } from '../services/storage.js';
import { toInt } from '../utils/misc.js';

const router = Router();
// 仅 R1（全部）、R2（本部门 R3 员工）可查看下属用户文件；普通员工不能访问
router.use(requireRole('R1', 'R2'));

function getNode(id) {
  return db.prepare('SELECT * FROM nodes WHERE id = ?').get(id);
}

/** 授权判断：R1 可查看任意用户；R2 仅可查看本部门的普通员工（R3） */
function canViewUser(req, target) {
  if (!target) return false;
  if (req.user.role === 'R1') return true;
  if (req.user.role !== 'R2') return false;
  return target.role === 'R3' && !!target.department && target.department === req.user.department;
}

/** 加载并校验目标用户，失败直接回 404（不区分“不存在”与“无权”，避免探测） */
function loadTarget(req, res) {
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(toInt(req.params.userId));
  if (!canViewUser(req, target)) {
    res.status(404).json({ code: 'NOT_FOUND', message: '用户不存在或无权查看' });
    return null;
  }
  return target;
}

/** 目标目录必须属于目标用户；null 表示其根目录 */
function validTargetFolder(ownerId, parentId) {
  if (parentId === null) return true;
  const folder = getNode(parentId);
  return !!folder && folder.type === 'folder' && folder.owner_id === ownerId && !folder.deleted_at;
}

function serialize(node) {
  return {
    id: node.id,
    parentId: node.parent_id,
    name: node.name,
    type: node.type,
    size: node.size,
    mime: node.mime,
    createdAt: node.created_at,
    updatedAt: node.updated_at,
  };
}

// 可查看的用户列表：R1 全部在职账号，R2 仅本部门 R3
router.get('/members', (req, res) => {
  const rows =
    req.user.role === 'R1'
      ? db
          .prepare(
            `SELECT id, username, employee_no, display_name, department, role FROM users
             WHERE status = 'active' ORDER BY department, display_name`
          )
          .all()
      : db
          .prepare(
            `SELECT id, username, employee_no, display_name, department, role FROM users
             WHERE role = 'R3' AND department = ? ORDER BY display_name`
          )
          .all(req.user.department);
  res.json({
    items: rows.map((u) => ({
      id: u.id,
      username: u.username,
      employeeNo: u.employee_no,
      displayName: u.display_name,
      department: u.department,
      role: u.role,
    })),
  });
});

// 列出目标用户指定目录下的文件/文件夹
router.get('/users/:userId/items', (req, res) => {
  const target = loadTarget(req, res);
  if (!target) return;
  const parentParam = req.query.parentId;
  const parentId =
    parentParam === undefined || parentParam === 'null' || parentParam === '' ? null : toInt(parentParam);
  if (!validTargetFolder(target.id, parentId)) {
    return res.status(400).json({ code: 'INVALID_PARENT', message: '目录不存在或无权访问' });
  }
  const rows = db
    .prepare(
      `SELECT * FROM nodes WHERE owner_id = ? AND parent_id IS ? AND deleted_at IS NULL
       ORDER BY CASE type WHEN 'folder' THEN 0 ELSE 1 END, name COLLATE NOCASE`
    )
    .all(target.id, parentId);
  res.json({ parentId, items: rows.map(serialize) });
});

// 面包屑路径
router.get('/users/:userId/breadcrumb', (req, res) => {
  const target = loadTarget(req, res);
  if (!target) return;
  const parentParam = req.query.parentId;
  let currentId =
    parentParam === undefined || parentParam === 'null' || parentParam === '' ? null : toInt(parentParam);
  const trail = [];
  let guard = 0;
  while (currentId !== null && guard < 64) {
    const node = getNode(currentId);
    if (!node || node.owner_id !== target.id) break;
    trail.unshift({ id: node.id, name: node.name });
    currentId = node.parent_id;
    guard += 1;
  }
  res.json({ items: trail });
});

// 下载目标用户的文件（只读，不影响归属与配额）
router.get('/users/:userId/files/:nodeId/download', (req, res) => {
  const target = loadTarget(req, res);
  if (!target) return;
  const node = getNode(toInt(req.params.nodeId));
  if (!node || node.owner_id !== target.id || node.deleted_at || node.type !== 'file' || !node.hash) {
    return res.status(404).json({ code: 'NOT_FOUND', message: '文件不存在或无权访问' });
  }
  const object = db.prepare('SELECT * FROM objects WHERE hash = ?').get(node.hash);
  const full = object ? objectPath(object) : null;
  if (!full || !fs.existsSync(full)) {
    return res.status(404).json({ code: 'OBJECT_MISSING', message: '文件数据不存在' });
  }
  audit(req.user, 'file.dept_download', 'file', node.id, { name: node.name, ownerId: target.id }, clientIp(req));
  res.download(full, node.name);
});

export default router;