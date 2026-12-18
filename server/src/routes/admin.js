import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { db, createPersonalSpace } from '../db.js';
import { STORAGE_DIR, GB, ROOT, DB_CONFIG } from '../config.js';
import { clientIp, requireRole } from '../middleware/auth.js';
import { audit, queryAudit, auditAll } from '../services/audit.js';
import { policyDisk, diskSummary } from '../services/storage.js';
import {
  buildUncPath,
  encryptSecret,
  normalizeSmbHost,
  normalizeSmbShare,
  normalizeSmbSubPath,
  resetSmbConnection,
  testSmbConnection,
  warmSmbConnection,
} from '../services/smb.js';
import { hashPassword } from '../utils/password.js';
import { escapeCsv, now, safeName, toInt } from '../utils/misc.js';
import { nextEmployeeNo, peekEmployeeNo } from '../services/hr.js';
import { ah } from '../utils/async.js';

const router = Router();
// 管理端入口统一拦截：员工角色即便直接调用 API 也无法访问（AC-01）
router.use(requireRole('R1', 'R2'));

async function settingInt(key, fallback) {
  const row = await db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? Number(row.value) : fallback;
}

function serializeUser(u) {
  return {
    id: u.id,
    username: u.username,
    employeeNo: u.employee_no,
    displayName: u.display_name,
    role: u.role,
    companyId: u.company_id,
    companyName: u.company_name,
    department: u.department,
    status: u.status,
    groupId: u.group_id,
    groupName: u.group_name,
    mustChangePassword: !!u.must_change_password,
    createdAt: u.created_at,
    lastLoginAt: u.last_login_at,
    usedBytes: u.used_bytes || 0,
    quotaBytes: u.quota_bytes || 0,
    // 个人空间：配额为 0 表示未分配；个人空间容量独立于用户组配额
    personalQuotaBytes: u.personal_quota_bytes || 0,
    personalUsedBytes: u.personal_used_bytes || 0,
  };
}

/** R2 部门管理员只能看到本部门数据；R1 返回 null 表示全局 */
function scopedDepartment(req) {
  return req.user.role === 'R2' ? req.user.department : null;
}

/**
 * 审计可见范围：
 * - R1：undefined（不限制）
 * - R2：本部门成员 id 列表；空列表表示本部门无成员，应返回空结果
 */
async function scopedActorIds(req) {
  if (req.user.role !== 'R2') return undefined;
  const rows = await db
    .prepare('SELECT id FROM users WHERE department = ?')
    .all(req.user.department);
  return rows.map((r) => r.id);
}

/** 操作权限：R1 全部；R2 仅能管理本部门的普通员工/外部协作者，不能操作管理员或其他部门 */
function canTouch(req, target) {
  if (req.user.role === 'R1') return true;
  if (req.user.role !== 'R2') return false;
  if (!['R3', 'R4'].includes(target.role)) return false;
  return target.department === req.user.department;
}

/* ---------------- 概览 ---------------- */
router.get('/stats', ah(async (req, res) => {
  // 概览接口按当前管理员的数据范围聚合：R2 只看本部门，R1 看全局。
  // 必须按角色判断是否限部门，不能用部门名的真值判断，否则未分配部门的 R2 会退化成全局统计。
  const isR2 = req.user.role === 'R2';
  const dept = isR2 ? req.user.department || '' : null;
  const userWhere = isR2 ? "WHERE COALESCE(department, '') = ?" : '';
  const userParams = isR2 ? [dept] : [];
  const users = await db
    .prepare(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END), 0) AS active,
              COALESCE(SUM(CASE WHEN status = 'frozen' THEN 1 ELSE 0 END), 0) AS frozen
       FROM users ${userWhere}`
    )
    .get(...userParams);
  const nodeJoin = isR2 ? "JOIN users u ON u.id = n.owner_id AND COALESCE(u.department, '') = ?" : '';
  // 同时统计文件、文件夹与逻辑大小：文件数只算 file，文件夹单列，避免数量口径混淆
  const nodes = await db
    .prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN n.type = 'file' THEN 1 ELSE 0 END), 0) AS files,
         COALESCE(SUM(CASE WHEN n.type = 'file' THEN n.size ELSE 0 END), 0) AS bytes,
         COALESCE(SUM(CASE WHEN n.type = 'folder' THEN 1 ELSE 0 END), 0) AS folders
       FROM nodes n ${nodeJoin}
       WHERE n.deleted_at IS NULL AND COALESCE(n.space, 'normal') = 'normal'`
    )
    .get(...(isR2 ? [dept] : []));
  nodes.totalItems = nodes.files + nodes.folders;
  const policyRows =
    req.user.role === 'R1'
      ? await db
          .prepare(
            `SELECT p.*, COALESCE(SUM(o.size), 0) AS used_bytes, COUNT(o.hash) AS objects
             FROM storage_policies p LEFT JOIN objects o ON o.policy_id = p.id
             GROUP BY p.id ORDER BY p.is_default DESC, p.id`
          )
          .all()
      : [];
  const policies = policyRows.map((p) => {
    // SMB 共享异步预热，避免容量轮询阻塞主线程；未连接时先回退配置容量
    if (p.driver === 'smb') warmSmbConnection(p);
    const disk = policyDisk(p);
    return {
      id: p.id,
      name: p.name,
      driver: p.driver,
      rootPath: p.root_path,
      smbHost: p.smb_host || '',
      smbShare: p.smb_share || '',
      smbSubPath: p.smb_subpath || '',
      smbUsername: p.smb_username || '',
      hasCredentials: !!p.smb_password_enc,
      capacityBytes: p.capacity_bytes,
      usedBytes: p.used_bytes,
      objects: p.objects,
      isDefault: !!p.is_default,
      status: p.status,
      diskTotalBytes: disk ? disk.totalBytes : null,
      diskUsedBytes: disk ? disk.usedBytes : null,
      diskFreeBytes: disk ? disk.freeBytes : null,
    };
  });
  const actorIds = await scopedActorIds(req);
  const recentWhere =
    actorIds && actorIds.length
      ? `WHERE audit_logs.actor_id IN (${actorIds.map(() => '?').join(',')})`
      : actorIds
        ? 'WHERE 1 = 0'
        : '';
  // 最近操作同样联表带出操作人工号，供概览页展示
  const recent = (
    await db
      .prepare(
        `SELECT audit_logs.*, u.employee_no AS actor_employee_no
       FROM audit_logs LEFT JOIN users u ON u.id = audit_logs.actor_id
       ${recentWhere} ORDER BY audit_logs.id DESC LIMIT 8`
      )
      .all(...(actorIds && actorIds.length ? actorIds : []))
  ).map(mapAudit);
  // 外链总数保留全部历史记录；另按公开访问的同一规则计算当前有效数，
  // 已取消、已过期、下载次数耗尽或源文件已删除的外链均计入“不可用”。
  // 使用 LEFT JOIN，源节点即使被物理清理也不会让历史外链记录从总数中消失。
  const shareNow = now();
  const shareStats = await db
    .prepare(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(CASE WHEN s.status = 'active' AND n.id IS NOT NULL
                AND n.deleted_at IS NULL
                AND COALESCE(s.approval_status, 'approved') = 'approved'
                AND (s.expire_at IS NULL OR s.expire_at > ?)
                AND (s.max_downloads IS NULL OR s.download_count < s.max_downloads)
                THEN 1 ELSE 0 END), 0) AS active
       FROM share_links s
       LEFT JOIN nodes n ON n.id = s.node_id
       ${isR2 ? "JOIN users u ON u.id = s.creator_id WHERE COALESCE(u.department, '') = ?" : ''}`
    )
    .get(...(isR2 ? [shareNow, dept] : [shareNow]));
  shareStats.inactive = shareStats.total - shareStats.active;

  // 部门存储配额汇总：仅 R2 需要，统计本部门成员的配额总和与已用空间
  let deptStorage = null;
  if (isR2) {
    const members = await db
      .prepare(
        `SELECT u.id, u.employee_no, u.display_name, u.status, u.role,
                g.name AS group_name, g.quota_bytes,
                (SELECT COALESCE(SUM(size), 0) FROM nodes n
                  WHERE n.owner_id = u.id AND n.type = 'file' AND n.deleted_at IS NULL
                    AND COALESCE(n.space, 'normal') = 'normal') AS used_bytes
         FROM users u JOIN groups g ON g.id = u.group_id
         WHERE COALESCE(u.department, '') = ?
         ORDER BY u.employee_no, u.id`
      )
      .all(dept);
    const quotaBytes = members.reduce((s, m) => s + (m.quota_bytes || 0), 0);
    const usedBytes = members.reduce((s, m) => s + (m.used_bytes || 0), 0);
    deptStorage = {
      quotaBytes,
      usedBytes,
      freeBytes: Math.max(0, quotaBytes - usedBytes),
      ratio: quotaBytes > 0 ? usedBytes / quotaBytes : 0,
      members: members.map((m) => ({
        id: m.id,
        employeeNo: m.employee_no,
        displayName: m.display_name,
        role: m.role,
        status: m.status,
        groupName: m.group_name,
        usedBytes: m.used_bytes || 0,
        quotaBytes: m.quota_bytes || 0,
        ratio: m.quota_bytes > 0 ? (m.used_bytes || 0) / m.quota_bytes : 0,
      })),
    };
  }

  res.json({
    scope: isR2 ? dept || '未分配部门' : '全局',
    users,
    files: nodes,
    policies,
    storage: req.user.role === 'R1' ? diskSummary(policyRows) : null,
    deptStorage,
    recent,
    shares: shareStats.total,
    shareStats,
    settings: {
      recycleRetentionDays: await settingInt('recycle_retention_days', 30),
      shareDefaultExpireDays: await settingInt('share_default_expire_days', 7),
      shareMaxExpireDays: await settingInt('share_max_expire_days', 30),
    },
  });
}));

/* ---------------- 用户 ---------------- */
router.get('/users', ah(async (req, res) => {
  const where = [];
  const params = [];
  const dept = scopedDepartment(req);
  if (dept) {
    where.push('u.department = ?');
    params.push(dept);
  }
  if (req.query.keyword) {
    // 支持按姓名、用户名或工号搜索（工号现已作为对外展示账号）
    where.push('(u.username LIKE ? OR u.display_name LIKE ? OR u.employee_no LIKE ?)');
    const kw = `%${req.query.keyword}%`;
    params.push(kw, kw, kw);
  }
  if (req.query.department) {
    where.push('u.department = ?');
    params.push(req.query.department);
  }
  if (req.query.role) {
    where.push('u.role = ?');
    params.push(req.query.role);
  }
  if (req.query.status) {
    where.push('u.status = ?');
    params.push(req.query.status);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const rows = await db
    .prepare(
      `SELECT u.*, g.name AS group_name, g.quota_bytes, c.name AS company_name,
              (SELECT COALESCE(SUM(size), 0) FROM nodes n WHERE n.owner_id = u.id AND n.type = 'file' AND n.deleted_at IS NULL AND COALESCE(n.space, 'normal') = 'normal') AS used_bytes,
              (SELECT COALESCE(SUM(size), 0) FROM nodes n WHERE n.owner_id = u.id AND n.type = 'file' AND n.deleted_at IS NULL AND n.space = 'personal') AS personal_used_bytes
       FROM users u
       JOIN groups g ON g.id = u.group_id
       LEFT JOIN companies c ON c.id = u.company_id
       ${clause} ORDER BY u.employee_no, u.id`
    )
    .all(...params);
  // 部门仅从 departments 表选择，避免手工录入产生脏数据；带出所属公司供前端做公司-部门联动
  const departments = (
    await db.prepare('SELECT name, company_id FROM departments ORDER BY name').all()
  ).map((r) => ({ name: r.name, companyId: r.company_id }));
  // 公司列表供新建/编辑用户时下拉选择（仅可选择，不允许手工录入）
  const companies = await db
    .prepare(
      `SELECT c.id, c.name, (SELECT COUNT(*) FROM users u WHERE u.company_id = c.id) AS members
       FROM companies c ORDER BY c.id`
    )
    .all();
  res.json({ items: rows.map(serializeUser), departments, companies });
}));

router.post('/users', ah(async (req, res) => {
  // 登录账号（用户名）即工号：不再单独要求输入用户名，创建时以工号作为 username
  const { displayName, password, role = 'R3', groupId, department, companyId } = req.body || {};
  // 公司仅允许从已有主体中选择：R1 必须选择，R2 锁定为本人所属公司
  let finalCompanyId = toInt(companyId);
  if (req.user.role === 'R2') {
    finalCompanyId = req.user.company_id;
  } else if (!finalCompanyId || !(await db.prepare('SELECT id FROM companies WHERE id = ?').get(finalCompanyId))) {
    return res.status(400).json({ code: 'INVALID_COMPANY', message: '请选择公司' });
  }
  const requestedGroup = await db.prepare('SELECT * FROM groups WHERE id = ?').get(toInt(groupId));
  // R2 只能在本人所属用户组内创建账号，避免越权选择高配额/高权限组
  const group =
    req.user.role === 'R2'
      ? await db.prepare('SELECT * FROM groups WHERE id = ?').get(req.user.group_id)
      : requestedGroup;
  if (!group) return res.status(400).json({ code: 'INVALID_GROUP', message: '请选择用户组' });
  // R2 可在本部门内为员工选择角色，但只能分配普通员工/外部协作者，不能创建管理员
  let finalRole = role;
  let finalDept = department || null;
  if (req.user.role === 'R2') {
    if (!['R3', 'R4'].includes(finalRole)) {
      return res.status(400).json({ code: 'INVALID_ROLE', message: '部门管理员仅可分配普通员工或外部协作者角色' });
    }
    finalDept = req.user.department;
  }
  if (!['R1', 'R2', 'R3', 'R4'].includes(finalRole)) {
    return res.status(400).json({ code: 'INVALID_ROLE', message: '角色不合法' });
  }
  // 部门仅支持从 departments 表选择，且必须隶属于所选公司，防止跨公司挂部门
  if (finalDept) {
    const dept = await db
      .prepare('SELECT id FROM departments WHERE name = ? AND (company_id IS NULL OR company_id = ?)')
      .get(finalDept, finalCompanyId);
    if (!dept) {
      return res.status(400).json({ code: 'INVALID_DEPARTMENT', message: '请选择该公司下的有效部门' });
    }
  }
  // 个人空间由管理员在新建用户时分配：默认值取「系统设置」中的 personal_default_quota_gb（默认 5GB），0 表示不分配
  const personalQuotaRaw = req.body?.personalQuotaGb;
  const personalQuotaGb =
    personalQuotaRaw === undefined || personalQuotaRaw === null || personalQuotaRaw === ''
      ? await settingInt('personal_default_quota_gb', 5)
      : Number(personalQuotaRaw);
  if (!Number.isFinite(personalQuotaGb) || personalQuotaGb < 0 || personalQuotaGb > 1024) {
    return res.status(400).json({ code: 'INVALID_PERSONAL_QUOTA', message: '个人空间容量需为 0-1024 GB' });
  }
  // 工号在插入前原子生成：5 位全局递增，创建后不可修改，同时作为登录用户名
  const employeeNo = await nextEmployeeNo();
  const username = employeeNo;
  const result = await db
    .prepare(
      `INSERT INTO users (username, password_hash, display_name, role, group_id, company_id, department, employee_no, status, must_change_password, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', 1, ?)`
    )
    .run(
      username,
      hashPassword(password && String(password).length >= 8 ? password : 'User@123'),
      String(displayName || '').trim() || username,
      finalRole,
      group.id,
      finalCompanyId,
      finalDept,
      employeeNo,
      now()
    );
  const newUserId = Number(result.lastInsertRowid);
  // 分配个人空间：更新配额并创建仅本人可见的「个人空间」根目录；系统管理员（R1）无「我的文件」入口，不分配
  const personalBytes = finalRole === 'R1' ? 0 : Math.round(personalQuotaGb * GB);
  if (personalBytes > 0) await createPersonalSpace(newUserId, personalBytes);
  const created = await db
    .prepare(
      `SELECT u.*, g.name AS group_name, g.quota_bytes, c.name AS company_name, 0 AS used_bytes, 0 AS personal_used_bytes
       FROM users u
       JOIN groups g ON g.id = u.group_id
       LEFT JOIN companies c ON c.id = u.company_id
       WHERE u.id = ?`
    )
    .get(newUserId);
  await audit(
    req.user,
    'user.create',
    'user',
    created.id,
    {
      username,
      employeeNo,
      department: finalDept,
      role: finalRole,
      companyId: finalCompanyId,
      personalQuotaGb,
    },
    clientIp(req)
  );
  res.status(201).json(serializeUser(created));
}));

router.patch('/users/:id', ah(async (req, res) => {
  const target = await db.prepare('SELECT * FROM users WHERE id = ?').get(toInt(req.params.id));
  if (!target) return res.status(404).json({ code: 'NOT_FOUND', message: '用户不存在' });
  if (!canTouch(req, target)) {
    return res.status(403).json({ code: 'FORBIDDEN', message: '无权操作该用户' });
  }
  const { status, displayName, groupId, role, department, companyId } = req.body || {};
  const updates = [];
  const params = [];
  if (status && ['active', 'frozen'].includes(status)) {
    // 不允许冻结自己，避免管理员把自己锁在系统外
    if (target.id === req.user.id && status === 'frozen') {
      return res.status(400).json({ code: 'SELF_FREEZE', message: '不能冻结自己的账号' });
    }
    updates.push('status = ?');
    params.push(status);
    // 冻结时递增令牌版本，解冻后旧令牌也不可复用
    if (status === 'frozen') updates.push('token_version = token_version + 1');
    await audit(req.user, status === 'frozen' ? 'user.freeze' : 'user.unfreeze', 'user', target.id, {
      username: target.username,
    }, clientIp(req));
  }
  if (displayName !== undefined) {
    updates.push('display_name = ?');
    params.push(String(displayName).trim() || target.username);
  }
  // 仅 R1 可调整用户组/角色/部门；R2 只能改本部门 R3 的状态与显示名
  if (groupId !== undefined && req.user.role === 'R1') {
    const group = await db.prepare('SELECT id FROM groups WHERE id = ?').get(toInt(groupId));
    if (!group) return res.status(400).json({ code: 'INVALID_GROUP', message: '用户组不存在' });
    updates.push('group_id = ?');
    params.push(group.id);
  }
  // 角色调整：R1 可设全部角色；R2 可在本部门内把员工调整为普通员工/外部协作者
  if (role !== undefined && (req.user.role === 'R1' || req.user.role === 'R2')) {
    const allowedRoles = req.user.role === 'R1' ? ['R1', 'R2', 'R3', 'R4'] : ['R3', 'R4'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        code: 'INVALID_ROLE',
        message: req.user.role === 'R1' ? '角色不合法' : '部门管理员仅可分配普通员工或外部协作者角色',
      });
    }
    if (target.id === req.user.id && role !== 'R1') {
      return res.status(400).json({ code: 'SELF_DEMOTE', message: '不能降低自己的角色' });
    }
    // 角色变化后旧令牌中的 role 会立即失效（鉴权每次回查数据库）
    updates.push('role = ?');
    params.push(role);
  }
  // 目标公司：本次提交若带公司则以新公司校验部门归属，否则按用户当前公司
  const nextCompanyId =
    companyId !== undefined && req.user.role === 'R1' ? toInt(companyId) : target.company_id;
  if (department !== undefined && req.user.role === 'R1') {
    const dept = String(department).trim();
    // 清空部门允许置空；非空值必须是该公司下的有效部门
    if (
      dept &&
      !(await db
        .prepare('SELECT id FROM departments WHERE name = ? AND (company_id IS NULL OR company_id = ?)')
        .get(dept, nextCompanyId))
    ) {
      return res.status(400).json({ code: 'INVALID_DEPARTMENT', message: '请选择该公司下的有效部门' });
    }
    updates.push('department = ?');
    params.push(dept || null);
  } else if (companyId !== undefined && req.user.role === 'R1' && target.department) {
    // 仅调整公司时，若原部门不属于新公司则清空，避免出现跨公司的部门归属
    const dept = await db
      .prepare('SELECT id FROM departments WHERE name = ? AND (company_id IS NULL OR company_id = ?)')
      .get(target.department, nextCompanyId);
    if (!dept) updates.push('department = NULL');
  }
  // 公司仅 R1 可改，且必须从已有主体选择；工号（employee_no）不在此处处理，保证不可修改
  if (companyId !== undefined && req.user.role === 'R1') {
    const cid = toInt(companyId);
    if (!cid || !(await db.prepare('SELECT id FROM companies WHERE id = ?').get(cid))) {
      return res.status(400).json({ code: 'INVALID_COMPANY', message: '公司不存在' });
    }
    updates.push('company_id = ?');
    params.push(cid);
  }
  if (!updates.length) return res.json({ ok: true });
  params.push(target.id);
  await db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  await audit(req.user, 'user.update', 'user', target.id, { changes: req.body }, clientIp(req));
  const row = await db
    .prepare(
      `SELECT u.*, g.name AS group_name, g.quota_bytes, c.name AS company_name,
        (SELECT COALESCE(SUM(size), 0) FROM nodes n WHERE n.owner_id = u.id AND n.type = 'file' AND n.deleted_at IS NULL AND COALESCE(n.space, 'normal') = 'normal') AS used_bytes,
        (SELECT COALESCE(SUM(size), 0) FROM nodes n WHERE n.owner_id = u.id AND n.type = 'file' AND n.deleted_at IS NULL AND n.space = 'personal') AS personal_used_bytes
       FROM users u
       JOIN groups g ON g.id = u.group_id
       LEFT JOIN companies c ON c.id = u.company_id
       WHERE u.id = ?`
    )
    .get(target.id);
  res.json(serializeUser(row));
}));

// 个人空间追加分配：在原配额基础上累加；未分配的用户首次追加时自动创建「个人空间」根目录
router.post('/users/:id/personal-quota', ah(async (req, res) => {
  const target = await db.prepare('SELECT * FROM users WHERE id = ?').get(toInt(req.params.id));
  if (!target) return res.status(404).json({ code: 'NOT_FOUND', message: '用户不存在' });
  if (!canTouch(req, target)) {
    return res.status(403).json({ code: 'FORBIDDEN', message: '无权操作该用户' });
  }
  // 系统管理员无「我的文件」入口，不使用个人空间
  if (target.role === 'R1') {
    return res.status(400).json({ code: 'PERSONAL_NOT_APPLICABLE', message: '系统管理员不使用个人空间，无需分配' });
  }
  const addGb = Number(req.body?.addGb);
  if (!Number.isFinite(addGb) || addGb <= 0 || addGb > 1024) {
    return res.status(400).json({ code: 'INVALID_PERSONAL_QUOTA', message: '追加容量需为 1-1024 GB' });
  }
  const currentBytes = target.personal_quota_bytes || 0;
  const totalBytes = currentBytes + Math.round(addGb * GB);
  if (totalBytes > 1024 * GB) {
    return res.status(400).json({ code: 'INVALID_PERSONAL_QUOTA', message: '个人空间总配额不能超过 1024GB' });
  }
  // 已有个人空间根目录时仅更新配额，避免重复创建根节点
  const root = await db
    .prepare("SELECT id FROM nodes WHERE owner_id = ? AND space = 'personal' AND parent_id IS NULL AND deleted_at IS NULL")
    .get(target.id);
  if (root) {
    await db.prepare('UPDATE users SET personal_quota_bytes = ? WHERE id = ?').run(totalBytes, target.id);
  } else {
    await createPersonalSpace(target.id, totalBytes);
  }
  await audit(req.user, 'user.personal_quota', 'user', target.id, {
    addGb,
    totalGb: Math.round(totalBytes / GB),
  }, clientIp(req));
  const row = await db
    .prepare(
      `SELECT u.*, g.name AS group_name, g.quota_bytes, c.name AS company_name,
        (SELECT COALESCE(SUM(size), 0) FROM nodes n WHERE n.owner_id = u.id AND n.type = 'file' AND n.deleted_at IS NULL AND COALESCE(n.space, 'normal') = 'normal') AS used_bytes,
        (SELECT COALESCE(SUM(size), 0) FROM nodes n WHERE n.owner_id = u.id AND n.type = 'file' AND n.deleted_at IS NULL AND n.space = 'personal') AS personal_used_bytes
       FROM users u
       JOIN groups g ON g.id = u.group_id
       LEFT JOIN companies c ON c.id = u.company_id
       WHERE u.id = ?`
    )
    .get(target.id);
  res.json(serializeUser(row));
}));

router.post('/users/:id/reset-password', ah(async (req, res) => {
  const target = await db.prepare('SELECT * FROM users WHERE id = ?').get(toInt(req.params.id));
  if (!target) return res.status(404).json({ code: 'NOT_FOUND', message: '用户不存在' });
  if (!canTouch(req, target)) {
    return res.status(403).json({ code: 'FORBIDDEN', message: '无权操作该用户' });
  }
  const temp = 'User@123';
  // 重置后强制首次登录改密，并吊销该用户所有旧令牌
  await db.prepare(
    'UPDATE users SET password_hash = ?, must_change_password = 1, token_version = token_version + 1 WHERE id = ?'
  ).run(hashPassword(temp), target.id);
  await audit(req.user, 'user.reset_password', 'user', target.id, { username: target.username }, clientIp(req));
  res.json({ ok: true, tempPassword: temp });
}));

// 预览下一个工号（不占用），供新建用户表单展示；保存时由 POST 原子生成
router.get('/users/next-employee-no', ah(async (req, res) => {
  res.json({ employeeNo: await peekEmployeeNo() });
}));

/* ---------------- 公司 ---------------- */
// 公司列表对 R1/R2 开放（R2 新建用户时需要下拉选项）；增删仅 R1
router.get('/companies', ah(async (req, res) => {
  const rows = await db
    .prepare(
      `SELECT c.id, c.name, c.created_at,
              (SELECT COUNT(*) FROM users u WHERE u.company_id = c.id) AS members
       FROM companies c ORDER BY c.id`
    )
    .all();
  res.json({ items: rows });
}));

router.post('/companies', requireRole('R1'), ah(async (req, res) => {
  const name = String(req.body?.name || '').trim();
  if (!name) return res.status(400).json({ code: 'INVALID_NAME', message: '公司名称不能为空' });
  try {
    const result = await db.prepare('INSERT INTO companies (name, created_at) VALUES (?, ?)').run(name, now());
    await audit(req.user, 'company.create', 'company', Number(result.lastInsertRowid), { name }, clientIp(req));
    res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
  } catch {
    return res.status(409).json({ code: 'NAME_EXISTS', message: '公司名称已存在' });
  }
}));

router.put('/companies/:id', requireRole('R1'), ah(async (req, res) => {
  const id = toInt(req.params.id);
  const name = String(req.body?.name || '').trim();
  if (!name) return res.status(400).json({ code: 'INVALID_NAME', message: '公司名称不能为空' });
  const company = await db.prepare('SELECT * FROM companies WHERE id = ?').get(id);
  if (!company) return res.status(404).json({ code: 'NOT_FOUND', message: '公司不存在' });
  try {
    await db.prepare('UPDATE companies SET name = ? WHERE id = ?').run(name, id);
    await audit(req.user, 'company.update', 'company', id, { from: company.name, to: name }, clientIp(req));
    res.json({ ok: true });
  } catch {
    return res.status(409).json({ code: 'NAME_EXISTS', message: '公司名称已存在' });
  }
}));

router.delete('/companies/:id', requireRole('R1'), ah(async (req, res) => {
  const id = toInt(req.params.id);
  const members = (await db.prepare('SELECT COUNT(*) AS c FROM users WHERE company_id = ?').get(id)).c;
  if (members > 0) {
    return res.status(409).json({ code: 'COMPANY_IN_USE', message: '该公司下仍有员工，无法删除' });
  }
  // 公司下仍有部门时不允许删除，避免部门失去归属
  const depts = (await db.prepare('SELECT COUNT(*) AS c FROM departments WHERE company_id = ?').get(id)).c;
  if (depts > 0) {
    return res.status(409).json({ code: 'COMPANY_HAS_DEPARTMENTS', message: '该公司下仍有部门，请先删除部门' });
  }
  const result = await db.prepare('DELETE FROM companies WHERE id = ?').run(id);
  if (!result.changes) return res.status(404).json({ code: 'NOT_FOUND', message: '公司不存在' });
  await audit(req.user, 'company.delete', 'company', id, {}, clientIp(req));
  res.json({ ok: true });
}));

/* ---------------- 部门 ---------------- */
router.get('/departments', ah(async (req, res) => {
  const companyId = toInt(req.query.companyId);
  const rows = await db
    .prepare(
      `SELECT d.id, d.name, d.company_id, d.created_at, c.name AS company_name,
              (SELECT COUNT(*) FROM users u WHERE u.department = d.name) AS members
       FROM departments d LEFT JOIN companies c ON c.id = d.company_id
       ${companyId ? 'WHERE d.company_id = ?' : ''}
       ORDER BY c.id, d.name`
    )
    .all(...(companyId ? [companyId] : []));
  res.json({
    items: rows.map((d) => ({
      id: d.id,
      name: d.name,
      companyId: d.company_id,
      companyName: d.company_name || '',
      members: d.members,
      createdAt: d.created_at,
    })),
  });
}));

router.post('/departments', requireRole('R1'), ah(async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const companyId = toInt(req.body?.companyId);
  if (!name) return res.status(400).json({ code: 'INVALID_NAME', message: '部门名称不能为空' });
  // 部门必须归属于某个已存在的公司，避免出现无归属的孤立部门
  if (!companyId || !(await db.prepare('SELECT id FROM companies WHERE id = ?').get(companyId))) {
    return res.status(400).json({ code: 'INVALID_COMPANY', message: '请选择所属公司' });
  }
  try {
    const result = await db
      .prepare('INSERT INTO departments (name, company_id, created_at) VALUES (?, ?, ?)')
      .run(name, companyId, now());
    await audit(
      req.user,
      'department.create',
      'department',
      Number(result.lastInsertRowid),
      { name, companyId },
      clientIp(req)
    );
    res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
  } catch {
    return res.status(409).json({ code: 'NAME_EXISTS', message: '部门名称已存在' });
  }
}));

router.put('/departments/:id', requireRole('R1'), ah(async (req, res) => {
  const id = toInt(req.params.id);
  const name = String(req.body?.name || '').trim();
  const companyId = toInt(req.body?.companyId);
  if (!name) return res.status(400).json({ code: 'INVALID_NAME', message: '部门名称不能为空' });
  const dept = await db.prepare('SELECT * FROM departments WHERE id = ?').get(id);
  if (!dept) return res.status(404).json({ code: 'NOT_FOUND', message: '部门不存在' });
  const finalCompanyId = companyId || dept.company_id;
  if (!finalCompanyId || !(await db.prepare('SELECT id FROM companies WHERE id = ?').get(finalCompanyId))) {
    return res.status(400).json({ code: 'INVALID_COMPANY', message: '请选择所属公司' });
  }
  try {
    // 部门名与所属公司同时冗余在 users 表，改名/换公司需同步更新下属成员，保持按名称联表一致
    await db.tx(async () => {
      await db.prepare('UPDATE departments SET name = ?, company_id = ? WHERE id = ?').run(name, finalCompanyId, id);
      await db.prepare('UPDATE users SET department = ?, company_id = ? WHERE department = ?').run(
        name,
        finalCompanyId,
        dept.name
      );
    });
    await audit(
      req.user,
      'department.update',
      'department',
      id,
      { from: dept.name, to: name, companyId: finalCompanyId },
      clientIp(req)
    );
    res.json({ ok: true });
  } catch {
    return res.status(409).json({ code: 'NAME_EXISTS', message: '部门名称已存在' });
  }
}));

router.delete('/departments/:id', requireRole('R1'), ah(async (req, res) => {
  const id = toInt(req.params.id);
  const dept = await db.prepare('SELECT * FROM departments WHERE id = ?').get(id);
  if (!dept) return res.status(404).json({ code: 'NOT_FOUND', message: '部门不存在' });
  const members = (await db.prepare('SELECT COUNT(*) AS c FROM users WHERE department = ?').get(dept.name)).c;
  if (members > 0) {
    return res.status(409).json({ code: 'DEPARTMENT_IN_USE', message: '该部门下仍有员工，无法删除' });
  }
  await db.prepare('DELETE FROM departments WHERE id = ?').run(id);
  await audit(req.user, 'department.delete', 'department', id, { name: dept.name }, clientIp(req));
  res.json({ ok: true });
}));

/* ---------------- 用户组 ---------------- */
router.get('/groups', ah(async (req, res) => {
  const rows = await db
    .prepare(
      `SELECT g.*, (SELECT COUNT(*) FROM users u WHERE u.group_id = g.id) AS members
       FROM groups g ORDER BY g.id`
    )
    .all();
  res.json({
    items: rows.map((g) => ({
      id: g.id,
      name: g.name,
      quotaBytes: g.quota_bytes,
      singleFileLimitBytes: g.single_file_limit_bytes,
      allowShare: !!g.allow_external_share,
      allowDownload: !!g.allow_download,
      members: g.members,
      createdAt: g.created_at,
    })),
  });
}));

router.post('/groups', requireRole('R1'), ah(async (req, res) => {
  const { name, quotaGb, singleFileMb, allowShare = true, allowDownload = true } = req.body || {};
  const trimmed = String(name || '').trim();
  if (!trimmed) return res.status(400).json({ code: 'INVALID_NAME', message: '用户组名称必填' });
  if (await db.prepare('SELECT id FROM groups WHERE name = ?').get(trimmed)) {
    return res.status(409).json({ code: 'NAME_EXISTS', message: '用户组已存在' });
  }
  const result = await db
    .prepare(
      `INSERT INTO groups (name, quota_bytes, single_file_limit_bytes, allow_external_share, allow_download, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      trimmed,
      Math.max(1, Number(quotaGb) || 15) * GB,
      Math.max(1, Number(singleFileMb) || 2048) * 1024 * 1024,
      allowShare ? 1 : 0,
      allowDownload ? 1 : 0,
      now()
    );
  await audit(req.user, 'group.create', 'group', Number(result.lastInsertRowid), { name: trimmed }, clientIp(req));
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
}));

router.patch('/groups/:id', requireRole('R1'), ah(async (req, res) => {
  const group = await db.prepare('SELECT * FROM groups WHERE id = ?').get(toInt(req.params.id));
  if (!group) return res.status(404).json({ code: 'NOT_FOUND', message: '用户组不存在' });
  const { name, quotaGb, singleFileMb, allowShare, allowDownload } = req.body || {};
  await db.prepare(
    `UPDATE groups SET name = ?, quota_bytes = ?, single_file_limit_bytes = ?, allow_external_share = ?, allow_download = ?
     WHERE id = ?`
  ).run(
    String(name || group.name).trim(),
    quotaGb !== undefined ? Math.max(1, Number(quotaGb)) * GB : group.quota_bytes,
    singleFileMb !== undefined ? Math.max(1, Number(singleFileMb)) * 1024 * 1024 : group.single_file_limit_bytes,
    allowShare !== undefined ? (allowShare ? 1 : 0) : group.allow_external_share,
    allowDownload !== undefined ? (allowDownload ? 1 : 0) : group.allow_download,
    group.id
  );
  await audit(req.user, 'group.update', 'group', group.id, { name: name || group.name }, clientIp(req));
  res.json({ ok: true });
}));

/* ---------------- 存储策略 ---------------- */
router.get('/policies', requireRole('R1'), ah(async (req, res) => {
  const rows = await db
    .prepare(
      `SELECT p.*, COALESCE(SUM(o.size), 0) AS used_bytes, COUNT(o.hash) AS objects
       FROM storage_policies p LEFT JOIN objects o ON o.policy_id = p.id
       GROUP BY p.id ORDER BY p.is_default DESC, p.id`
    )
    .all();
  res.json({
    items: rows.map((p) => {
      // SMB 共享异步预热：首次轮询返回配置容量，连接完成后自动展示真实容量
      if (p.driver === 'smb') warmSmbConnection(p);
      const disk = policyDisk(p);
      return {
        id: p.id,
        name: p.name,
        driver: p.driver,
        rootPath: p.root_path,
        smbHost: p.smb_host || '',
        smbShare: p.smb_share || '',
        smbSubPath: p.smb_subpath || '',
        smbUsername: p.smb_username || '',
        hasCredentials: !!p.smb_password_enc,
        accessBase: p.access_base || '',
        capacityBytes: p.capacity_bytes,
        usedBytes: p.used_bytes,
        objects: p.objects,
        isDefault: !!p.is_default,
        status: p.status,
        createdAt: p.created_at,
        diskTotalBytes: disk ? disk.totalBytes : null,
        diskUsedBytes: disk ? disk.usedBytes : null,
        diskFreeBytes: disk ? disk.freeBytes : null,
      };
    }),
  });
}));

/** 合并请求参数与已有策略，生成 SMB 配置；密码只在传入新值时重新加密 */
function resolveSmbConfig(input, existing = null) {
  const host = normalizeSmbHost(input.smbHost ?? existing?.smb_host);
  const share = normalizeSmbShare(input.smbShare ?? existing?.smb_share);
  const subPath = normalizeSmbSubPath(input.smbSubPath ?? existing?.smb_subpath);
  const username =
    input.smbUsername !== undefined ? String(input.smbUsername || '').trim() : existing?.smb_username || '';
  const passwordEnc = input.smbPassword ? encryptSecret(input.smbPassword) : existing?.smb_password_enc || null;
  return { host, share, subPath, username, passwordEnc, rootPath: buildUncPath(host, share, subPath) };
}

function invalidPolicy(res, err) {
  return res.status(400).json({ code: err.code || 'INVALID_POLICY', message: err.message });
}

router.post('/policies', requireRole('R1'), ah(async (req, res) => {
  const body = req.body || {};
  const trimmed = String(body.name || '').trim();
  if (!/^[a-zA-Z0-9_.-]{2,40}$/.test(trimmed)) {
    return res.status(400).json({ code: 'INVALID_NAME', message: '策略名称需为 2-40 位字母、数字或 _.-' });
  }
  if (await db.prepare('SELECT id FROM storage_policies WHERE name = ?').get(trimmed)) {
    return res.status(409).json({ code: 'NAME_EXISTS', message: '策略名称已存在' });
  }
  const driver = body.driver === 'smb' ? 'smb' : 'local';
  const capacityBytes = Math.max(1, Number(body.capacityGb) || 1024) * GB;
  let targetPath;
  let smb = { host: null, share: null, subPath: null, username: null, passwordEnc: null };

  if (driver === 'smb') {
    try {
      smb = resolveSmbConfig(body);
      // 创建前实际连接并写入探针，避免保存一个不可用的异地存储策略
      testSmbConnection({
        host: smb.host,
        share: smb.share,
        subPath: smb.subPath,
        username: smb.username,
        passwordEnc: smb.passwordEnc,
      });
    } catch (err) {
      return invalidPolicy(res, err);
    }
    targetPath = smb.rootPath;
  } else {
    targetPath = body.rootPath ? path.resolve(body.rootPath) : path.join(STORAGE_DIR, trimmed);
    // 本地策略：先确保目录可创建且可写，再入库
    try {
      fs.mkdirSync(targetPath, { recursive: true });
      fs.accessSync(targetPath, fs.constants.W_OK);
    } catch {
      return res.status(400).json({ code: 'INVALID_PATH', message: '存储路径无法创建或不可写' });
    }
  }

  const result = await db
    .prepare(
      `INSERT INTO storage_policies
         (name, driver, root_path, access_base, capacity_bytes, is_default, status, created_at,
          smb_host, smb_share, smb_subpath, smb_username, smb_password_enc)
       VALUES (?, ?, ?, ?, ?, 0, 'enabled', ?, ?, ?, ?, ?, ?)`
    )
    .run(
      trimmed,
      driver,
      targetPath,
      body.accessBase || '',
      capacityBytes,
      now(),
      smb.host,
      smb.share,
      smb.subPath,
      smb.username,
      smb.passwordEnc
    );
  await audit(
    req.user,
    'policy.create',
    'policy',
    Number(result.lastInsertRowid),
    { name: trimmed, driver, path: targetPath },
    clientIp(req)
  );
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid), rootPath: targetPath });
}));

/** 连接测试：本地策略验证目录可写；SMB 策略验证会话、目录创建与读写 */
router.post('/policies/test', requireRole('R1'), ah(async (req, res) => {
  const body = req.body || {};
  const existing = body.id ? await db.prepare('SELECT * FROM storage_policies WHERE id = ?').get(toInt(body.id)) : null;
  const driver = body.driver ? (body.driver === 'smb' ? 'smb' : 'local') : existing?.driver || 'local';
  if (driver === 'smb') {
    try {
      const smb = resolveSmbConfig(body, existing?.driver === 'smb' ? existing : null);
      const result = testSmbConnection({
        host: smb.host,
        share: smb.share,
        subPath: smb.subPath,
        username: smb.username,
        passwordEnc: smb.passwordEnc,
      });
      return res.json({ ok: true, driver, path: result.path });
    } catch (err) {
      return invalidPolicy(res, err);
    }
  }
  const target =
    body.rootPath
      ? path.resolve(body.rootPath)
      : existing?.driver === 'local'
        ? existing.root_path
        : path.join(STORAGE_DIR, body.name || 'local-probe');
  try {
    fs.mkdirSync(target, { recursive: true });
    fs.accessSync(target, fs.constants.W_OK);
    return res.json({ ok: true, driver: 'local', path: target });
  } catch {
    return res.status(400).json({ code: 'INVALID_PATH', message: '存储路径无法创建或不可写' });
  }
}));

/** 编辑策略：允许改名称/容量/凭据；已有对象的策略禁止改变实际存储位置 */
router.put('/policies/:id', requireRole('R1'), ah(async (req, res) => {
  const policy = await db.prepare('SELECT * FROM storage_policies WHERE id = ?').get(toInt(req.params.id));
  if (!policy) return res.status(404).json({ code: 'NOT_FOUND', message: '存储策略不存在' });
  const body = req.body || {};
  const name = body.name !== undefined ? String(body.name).trim() : policy.name;
  if (!/^[a-zA-Z0-9_.-]{2,40}$/.test(name)) {
    return res.status(400).json({ code: 'INVALID_NAME', message: '策略名称需为 2-40 位字母、数字或 _.-' });
  }
  if (await db.prepare('SELECT id FROM storage_policies WHERE name = ? AND id <> ?').get(name, policy.id)) {
    return res.status(409).json({ code: 'NAME_EXISTS', message: '策略名称已存在' });
  }

  const driver = body.driver ? (body.driver === 'smb' ? 'smb' : 'local') : policy.driver;
  let targetPath = policy.root_path;
  let smb = {
    host: driver === 'smb' ? policy.smb_host : null,
    share: driver === 'smb' ? policy.smb_share : null,
    subPath: driver === 'smb' ? policy.smb_subpath : null,
    username: driver === 'smb' ? policy.smb_username : null,
    passwordEnc: driver === 'smb' ? policy.smb_password_enc : null,
  };
  let testSmb = false;
  if (driver === 'smb') {
    try {
      smb = resolveSmbConfig(body, policy.driver === 'smb' ? policy : null);
    } catch (err) {
      return invalidPolicy(res, err);
    }
    targetPath = smb.rootPath;
    testSmb =
      policy.driver !== 'smb' ||
      body.smbHost !== undefined ||
      body.smbShare !== undefined ||
      body.smbSubPath !== undefined ||
      body.smbUsername !== undefined ||
      !!body.smbPassword;
  } else {
    targetPath = body.rootPath ? path.resolve(body.rootPath) : policy.root_path;
  }

  // 已有对象时迁移存储位置会导致读不到旧对象，必须先迁移数据或新建策略
  const objects = (await db.prepare('SELECT COUNT(*) AS c FROM objects WHERE policy_id = ?').get(policy.id)).c;
  const targetChanged =
    driver !== policy.driver ||
    path.resolve(targetPath).toLowerCase() !== path.resolve(policy.root_path).toLowerCase();
  if (objects > 0 && targetChanged) {
    return res.status(409).json({
      code: 'POLICY_NOT_EMPTY',
      message: '策略下已有文件，不能修改存储位置或驱动；可新建策略并迁移数据',
    });
  }

  if (driver === 'local') {
    try {
      fs.mkdirSync(targetPath, { recursive: true });
      fs.accessSync(targetPath, fs.constants.W_OK);
    } catch {
      return res.status(400).json({ code: 'INVALID_PATH', message: '存储路径无法创建或不可写' });
    }
  } else if (testSmb) {
    try {
      testSmbConnection({
        host: smb.host,
        share: smb.share,
        subPath: smb.subPath,
        username: smb.username,
        passwordEnc: smb.passwordEnc,
      });
    } catch (err) {
      return invalidPolicy(res, err);
    }
  }

  const capacityBytes =
    body.capacityGb !== undefined ? Math.max(1, Number(body.capacityGb) || 1024) * GB : policy.capacity_bytes;
  await db.prepare(
    `UPDATE storage_policies
       SET name = ?, driver = ?, root_path = ?, access_base = ?, capacity_bytes = ?,
           smb_host = ?, smb_share = ?, smb_subpath = ?, smb_username = ?, smb_password_enc = ?
     WHERE id = ?`
  ).run(
    name,
    driver,
    targetPath,
    body.accessBase !== undefined ? body.accessBase || '' : policy.access_base || '',
    capacityBytes,
    smb.host,
    smb.share,
    smb.subPath,
    smb.username,
    smb.passwordEnc,
    policy.id
  );
  // 凭据或共享变化后清除会话缓存，下一次访问重新执行 net use
  resetSmbConnection(policy, testSmb);
  resetSmbConnection({ ...policy, driver, smb_host: smb.host, smb_share: smb.share }, testSmb);
  await audit(req.user, 'policy.update', 'policy', policy.id, { name, driver, path: targetPath }, clientIp(req));
  res.json({ ok: true, rootPath: targetPath });
}));

router.post('/policies/:id/default', requireRole('R1'), ah(async (req, res) => {
  const policy = await db.prepare('SELECT * FROM storage_policies WHERE id = ?').get(toInt(req.params.id));
  if (!policy) return res.status(404).json({ code: 'NOT_FOUND', message: '存储策略不存在' });
  if (policy.status !== 'enabled') {
    return res.status(400).json({ code: 'POLICY_DISABLED', message: '已停用的策略不能设为默认' });
  }
  // 默认策略全局唯一：先清零再置 1；只影响新文件，存量文件仍留在原策略
  await db.prepare('UPDATE storage_policies SET is_default = 0').run();
  await db.prepare('UPDATE storage_policies SET is_default = 1 WHERE id = ?').run(policy.id);
  await audit(req.user, 'policy.default', 'policy', policy.id, { name: policy.name }, clientIp(req));
  res.json({ ok: true });
}));

router.post('/policies/:id/status', requireRole('R1'), ah(async (req, res) => {
  const policy = await db.prepare('SELECT * FROM storage_policies WHERE id = ?').get(toInt(req.params.id));
  if (!policy) return res.status(404).json({ code: 'NOT_FOUND', message: '存储策略不存在' });
  const status = req.body?.status;
  if (!['enabled', 'disabled'].includes(status)) {
    return res.status(400).json({ code: 'INVALID_STATUS', message: '状态不合法' });
  }
  if (status === 'disabled') {
    // 默认策略或仍有对象的策略不允许停用，避免新上传无策略可用/存量文件失联
    if (policy.is_default) {
      return res.status(409).json({ code: 'DEFAULT_POLICY', message: '不能停用默认策略，请先切换默认策略' });
    }
    const used = (await db.prepare('SELECT COUNT(*) AS c FROM objects WHERE policy_id = ?').get(policy.id)).c;
    if (used > 0) {
      return res.status(409).json({ code: 'POLICY_NOT_EMPTY', message: '策略下仍有文件，禁止停用' });
    }
  }
  await db.prepare('UPDATE storage_policies SET status = ? WHERE id = ?').run(status, policy.id);
  await audit(req.user, status === 'disabled' ? 'policy.disable' : 'policy.enable', 'policy', policy.id, { name: policy.name }, clientIp(req));
  res.json({ ok: true });
}));

/* ---------------- 审计 ---------------- */
function mapAudit(a) {
  let detail = {};
  try {
    detail = a.detail ? JSON.parse(a.detail) : {};
  } catch {
    detail = {};
  }
  return {
    id: a.id,
    actorId: a.actor_id,
    actorName: a.actor_name,
    // 操作人工号（联表 users 带出），无则为 null
    actorEmployeeNo: a.actor_employee_no || null,
    action: a.action,
    targetType: a.target_type,
    targetId: a.target_id,
    detail,
    ip: a.ip,
    createdAt: a.created_at,
  };
}

router.get('/audit', ah(async (req, res) => {
  const result = await queryAudit({
    from: req.query.from,
    to: req.query.to,
    action: req.query.action,
    actor: req.query.actor,
    actorIds: await scopedActorIds(req),
    page: req.query.page,
    pageSize: req.query.pageSize,
  });
  res.json({ ...result, items: result.items.map(mapAudit) });
}));

router.get('/audit/export', ah(async (req, res) => {
  const rows = await auditAll({
    from: req.query.from,
    to: req.query.to,
    action: req.query.action,
    actor: req.query.actor,
    actorIds: await scopedActorIds(req),
  });
  const header = ['时间', '操作人', '工号', '动作', '对象类型', '对象ID', '详情', 'IP'];
  const lines = [header.map(escapeCsv).join(',')];
  for (const r of rows) {
    lines.push(
      [r.created_at, r.actor_name, r.actor_employee_no, r.action, r.target_type, r.target_id, r.detail, r.ip]
        .map(escapeCsv)
        .join(',')
    );
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="audit-${Date.now()}.csv"`);
  // 带 UTF-8 BOM，保证 Excel 打开中文不乱码
  res.send('\uFEFF' + lines.join('\r\n'));
}));

/* ---------------- 设置 ---------------- */
router.get('/settings', requireRole('R1'), ah(async (req, res) => {
  const rows = await db.prepare('SELECT * FROM settings').all();
  const map = {};
  for (const row of rows) map[row.key] = row.value;
  res.json(map);
}));

router.put('/settings', requireRole('R1'), ah(async (req, res) => {
  // 白名单写入，禁止通过设置接口注入任意配置项
  const allowed = [
    'share_default_expire_days',
    'share_max_expire_days',
    'recycle_retention_days',
    'site_name',
    // 新建用户时默认分配的个人空间容量（GB），0 表示不分配
    'personal_default_quota_gb',
  ];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      await db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(
        key,
        String(req.body[key])
      );
    }
  }
  await audit(req.user, 'settings.update', 'settings', null, req.body, clientIp(req));
  res.json({ ok: true });
}));

/* ---------------- 数据库配置（写入 config.json，重启服务后生效） ---------------- */
const DB_DRIVERS = {
  sqlite: { label: 'SQLite（本地文件，零配置）' },
  mysql: { label: 'MySQL 8.0', port: 3306, user: 'yunpan', database: 'yunpan' },
  postgres: { label: 'PostgreSQL 14+', port: 5432, user: 'yunpan', database: 'yunpan' },
  dm: { label: '达梦 DM8', port: 5236, user: 'SYSDBA', database: '' },
};
// 环境变量优先级高于 config.json，界面上需要提示哪些项会被环境变量覆盖
const DB_ENV_KEYS = [
  'YUNPAN_DB_DRIVER',
  'YUNPAN_DB_HOST',
  'YUNPAN_DB_PORT',
  'YUNPAN_DB_USER',
  'YUNPAN_DB_PASSWORD',
  'YUNPAN_DB_NAME',
  'YUNPAN_DB_POOL',
  'YUNPAN_DB_SSL',
  'YUNPAN_DB_FILE',
];

function dbConfigPath() {
  return process.env.YUNPAN_CONFIG || path.join(ROOT, 'config.json');
}

function readDbConfigFile() {
  const file = dbConfigPath();
  if (!fs.existsSync(file)) return {};
  const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  if (!text.trim()) return {};
  return JSON.parse(text) || {};
}

router.get('/db-config', requireRole('R1'), ah(async (req, res) => {
  const saved = readDbConfigFile().database || {};
  const driver = DB_CONFIG.driver;
  const section = saved[driver] || {};
  res.json({
    driver,
    host: section.host || '',
    port: section.port ?? DB_DRIVERS[driver]?.port ?? '',
    user: section.user || '',
    database: section.database ?? '',
    poolSize: section.poolSize ?? DB_CONFIG.poolSize ?? '',
    ssl: !!section.ssl,
    sqliteFile: saved.sqlite?.file || '',
    hasPassword: !!section.password,
    configFile: dbConfigPath(),
    envOverrides: DB_ENV_KEYS.filter((key) => process.env[key] !== undefined && process.env[key] !== ''),
    drivers: Object.entries(DB_DRIVERS).map(([value, v]) => ({
      value,
      label: v.label,
      port: v.port,
      user: v.user,
      database: v.database,
    })),
  });
}));

/** 枚举达梦 DM8 的模式（schema）：可用界面当前填写的连接参数，密码留空则沿用已保存值 */
router.get('/db-schemas', requireRole('R1'), ah(async (req, res) => {
  const saved = (readDbConfigFile().database || {}).dm || {};
  const host = String(req.query.host || saved.host || '127.0.0.1');
  const port = Number(req.query.port || saved.port || 5236);
  const user = String(req.query.user || saved.user || 'SYSDBA');
  const password =
    typeof req.query.password === 'string' && req.query.password !== ''
      ? req.query.password
      : saved.password || '';
  let pool;
  try {
    const mod = await import('dmdb');
    const dmdb = mod.default || mod;
    dmdb.outFormat = dmdb.OUT_FORMAT_OBJECT;
    const qs = new URLSearchParams({ columnNameCase: 'lower', autoCommit: 'true' });
    const connectString =
      `dm://${encodeURIComponent(user)}:${encodeURIComponent(password)}` +
      `@${host}:${port}?${qs.toString()}`;
    // dmdb 的 createPool 返回 Promise<Pool>；queueTimeout 避免库不可达时界面等待 60 秒
    pool = await dmdb.createPool({ connectString, poolMax: 1, queueTimeout: 6000 });
    const conn = await pool.getConnection();
    let rows = [];
    try {
      // SYS.SYSOBJECTS 中 TYPE$='SCH' 即模式；个别版本无该视图时退回 ALL_USERS
      const r = await conn.execute(
        "SELECT NAME AS name FROM SYS.SYSOBJECTS WHERE TYPE$ = 'SCH' ORDER BY NAME",
        [],
        { autoCommit: true }
      );
      rows = r.rows || [];
    } catch {
      const r = await conn.execute('SELECT USERNAME AS name FROM ALL_USERS ORDER BY USERNAME', [], {
        autoCommit: true,
      });
      rows = r.rows || [];
    }
    await conn.close();
    res.json({ schemas: rows.map((r) => String(r.name)).filter(Boolean) });
  } catch (err) {
    // 连不上时不阻断界面：返回空列表与原因，管理员仍可手工填写模式名
    res.json({ schemas: [], error: String(err?.message || err) });
  } finally {
    if (pool) {
      try {
        await pool.close(0);
      } catch {
        /* 关闭失败忽略 */
      }
    }
  }
}));

router.put('/db-config', requireRole('R1'), ah(async (req, res) => {
  const raw = String(req.body?.driver || '').trim().toLowerCase();
  // 达梦常用写法 dm8 / dameng，统一按 dm 保存
  const driver = raw === 'dm8' || raw === 'dameng' ? 'dm' : raw;
  if (!DB_DRIVERS[driver]) {
    return res.status(400).json({ code: 'INVALID_DRIVER', message: '不支持的数据库驱动' });
  }
  const cfg = readDbConfigFile();
  const database = { ...(cfg.database || {}), driver };
  if (driver === 'sqlite') {
    // 留空表示使用数据目录下的默认库（data/yunpan.db）
    database.sqlite = { ...(database.sqlite || {}), file: String(req.body?.sqliteFile || '').trim() };
  } else {
    const host = String(req.body?.host || '').trim();
    if (!host) return res.status(400).json({ code: 'INVALID_HOST', message: '请填写数据库地址' });
    const port = Number(req.body?.port);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      return res.status(400).json({ code: 'INVALID_PORT', message: '端口需为 1-65535 的整数' });
    }
    const user = String(req.body?.user || '').trim();
    if (!user) return res.status(400).json({ code: 'INVALID_USER', message: '请填写数据库账号' });
    const prev = database[driver] || {};
    const rawPool = req.body?.poolSize;
    const poolSize = rawPool === undefined || rawPool === null || rawPool === '' ? prev.poolSize ?? 10 : Number(rawPool);
    if (!Number.isInteger(poolSize) || poolSize < 1 || poolSize > 200) {
      return res.status(400).json({ code: 'INVALID_POOL', message: '连接池大小需为 1-200 的整数' });
    }
    // 密码留空表示沿用已保存的密码，避免界面上看不到密码时被误清空
    const password =
      typeof req.body?.password === 'string' && req.body.password !== '' ? req.body.password : prev.password || '';
    database[driver] = {
      ...prev,
      host,
      port,
      user,
      password,
      database: String(req.body?.database ?? '').trim(),
      poolSize,
      ssl: !!req.body?.ssl,
    };
  }
  cfg.database = database;
  const file = dbConfigPath();
  const tmp = `${file}.tmp`;
  // 原子写入：先写临时文件再改名，避免写一半导致下次启动解析失败
  fs.writeFileSync(tmp, `${JSON.stringify(cfg, null, 2)}\n`, { mode: 0o600 });
  fs.renameSync(tmp, file);
  await audit(
    req.user,
    'settings.db_config',
    'config',
    null,
    { driver, host: database[driver]?.host || '', port: database[driver]?.port || '', poolSize: database[driver]?.poolSize || '' },
    clientIp(req)
  );
  res.json({ ok: true, restartRequired: true });
}));

export default router;
