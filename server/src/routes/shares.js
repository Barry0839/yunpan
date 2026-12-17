import { Router } from 'express';
import { db } from '../db.js';
import { clientIp, requireRole } from '../middleware/auth.js';
import { audit } from '../services/audit.js';
import { hashPassword } from '../utils/password.js';
import { randomToken } from '../utils/password.js';
import { addDays, now, toInt } from '../utils/misc.js';
import { ah } from '../utils/async.js';

const router = Router();

// 分享基于个人文件能力，仅普通员工（R3）与部门管理员（R2）可创建/管理
router.use(requireRole('R2', 'R3'));

async function settingInt(key, fallback) {
  const row = await db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? Number(row.value) : fallback;
}

/**
 * 根据有效期/下载次数/审批状态/禁用状态计算分享的实时状态（不依赖定时任务）。
 * 跨部门分享在审批通过前为 pending、被驳回为 rejected，均不可访问。
 */
function shareStatus(share) {
  if (share.status !== 'active') return 'disabled';
  const approval = share.approval_status || 'approved';
  if (approval === 'pending') return 'pending';
  if (approval === 'rejected') return 'rejected';
  if (share.expire_at && new Date(share.expire_at).getTime() < Date.now()) return 'expired';
  if (share.max_downloads && share.download_count >= share.max_downloads) return 'exhausted';
  return 'active';
}

/** 分享对象的展示文案：指定成员展示姓名/工号/部门，部门分享展示部门名 */
function targetLabel(row) {
  if (row.target_type === 'user') {
    return `${row.target_user_name || '未知成员'}（${row.target_user_employee_no || '-'} · ${
      row.target_user_department || '未分配部门'
    }）`;
  }
  if (row.target_type === 'department') return `${row.target_department || '未知部门'}（整个部门）`;
  return '未指定';
}

router.get('/', ah(async (req, res) => {
  const rows = await db
    .prepare(
      `SELECT s.*, n.name AS node_name, n.type AS node_type, n.size AS node_size, n.mime AS node_mime,
              n.space AS node_space, n.encrypted AS node_encrypted,
              tu.display_name AS target_user_name, tu.employee_no AS target_user_employee_no,
              tu.department AS target_user_department
       FROM share_links s
       JOIN nodes n ON n.id = s.node_id
       LEFT JOIN users tu ON tu.id = s.target_user_id
       WHERE s.creator_id = ? ORDER BY s.id DESC`
    )
    .all(req.user.id);
  res.json({
    items: rows.map((s) => ({
      id: s.id,
      token: s.token,
      nodeId: s.node_id,
      name: s.node_name,
      nodeType: s.node_type,
      size: s.node_size,
      mime: s.node_mime,
      // 标记是否为个人空间内容：前端据此展示「个人空间」标签，并在复制链接时附加解密密钥
      space: s.node_space || 'normal',
      encrypted: !!s.node_encrypted,
      hasPassword: !!s.password_hash,
      password: s.password_plain || '',
      targetType: s.target_type || 'user',
      targetLabel: targetLabel(s),
      approvalStatus: s.approval_status || 'approved',
      rejectReason: s.reject_reason || null,
      expireAt: s.expire_at,
      maxDownloads: s.max_downloads,
      downloadCount: s.download_count,
      status: shareStatus(s),
      createdAt: s.created_at,
      url: `/s/${s.token}`,
    })),
    limits: {
      defaultExpireDays: await settingInt('share_default_expire_days', 7),
      maxExpireDays: await settingInt('share_max_expire_days', 30),
    },
  });
}));

// 可选分享对象：可接收分享的成员（部门管理员、普通员工、外部协作，不含系统管理员），以及全部部门
router.get('/targets', ah(async (req, res) => {
  const users = await db
    .prepare(
      `SELECT id, display_name, employee_no, department, company_id FROM users
       WHERE status = 'active' AND role IN ('R2', 'R3', 'R4') AND id != ?
       ORDER BY department, display_name`
    )
    .all(req.user.id);
  const departments = await db
    .prepare(
      `SELECT d.name, c.name AS company_name,
              (SELECT COUNT(*) FROM users u WHERE u.department = d.name AND u.status = 'active') AS member_count
       FROM departments d LEFT JOIN companies c ON c.id = d.company_id
       ORDER BY c.name, d.name`
    )
    .all();
  res.json({
    users: users.map((u) => ({
      id: u.id,
      displayName: u.display_name,
      employeeNo: u.employee_no,
      department: u.department,
      companyId: u.company_id,
    })),
    departments: departments.map((d) => ({
      name: d.name,
      companyName: d.company_name || '',
      memberCount: d.member_count,
    })),
  });
}));

router.post('/', ah(async (req, res) => {
  const { nodeId, expireDays, password, maxDownloads, targetType, targetUserId, targetDepartment } = req.body || {};
  const node = await db.prepare('SELECT * FROM nodes WHERE id = ?').get(toInt(nodeId));
  if (!node || node.owner_id !== req.user.id || node.deleted_at) {
    return res.status(404).json({ code: 'NOT_FOUND', message: '文件不存在或无权操作' });
  }
  if (!req.user.allow_external_share) {
    return res.status(403).json({ code: 'SHARE_DISABLED', message: '当前用户组未开启分享权限' });
  }
  // 分享前校验：归属、用户组是否允许分享、祖先目录是否被禁止分享
  let cursor = node;
  while (cursor) {
    if (cursor.shareable === 0) {
      return res.status(403).json({ code: 'SHARE_FORBIDDEN', message: '该目录已禁止分享' });
    }
    cursor = cursor.parent_id ? await db.prepare('SELECT * FROM nodes WHERE id = ?').get(cursor.parent_id) : null;
  }

  // 分享对象必填：成员或整个部门；对象所属部门与创建人不同即为跨部门分享
  if (targetType !== 'user' && targetType !== 'department') {
    return res.status(400).json({ code: 'TARGET_REQUIRED', message: '请选择分享对象' });
  }
  if (!req.user.department) {
    return res.status(400).json({ code: 'NO_DEPARTMENT', message: '当前账号未分配部门，无法创建分享' });
  }
  let targetUser = null;
  let targetDeptName = '';
  let target;
  if (targetType === 'user') {
    targetUser = await db
      .prepare("SELECT * FROM users WHERE id = ? AND status = 'active' AND role IN ('R2', 'R3', 'R4')")
      .get(toInt(targetUserId));
    if (!targetUser) {
      return res.status(400).json({ code: 'TARGET_INVALID', message: '分享对象不存在或不可接收分享' });
    }
    if (targetUser.id === req.user.id) {
      return res.status(400).json({ code: 'TARGET_SELF', message: '不能分享给自己' });
    }
    targetDeptName = targetUser.department || '';
    target = { type: 'user', label: `${targetUser.display_name}（${targetUser.employee_no}）` };
  } else {
    const dept = await db.prepare('SELECT * FROM departments WHERE name = ?').get(String(targetDepartment || '').trim());
    if (!dept) {
      return res.status(400).json({ code: 'TARGET_INVALID', message: '分享部门不存在' });
    }
    targetDeptName = dept.name;
    target = { type: 'department', label: `${dept.name}（整个部门）` };
  }

  // 跨部门分享需要创建人所在部门的部门管理员审批；部门管理员本人发起时视为已审批
  const crossDepartment = targetDeptName !== req.user.department;
  const needApproval = crossDepartment && req.user.role !== 'R2';
  const approvalStatus = needApproval ? 'pending' : 'approved';
  const approvedAt = needApproval ? null : now();

  // 个人空间文件仅支持「临时分享」：有效期最多 7 天，即使全局上限更长
  const maxDays = node.space === 'personal' ? Math.min(await settingInt('share_max_expire_days', 30), 7) : await settingInt('share_max_expire_days', 30);
  // 外链必须设置有效期：仅在 [1, 管理员上限] 之间的正整数才被接受，防止绕过系统策略
  const expireRaw = Number(expireDays);
  if (!Number.isInteger(expireRaw) || expireRaw < 1 || expireRaw > maxDays) {
    return res.status(400).json({ code: 'INVALID_EXPIRE', message: `有效期必填，且为 1-${maxDays} 天` });
  }
  const days = expireRaw;
  // 分享管控：外链必须设置提取码（明文用于回显，校验仍以 password_hash 为准）
  if (typeof password !== 'string' || password.length < 4) {
    return res.status(400).json({ code: 'PASSWORD_REQUIRED', message: '提取码必填，且至少 4 位' });
  }
  const token = randomToken(8);
  const result = await db
    .prepare(
      `INSERT INTO share_links (token, node_id, creator_id, password_hash, password_plain,
         target_type, target_user_id, target_department, approval_status, approved_at,
         expire_at, max_downloads, download_count, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'active', ?)`
    )
    .run(
      token,
      node.id,
      req.user.id,
      hashPassword(password),
      password,
      targetType,
      targetUser ? targetUser.id : null,
      targetType === 'department' ? targetDeptName : null,
      approvalStatus,
      approvedAt,
      addDays(days),
      maxDownloads ? toInt(maxDownloads) : null,
      now()
    );
  await audit(
    req.user,
    'share.create',
    'share',
    Number(result.lastInsertRowid),
    {
      // 个人空间文件在审计日志中隐去文件名，管理员仅能看到「发生过一次分享」
      ...(node.space === 'personal' ? {} : { name: node.name }),
      targetType,
      target: target.label,
      crossDepartment,
      approvalStatus,
      expireDays: days,
      password: !!password,
      maxDownloads: maxDownloads || null,
    },
    clientIp(req)
  );
  res.status(201).json({
    id: Number(result.lastInsertRowid),
    token,
    url: `/s/${token}`,
    expireAt: addDays(days),
    maxDownloads: maxDownloads || null,
    downloadCount: 0,
    hasPassword: !!password,
    name: node.name,
    status: approvalStatus === 'approved' ? 'active' : 'pending',
    approvalStatus,
    targetType,
    targetLabel: target.label,
  });
}));

router.delete('/:id', ah(async (req, res) => {
  // 取消分享只置为 disabled，保留记录便于审计与问题追溯
  const share = await db.prepare('SELECT * FROM share_links WHERE id = ? AND creator_id = ?').get(
    toInt(req.params.id),
    req.user.id
  );
  if (!share) return res.status(404).json({ code: 'NOT_FOUND', message: '分享不存在' });
  await db.prepare("UPDATE share_links SET status = 'disabled' WHERE id = ?").run(share.id);
  await audit(req.user, 'share.disable', 'share', share.id, {}, clientIp(req));
  res.json({ ok: true });
}));

export { shareStatus };
export default router;
