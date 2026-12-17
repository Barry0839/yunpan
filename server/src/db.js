import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { db } from './db/index.js';
import { initSchema } from './schema.js';
import { DATA_DIR, GB, STORAGE_DIR, DB_CONFIG } from './config.js';
import { hashPassword, verifyPassword, randomToken } from './utils/password.js';
import { now, addDays } from './utils/misc.js';

// 统一异步数据库访问入口（SQLite / MySQL 8.0 / PostgreSQL 14+）
export { db };
export const DB_DRIVER = DB_CONFIG.driver;

const ADMIN_PASSWORD_FILE = path.join(DATA_DIR, 'initial-admin-password.txt');

/** 首次启动随机生成的管理员密码写入受保护文件，控制台不回显密码 */
function writeAdminPasswordFile(password) {
  fs.writeFileSync(ADMIN_PASSWORD_FILE, `${password}\n`, { mode: 0o600 });
}

async function getSetting(key, fallback) {
  const row = await db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : fallback;
}

async function setSetting(key, value) {
  await db
    .prepare(
      "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?"
    )
    .run(key, value, value);
}

async function insertNode(ownerId, parentId, name, type, opts = {}) {
  const ts = opts.createdAt || now();
  const res = await db
    .prepare(
      `INSERT INTO nodes (owner_id, parent_id, name, type, size, mime, hash, policy_id, shareable, deleted_at, created_at, updated_at, space, encrypted)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)`
    )
    .run(
      ownerId,
      parentId,
      name,
      type,
      opts.size ?? 0,
      opts.mime ?? null,
      opts.hash ?? null,
      opts.policyId ?? null,
      opts.shareable === 0 ? 0 : 1,
      ts,
      ts,
      opts.space === 'personal' ? 'personal' : 'normal',
      opts.encrypted ? 1 : 0
    );
  return Number(res.lastInsertRowid);
}

/**
 * 个人空间：为用户分配配额并创建「个人空间」根目录。
 * 个人空间与「我的文件」物理隔离，仅本人可见（管理员接口均按 space 过滤），文件可临时分享。
 */
export async function createPersonalSpace(userId, quotaBytes) {
  await db.prepare('UPDATE users SET personal_quota_bytes = ? WHERE id = ?').run(quotaBytes, userId);
  return insertNode(userId, null, '个人空间', 'folder', { space: 'personal' });
}

async function seedFile(ownerId, parentId, name, content, mime, policy, space = 'normal') {
  // 内置样例文件同样走“内容哈希 + 引用计数”，与真实上传保持一致
  const buf = Buffer.from(content, 'utf8');
  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  const existing = await db.prepare('SELECT * FROM objects WHERE hash = ?').get(hash);
  if (existing) {
    await db.prepare('UPDATE objects SET ref_count = ref_count + 1 WHERE hash = ?').run(hash);
  } else {
    const key = `objects/${hash.slice(0, 2)}/${hash}`;
    const full = path.join(policy.root_path, key);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, buf);
    await db
      .prepare(
        'INSERT INTO objects (hash, size, ref_count, object_key, policy_id, created_at) VALUES (?, ?, 1, ?, ?, ?)'
      )
      .run(hash, buf.length, key, policy.id, now());
  }
  return insertNode(ownerId, parentId, name, 'file', {
    size: buf.length,
    mime,
    hash,
    policyId: policy.id,
    space,
  });
}

async function seed() {
  // 仅在空库时初始化演示数据，避免覆盖生产数据
  const userCount = (await db.prepare('SELECT COUNT(*) AS c FROM users').get()).c;
  if (userCount > 0) return;

  const ts = now();
  const mkGroup = (name, quota, singleLimit) =>
    db
      .prepare(
        'INSERT INTO groups (name, quota_bytes, single_file_limit_bytes, allow_external_share, allow_webdav, created_at) VALUES (?, ?, ?, 1, 1, ?)'
      )
      .run(name, quota, singleLimit, ts)
      .then((res) => Number(res.lastInsertRowid));
  const groupStandard = await mkGroup('标准员工组', 15 * GB, 2 * GB);
  const groupDesign = await mkGroup('设计部组', 30 * GB, 5 * GB);
  const groupAdminDept = await mkGroup('行政部组', 15 * GB, 2 * GB);

  const policyId = Number(
    (
      await db
        .prepare(
          `INSERT INTO storage_policies (name, driver, root_path, access_base, capacity_bytes, is_default, status, created_at)
           VALUES (?, 'local', ?, ?, ?, 1, 'enabled', ?)`
        )
        .run(
          'local-ssd-01',
          path.join(STORAGE_DIR, 'files-01'),
          'http://localhost:4000',
          10 * 1024 * GB,
          ts
        )
    ).lastInsertRowid
  );

  const policy = await db.prepare('SELECT * FROM storage_policies WHERE id = ?').get(policyId);
  fs.mkdirSync(policy.root_path, { recursive: true });

  // 演示账号的工号从 00001 起按创建顺序递增
  let employeeSeq = 0;
  const nextEmployeeNo = () => {
    employeeSeq += 1;
    return String(employeeSeq).padStart(5, '0');
  };
  const mkUser = async (username, displayName, role, groupId, department, mustChange, password = 'User@123') => {
    const res = await db
      .prepare(
        `INSERT INTO users (username, password_hash, display_name, role, group_id, company_id, department, employee_no, status, must_change_password, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`
      )
      .run(
        username,
        hashPassword(password),
        displayName,
        role,
        groupId,
        defaultCompanyId.id,
        department,
        nextEmployeeNo(),
        mustChange ? 1 : 0,
        ts
      );
    return Number(res.lastInsertRowid);
  };

  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD || randomToken(12);
  const adminId = await mkUser('admin', '系统管理员', 'R1', groupStandard, '信息中心', true, adminPassword);
  if (!process.env.INITIAL_ADMIN_PASSWORD) writeAdminPasswordFile(adminPassword);
  const wangwuId = await mkUser('wangwu', '王五', 'R2', groupDesign, '设计部', false);
  const zhangsanId = await mkUser('zhangsan', '张三', 'R3', groupDesign, '设计部', true);
  const lisiId = await mkUser('lisi', '李四', 'R3', groupAdminDept, '行政部', true);
  const sunqiId = await mkUser('sunqi', '孙七', 'R3', groupAdminDept, '行政部', false);

  // 演示个人空间：张三 2GB、李四 1GB，仅本人可见，其中文件可临时分享
  const zhangsanPersonal = await createPersonalSpace(zhangsanId, 2 * GB);
  await createPersonalSpace(lisiId, GB);
  await seedFile(
    zhangsanId,
    zhangsanPersonal,
    '个人简历.md',
    '# 个人简历\n\n仅本人可见的私人文件示例，可在「我的文件」中打开个人空间查看，并可临时分享给同事。\n',
    'text/markdown',
    policy,
    'personal'
  );

  // 张三：产品设计资料
  const designFolder = await insertNode(zhangsanId, null, '产品设计稿', 'folder');
  await seedFile(
    zhangsanId,
    designFolder,
    '品牌视觉规范.md',
    `# 品牌视觉规范\n\n## 主色\n- 企业蓝 #2563EB\n- 辅助灰 #64748B\n\n## 字体\n- 中文：思源黑体\n- 数字：Inter\n\n## 使用要求\n所有对外物料需保持 24px 安全边距。\n`,
    'text/markdown',
    policy
  );
  await seedFile(
    zhangsanId,
    designFolder,
    '品牌标识.svg',
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
  <rect width="320" height="200" rx="24" fill="#2563EB"/>
  <circle cx="92" cy="100" r="42" fill="#FFFFFF" opacity="0.92"/>
  <path d="M150 100 L210 62 L210 138 Z" fill="#93C5FD"/>
  <text x="238" y="112" font-size="30" font-family="Arial" fill="#FFFFFF">CV</text>
</svg>`,
    'image/svg+xml',
    policy
  );

  const docFolder = await insertNode(zhangsanId, null, '项目文档', 'folder');
  await seedFile(
    zhangsanId,
    docFolder,
    '云盘使用指南.md',
    `# 企业云盘使用指南\n\n1. 登录后进入「我的文件」，可上传、下载、新建文件夹。\n2. 选择文件右侧「分享」可生成外链，支持有效期、提取码与下载次数限制。\n3. 删除的文件进入回收站，保留 30 天，可还原或彻底删除。\n4. 管理员可在「管理」中维护用户、用户组与存储策略。\n\n> 提示：切换默认存储策略只影响新文件，存量文件位置不变。\n`,
    'text/markdown',
    policy
  );
  await seedFile(
    zhangsanId,
    docFolder,
    '试点验收清单.md',
    `# 500 人试点验收清单\n\n- AC-01 员工端管理入口隔离\n- AC-02 部门管理员边界\n- AC-03 账号冻结生效\n- AC-04 权限变更留痕\n- AC-05 审计筛选导出\n- AC-06 容量告警（80% / 95%）\n- AC-07 外链策略生效\n- AC-08 新增存储策略\n- AC-09 新策略读写可用\n- AC-10 默认策略切换边界\n- AC-11 扩容操作留痕\n- AC-12 容量统计与阈值\n`,
    'text/markdown',
    policy
  );

  // 李四：行政资料
  const adminFolder = await insertNode(lisiId, null, '行政制度', 'folder');
  await seedFile(
    lisiId,
    adminFolder,
    '员工手册.md',
    `# 员工手册（2026 版）\n\n## 一、办公规范\n工作时间为 9:00 - 18:00。\n\n## 二、数据安全\n公司资料统一存放在企业云盘，禁止使用个人网盘传输内部文件。\n\n## 三、账号管理\n离职前须完成文件移交，账号由管理员注销。\n`,
    'text/markdown',
    policy
  );
  await seedFile(
    lisiId,
    null,
    '会议室预订表.md',
    `# 会议室预订\n\n| 时间 | 会议室 | 预订人 |\n| --- | --- | --- |\n| 周一 10:00 | A301 | 李四 |\n| 周三 14:00 | B202 | 张三 |\n`,
    'text/markdown',
    policy
  );

  // 定向分享样例：张三将文件分享给同部门的王五（部门管理员），以及整个设计部
  const guideNode = await db
    .prepare('SELECT * FROM nodes WHERE owner_id = ? AND name = ?')
    .get(zhangsanId, '云盘使用指南.md');
  const brandNode = await db
    .prepare('SELECT * FROM nodes WHERE owner_id = ? AND name = ?')
    .get(zhangsanId, '品牌视觉规范.md');
  await db
    .prepare(
      `INSERT INTO share_links (token, node_id, creator_id, password_hash, password_plain, target_type, target_user_id,
         approval_status, approved_at, expire_at, max_downloads, download_count, status, created_at)
       VALUES (?, ?, ?, ?, ?, 'user', ?, 'approved', ?, ?, 100, 3, 'active', ?)`
    )
    .run('demo123456', guideNode.id, zhangsanId, hashPassword('1234'), '1234', wangwuId, ts, addDays(7), ts);
  await db
    .prepare(
      `INSERT INTO share_links (token, node_id, creator_id, target_type, target_department,
         approval_status, approved_at, expire_at, max_downloads, download_count, status, created_at)
       VALUES (?, ?, ?, 'department', ?, 'approved', ?, ?, NULL, 12, 'active', ?)`
    )
    .run('demo654321', brandNode.id, zhangsanId, '设计部', ts, addDays(20), ts);

  // 审计样例
  const audits = [
    ['auth.login', 'user', String(adminId), { username: 'admin' }, '127.0.0.1', -180],
    ['file.upload', 'file', String(guideNode.id), { name: '云盘使用指南.md', size: 420 }, '10.20.31.15', -150],
    ['share.create', 'share', '1', { name: '云盘使用指南.md', expireDays: 7, password: true }, '10.20.31.15', -120],
    ['user.create', 'user', String(lisiId), { username: 'lisi', department: '行政部' }, '127.0.0.1', -90],
    ['policy.create', 'policy', String(policyId), { name: 'local-ssd-01', path: 'files-01' }, '127.0.0.1', -60],
    ['file.download', 'file', String(brandNode.id), { name: '品牌视觉规范.md' }, '10.20.31.22', -30],
  ];
  for (const [action, targetType, targetId, detail, ip, minutesAgo] of audits) {
    const t = new Date(Date.now() + minutesAgo * 60 * 1000).toISOString();
    await db
      .prepare(
        'INSERT INTO audit_logs (actor_id, actor_name, action, target_type, target_id, detail, ip, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .run(adminId, '系统管理员', action, targetType, targetId, JSON.stringify(detail), ip, t);
  }

  // 冻结示例账号
  await db.prepare('UPDATE users SET status = ? WHERE id = ?').run('frozen', sunqiId);

  // 演示账号所属部门同步到 departments 表，保证系统设置中的部门列表可用
  await db
    .prepare(
      `INSERT OR IGNORE INTO departments (name, company_id, created_at)
       SELECT DISTINCT department, company_id, ? FROM users
       WHERE department IS NOT NULL AND department != '' AND company_id IS NOT NULL`
    )
    .run(ts);

  // 记录已用工号，后续通过管理端新建用户时在此基础上递增
  await setSetting('employee_no_seq', String(employeeSeq));
}

// 迁移与 seed 需要的默认公司 id（在 initDb 中赋值，供 seed 的 mkUser 使用）
let defaultCompanyId = { id: 1 };

/**
 * 数据库初始化：建表/迁移 → 空库种子数据 → 存量管理员口令轮换。
 * 必须在任何业务查询前 await 完成（index.js 启动时调用）。
 */
export async function initDb() {
  await initSchema();

  let defaultCompany = await db.prepare('SELECT id FROM companies ORDER BY id LIMIT 1').get();
  if (!defaultCompany) {
    const ins = await db.prepare('INSERT INTO companies (name, created_at) VALUES (?, ?)').run('总公司', now());
    defaultCompany = { id: Number(ins.lastInsertRowid) };
  }
  defaultCompanyId = defaultCompany;

  await seed();

  // 兼容存量部署：管理员仍在使用历史固定口令时强制轮换，并置为首次登录改密
  const legacyAdmin = await db.prepare("SELECT * FROM users WHERE username = 'admin'").get();
  if (legacyAdmin && verifyPassword('Admin@123', legacyAdmin.password_hash)) {
    const password = process.env.INITIAL_ADMIN_PASSWORD || randomToken(12);
    await db
      .prepare('UPDATE users SET password_hash = ?, must_change_password = 1 WHERE id = ?')
      .run(hashPassword(password), legacyAdmin.id);
    if (!process.env.INITIAL_ADMIN_PASSWORD) writeAdminPasswordFile(password);
  }
}

export { getSetting, setSetting };
