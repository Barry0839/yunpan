import { Router } from 'express';
import { db } from '../db.js';
import { shareStatus } from './shares.js';
import { ah } from '../utils/async.js';

const router = Router();

/**
 * 分享给我的：包含“指定成员”分享与“本部门为对象”的部门分享。
 * 仅返回审批通过、仍有效且内容未删除的分享，接收人可直接打开只读访问。
 */
router.get('/', ah(async (req, res) => {
  const me = req.user;
  const department = me.department || '';
  const rows = await db
    .prepare(
      `SELECT s.*, n.name AS node_name, n.type AS node_type, n.size AS node_size, n.mime AS node_mime,
              n.space AS node_space, n.encrypted AS node_encrypted,
              cu.display_name AS creator_name, cu.employee_no AS creator_employee_no,
              cu.department AS creator_department
       FROM share_links s
       JOIN nodes n ON n.id = s.node_id
       JOIN users cu ON cu.id = s.creator_id
       WHERE n.deleted_at IS NULL
         AND s.status = 'active'
         AND COALESCE(s.approval_status, 'approved') = 'approved'
         AND s.creator_id != ?
         AND (
           (s.target_type = 'user' AND s.target_user_id = ?)
           OR (s.target_type = 'department' AND ? <> '' AND s.target_department = ?)
         )
       ORDER BY s.id DESC`
    )
    .all(me.id, me.id, department, department);

  const items = [];
  for (const s of rows) {
    // 过期或下载次数用尽后不再展示给接收人，与公开页的状态判定保持一致
    if (shareStatus(s) !== 'active') continue;
    items.push({
      id: s.id,
      token: s.token,
      url: `/s/${s.token}`,
      nodeId: s.node_id,
      name: s.node_name,
      nodeType: s.node_type,
      size: s.node_size,
      mime: s.node_mime,
      // 个人空间内容为端到端加密：前端据此标注，并提示接收人需用分享者的完整链接（含密钥）打开
      space: s.node_space || 'normal',
      encrypted: !!s.node_encrypted,
      creatorName: s.creator_name,
      creatorEmployeeNo: s.creator_employee_no,
      creatorDepartment: s.creator_department || '',
      targetType: s.target_type,
      targetLabel:
        s.target_type === 'department' ? `${s.target_department}（整个部门）` : '指定成员',
      expireAt: s.expire_at,
      createdAt: s.created_at,
    });
  }
  res.json({ items });
}));

export default router;
