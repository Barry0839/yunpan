import { Router } from 'express';
import { db } from '../db.js';
import { clientIp, requireRole } from '../middleware/auth.js';
import { audit } from '../services/audit.js';
import { now, toInt } from '../utils/misc.js';
import { ah } from '../utils/async.js';

const router = Router();

// 分享审批仅部门管理员（R2）可见，且只能审批本部门成员发起的跨部门分享
router.use(requireRole('R2'));

function targetLabel(row) {
  if (row.target_type === 'user') {
    return `${row.target_user_name || '未知成员'}（${row.target_user_employee_no || '-'} · ${
      row.target_user_department || '未分配部门'
    }）`;
  }
  if (row.target_type === 'department') return `${row.target_department || '未知部门'}（整个部门）`;
  return '未指定';
}

const SELECT_SHARE = `SELECT s.*, n.name AS node_name, n.type AS node_type,
    cu.display_name AS creator_name, cu.employee_no AS creator_employee_no,
    cu.department AS creator_department,
    tu.display_name AS target_user_name, tu.employee_no AS target_user_employee_no,
    tu.department AS target_user_department
  FROM share_links s
  JOIN nodes n ON n.id = s.node_id
  JOIN users cu ON cu.id = s.creator_id
  LEFT JOIN users tu ON tu.id = s.target_user_id`;

function serialize(row) {
  return {
    id: row.id,
    token: row.token,
    name: row.node_name,
    nodeType: row.node_type,
    creatorName: row.creator_name,
    creatorEmployeeNo: row.creator_employee_no,
    creatorDepartment: row.creator_department,
    targetType: row.target_type,
    targetLabel: targetLabel(row),
    targetDepartment: row.target_department,
    approvalStatus: row.approval_status,
    rejectReason: row.reject_reason || null,
    approvedAt: row.approved_at,
    expireAt: row.expire_at,
    createdAt: row.created_at,
    status: row.status,
  };
}

router.get('/', ah(async (req, res) => {
  const status = String(req.query.status || 'pending');
  const where = ['cu.department = ?', "s.target_type IS NOT NULL"];
  const params = [req.user.department || ''];
  if (status === 'handled') {
    where.push("s.approval_status IN ('approved', 'rejected')", 's.approver_id IS NOT NULL');
  } else if (status === 'all') {
    where.push("s.approval_status IN ('pending', 'approved', 'rejected')");
  } else {
    where.push("s.approval_status = 'pending'");
  }
  const rows = await db
    .prepare(`${SELECT_SHARE} WHERE ${where.join(' AND ')} ORDER BY s.id DESC`)
    .all(...params);
  const pendingCount = (
    await db
      .prepare(
        `SELECT COUNT(*) AS c FROM share_links s JOIN users cu ON cu.id = s.creator_id
       WHERE cu.department = ? AND s.target_type IS NOT NULL AND s.approval_status = 'pending'`
      )
      .get(req.user.department || '')
  ).c;
  res.json({ items: rows.map(serialize), pendingCount });
}));

/** 审批前置校验：分享存在、属于本部门成员、仍处于待审批 */
async function loadPending(req, res) {
  const share = await db
    .prepare(
      `SELECT s.*, cu.department AS creator_department FROM share_links s
       JOIN users cu ON cu.id = s.creator_id WHERE s.id = ?`
    )
    .get(toInt(req.params.id));
  if (!share) {
    res.status(404).json({ code: 'NOT_FOUND', message: '分享不存在' });
    return null;
  }
  if (!req.user.department || share.creator_department !== req.user.department) {
    res.status(403).json({ code: 'FORBIDDEN', message: '仅可审批本部门成员发起的分享' });
    return null;
  }
  if (share.approval_status !== 'pending') {
    res.status(400).json({ code: 'NOT_PENDING', message: '该分享不在待审批状态' });
    return null;
  }
  return share;
}

router.post('/:id/approve', ah(async (req, res) => {
  const share = await loadPending(req, res);
  if (!share) return;
  await db.prepare(
    "UPDATE share_links SET approval_status = 'approved', approver_id = ?, approved_at = ?, reject_reason = NULL WHERE id = ?"
  ).run(req.user.id, now(), share.id);
  await audit(req.user, 'share.approve', 'share', share.id, { creatorDepartment: share.creator_department }, clientIp(req));
  res.json({ ok: true });
}));

router.post('/:id/reject', ah(async (req, res) => {
  const share = await loadPending(req, res);
  if (!share) return;
  const reason = String((req.body && req.body.reason) || '').slice(0, 200);
  await db.prepare(
    "UPDATE share_links SET approval_status = 'rejected', approver_id = ?, approved_at = ?, reject_reason = ? WHERE id = ?"
  ).run(req.user.id, now(), reason || null, share.id);
  await audit(
    req.user,
    'share.reject',
    'share',
    share.id,
    { creatorDepartment: share.creator_department, reason: reason || null },
    clientIp(req)
  );
  res.json({ ok: true });
}));

export default router;
