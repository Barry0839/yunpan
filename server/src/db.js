import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { DB_FILE, DATA_DIR, GB, STORAGE_DIR } from './config.js';
import { hashPassword, verifyPassword, randomToken } from './utils/password.js';
import { now, addDays } from './utils/misc.js';

export const db = new DatabaseSync(DB_FILE);

const ADMIN_PASSWORD_FILE = path.join(DATA_DIR, 'initial-admin-password.txt');

/** 首次启动随机生成的管理员密码写入受保护文件，控制台不回显密码 */
function writeAdminPasswordFile(password) {
  fs.writeFileSync(ADMIN_PASSWORD_FILE, `${password}\n`, { mode: 0o600 });
}

db.exec(`
-- WAL 提升并发读写性能；外键约束保证节点/用户/策略之间不会出现悬空引用
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- 用户组：配额、单文件上限与外部能力（外链/WebDAV）按组统一控制
CREATE TABLE IF NOT EXISTS groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  quota_bytes INTEGER NOT NULL,
  single_file_limit_bytes INTEGER NOT NULL,
  allow_external_share INTEGER NOT NULL DEFAULT 1,
  allow_webdav INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

-- 公司主体：用户归属公司仅可从该表选择，不允许手工录入
CREATE TABLE IF NOT EXISTS companies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
);

-- 部门：用户部门仅可从该表选择；users.department 存部门名，便于按名称联表展示
CREATE TABLE IF NOT EXISTS departments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'R3',
  group_id INTEGER NOT NULL REFERENCES groups(id),
  company_id INTEGER REFERENCES companies(id),
  department TEXT,
  -- 工号：5 位字符串，全局递增且创建后不可修改
  employee_no TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  must_change_password INTEGER NOT NULL DEFAULT 0,
  token_version INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  last_login_at TEXT
);

CREATE TABLE IF NOT EXISTS storage_policies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  driver TEXT NOT NULL DEFAULT 'local',
  root_path TEXT NOT NULL,
  access_base TEXT,
  capacity_bytes INTEGER NOT NULL DEFAULT 0,
  is_default INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'enabled',
  created_at TEXT NOT NULL
);

-- 内容对象表：hash 为主键，多个文件节点可共享同一对象（去重），ref_count 记录引用数
CREATE TABLE IF NOT EXISTS objects (
  hash TEXT PRIMARY KEY,
  size INTEGER NOT NULL,
  ref_count INTEGER NOT NULL DEFAULT 1,
  object_key TEXT NOT NULL,
  policy_id INTEGER NOT NULL REFERENCES storage_policies(id),
  created_at TEXT NOT NULL
);

-- 云盘节点：文件夹与文件共用一张表；deleted_at 非空表示在回收站（软删除）
CREATE TABLE IF NOT EXISTS nodes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_id INTEGER NOT NULL REFERENCES users(id),
  parent_id INTEGER,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  size INTEGER NOT NULL DEFAULT 0,
  mime TEXT,
  hash TEXT,
  policy_id INTEGER,
  shareable INTEGER NOT NULL DEFAULT 1,
  deleted_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_nodes_owner_parent ON nodes(owner_id, parent_id);
CREATE INDEX IF NOT EXISTS idx_nodes_deleted ON nodes(deleted_at);

CREATE TABLE IF NOT EXISTS share_links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL UNIQUE,
  node_id INTEGER NOT NULL REFERENCES nodes(id),
  creator_id INTEGER NOT NULL REFERENCES users(id),
  password_hash TEXT,
  expire_at TEXT,
  max_downloads INTEGER,
  download_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id INTEGER,
  actor_name TEXT,
  action TEXT NOT NULL,
  target_type TEXT,
  target_id TEXT,
  detail TEXT,
  ip TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_time ON audit_logs(created_at);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`);

// 存量库迁移：为老版本用户表补充令牌版本列（用于登出/改密后吊销 JWT）
const userColumns = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
if (!userColumns.includes('token_version')) {
  db.exec('ALTER TABLE users ADD COLUMN token_version INTEGER NOT NULL DEFAULT 0');
}

// 工号迁移：老库补 employee_no 列，并按用户 id 顺序为存量账号分配 00001 起的工号
if (!userColumns.includes('employee_no')) {
  db.exec('ALTER TABLE users ADD COLUMN employee_no TEXT');
  const existing = db.prepare('SELECT id FROM users ORDER BY id').all();
  const assign = db.prepare('UPDATE users SET employee_no = ? WHERE id = ?');
  let n = 0;
  for (const row of existing) {
    n += 1;
    assign.run(String(n).padStart(5, '0'), row.id);
  }
  // 记录当前最大工号，后续新增用户在此基础上递增
  db.prepare(
    "INSERT INTO settings (key, value) VALUES ('employee_no_seq', ?) ON CONFLICT(key) DO UPDATE SET value = ?"
  ).run(String(n), String(n));
}

// 公司迁移：老库补 company_id 列
if (!userColumns.includes('company_id')) {
  db.exec('ALTER TABLE users ADD COLUMN company_id INTEGER');
}

// 保证至少存在一个默认公司，并把未归属公司的存量用户归入默认公司
let defaultCompanyId = db.prepare('SELECT id FROM companies ORDER BY id LIMIT 1').get();
if (!defaultCompanyId) {
  const ins = db.prepare('INSERT INTO companies (name, created_at) VALUES (?, ?)').run('总公司', now());
  defaultCompanyId = { id: Number(ins.lastInsertRowid) };
}
db.prepare('UPDATE users SET company_id = ? WHERE company_id IS NULL').run(defaultCompanyId.id);
// 把存量用户里已有的部门名抽取到 departments 表，实现“仅支持选择”的部门来源
db.prepare(
  `INSERT OR IGNORE INTO departments (name, created_at)
   SELECT DISTINCT department, ? FROM users WHERE department IS NOT NULL AND department != ''`
).run(now());
// 工号列补齐后再建唯一索引（老库需先 ALTER 才能建索引，否则启动报错）
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_employee_no ON users(employee_no)');
// 若工号计数器尚未初始化，以当前用户数兜底（新建库走 seed()，正常不会到这里）
const seqRow = db.prepare("SELECT value FROM settings WHERE key = 'employee_no_seq'").get();
if (!seqRow) {
  const c = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  db.prepare("INSERT INTO settings (key, value) VALUES ('employee_no_seq', ?)").run(String(c));
}

// 存储策略迁移：SMB/CIFS 网络共享所需的地址、共享名、凭据字段
const policyColumns = db.prepare('PRAGMA table_info(storage_policies)').all().map((c) => c.name);
const policyMigrations = [
  ['smb_host', 'TEXT'],
  ['smb_share', 'TEXT'],
  ['smb_subpath', 'TEXT'],
  ['smb_username', 'TEXT'],
  ['smb_password_enc', 'TEXT'],
];
for (const [column, type] of policyMigrations) {
  if (!policyColumns.includes(column)) {
    db.exec(`ALTER TABLE storage_policies ADD COLUMN ${column} ${type}`);
  }
}

const DEFAULT_SETTINGS = {
  share_default_expire_days: '7',
  share_max_expire_days: '30',
  recycle_retention_days: '30',
  site_name: '企业云盘',
};

function getSetting(key, fallback) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : fallback;
}

for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
  const exists = db.prepare('SELECT 1 AS x FROM settings WHERE key = ?').get(key);
  if (!exists) db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run(key, value);
}

function insertNode(ownerId, parentId, name, type, opts = {}) {
  const ts = opts.createdAt || now();
  const res = db
    .prepare(
      `INSERT INTO nodes (owner_id, parent_id, name, type, size, mime, hash, policy_id, shareable, deleted_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`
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
      ts
    );
  return Number(res.lastInsertRowid);
}

function seedFile(ownerId, parentId, name, content, mime, policy) {
  // 内置样例文件同样走“内容哈希 + 引用计数”，与真实上传保持一致
  const buf = Buffer.from(content, 'utf8');
  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  const existing = db.prepare('SELECT * FROM objects WHERE hash = ?').get(hash);
  if (existing) {
    db.prepare('UPDATE objects SET ref_count = ref_count + 1 WHERE hash = ?').run(hash);
  } else {
    const key = `objects/${hash.slice(0, 2)}/${hash}`;
    const full = path.join(policy.root_path, key);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, buf);
    db.prepare(
      'INSERT INTO objects (hash, size, ref_count, object_key, policy_id, created_at) VALUES (?, ?, 1, ?, ?, ?)'
    ).run(hash, buf.length, key, policy.id, now());
  }
  return insertNode(ownerId, parentId, name, 'file', {
    size: buf.length,
    mime,
    hash,
    policyId: policy.id,
  });
}

function seed() {
  // 仅在空库时初始化演示数据，避免覆盖生产数据
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (userCount > 0) return;

  const ts = now();
  const groupStandard = Number(
    db
      .prepare(
        'INSERT INTO groups (name, quota_bytes, single_file_limit_bytes, allow_external_share, allow_webdav, created_at) VALUES (?, ?, ?, 1, 1, ?)'
      )
      .run('标准员工组', 15 * GB, 2 * GB, ts).lastInsertRowid
  );
  const groupDesign = Number(
    db
      .prepare(
        'INSERT INTO groups (name, quota_bytes, single_file_limit_bytes, allow_external_share, allow_webdav, created_at) VALUES (?, ?, ?, 1, 1, ?)'
      )
      .run('设计部组', 30 * GB, 5 * GB, ts).lastInsertRowid
  );
  const groupAdminDept = Number(
    db
      .prepare(
        'INSERT INTO groups (name, quota_bytes, single_file_limit_bytes, allow_external_share, allow_webdav, created_at) VALUES (?, ?, ?, 1, 1, ?)'
      )
      .run('行政部组', 15 * GB, 2 * GB, ts).lastInsertRowid
  );

  const policyId = Number(
    db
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
      ).lastInsertRowid
  );

  const policy = db.prepare('SELECT * FROM storage_policies WHERE id = ?').get(policyId);
  fs.mkdirSync(policy.root_path, { recursive: true });

  // 演示账号的工号从 00001 起按创建顺序递增
  let employeeSeq = 0;
  const nextEmployeeNo = () => {
    employeeSeq += 1;
    return String(employeeSeq).padStart(5, '0');
  };
  const mkUser = (username, displayName, role, groupId, department, mustChange, password = 'User@123') => {
    const res = db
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
  const adminId = mkUser('admin', '系统管理员', 'R1', groupStandard, '信息中心', true, adminPassword);
  if (!process.env.INITIAL_ADMIN_PASSWORD) writeAdminPasswordFile(adminPassword);
  const wangwuId = mkUser('wangwu', '王五', 'R2', groupDesign, '设计部', false);
  const zhangsanId = mkUser('zhangsan', '张三', 'R3', groupDesign, '设计部', true);
  const lisiId = mkUser('lisi', '李四', 'R3', groupAdminDept, '行政部', true);
  const sunqiId = mkUser('sunqi', '孙七', 'R3', groupAdminDept, '行政部', false);

  // 张三：产品设计资料
  const designFolder = insertNode(zhangsanId, null, '产品设计稿', 'folder');
  seedFile(
    zhangsanId,
    designFolder,
    '品牌视觉规范.md',
    `# 品牌视觉规范\n\n## 主色\n- 企业蓝 #2563EB\n- 辅助灰 #64748B\n\n## 字体\n- 中文：思源黑体\n- 数字：Inter\n\n## 使用要求\n所有对外物料需保持 24px 安全边距。\n`,
    'text/markdown',
    policy
  );
  seedFile(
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

  const docFolder = insertNode(zhangsanId, null, '项目文档', 'folder');
  seedFile(
    zhangsanId,
    docFolder,
    '云盘使用指南.md',
    `# 企业云盘使用指南\n\n1. 登录后进入「我的文件」，可上传、下载、新建文件夹。\n2. 选择文件右侧「分享」可生成外链，支持有效期、提取码与下载次数限制。\n3. 删除的文件进入回收站，保留 30 天，可还原或彻底删除。\n4. 管理员可在「管理」中维护用户、用户组与存储策略。\n\n> 提示：切换默认存储策略只影响新文件，存量文件位置不变。\n`,
    'text/markdown',
    policy
  );
  seedFile(
    zhangsanId,
    docFolder,
    '试点验收清单.md',
    `# 500 人试点验收清单\n\n- AC-01 员工端管理入口隔离\n- AC-02 部门管理员边界\n- AC-03 账号冻结生效\n- AC-04 权限变更留痕\n- AC-05 审计筛选导出\n- AC-06 容量告警（80% / 95%）\n- AC-07 外链策略生效\n- AC-08 新增存储策略\n- AC-09 新策略读写可用\n- AC-10 默认策略切换边界\n- AC-11 扩容操作留痕\n- AC-12 容量统计与阈值\n`,
    'text/markdown',
    policy
  );

  // 李四：行政资料
  const adminFolder = insertNode(lisiId, null, '行政制度', 'folder');
  seedFile(
    lisiId,
    adminFolder,
    '员工手册.md',
    `# 员工手册（2026 版）\n\n## 一、办公规范\n工作时间为 9:00 - 18:00。\n\n## 二、数据安全\n公司资料统一存放在企业云盘，禁止使用个人网盘传输内部文件。\n\n## 三、账号管理\n离职前须完成文件移交，账号由管理员注销。\n`,
    'text/markdown',
    policy
  );
  seedFile(
    lisiId,
    null,
    '会议室预订表.md',
    `# 会议室预订\n\n| 时间 | 会议室 | 预订人 |\n| --- | --- | --- |\n| 周一 10:00 | A301 | 李四 |\n| 周三 14:00 | B202 | 张三 |\n`,
    'text/markdown',
    policy
  );

  // 外链样例
  const guideNode = db.prepare('SELECT * FROM nodes WHERE owner_id = ? AND name = ?').get(zhangsanId, '云盘使用指南.md');
  const brandNode = db.prepare('SELECT * FROM nodes WHERE owner_id = ? AND name = ?').get(zhangsanId, '品牌视觉规范.md');
  db.prepare(
    `INSERT INTO share_links (token, node_id, creator_id, password_hash, expire_at, max_downloads, download_count, status, created_at)
     VALUES (?, ?, ?, ?, ?, 100, 3, 'active', ?)`
  ).run('demo123456', guideNode.id, zhangsanId, hashPassword('1234'), addDays(7), ts);
  db.prepare(
    `INSERT INTO share_links (token, node_id, creator_id, password_hash, expire_at, max_downloads, download_count, status, created_at)
     VALUES (?, ?, ?, NULL, ?, NULL, 12, 'active', ?)`
  ).run('demo654321', brandNode.id, zhangsanId, addDays(20), ts);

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
    db.prepare(
      'INSERT INTO audit_logs (actor_id, actor_name, action, target_type, target_id, detail, ip, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(adminId, '系统管理员', action, targetType, targetId, JSON.stringify(detail), ip, t);
  }

  // 冻结示例账号
  db.prepare('UPDATE users SET status = ? WHERE id = ?').run('frozen', sunqiId);

  // 记录已用工号，后续通过管理端新建用户时在此基础上递增
  db.prepare(
    "INSERT INTO settings (key, value) VALUES ('employee_no_seq', ?) ON CONFLICT(key) DO UPDATE SET value = ?"
  ).run(String(employeeSeq), String(employeeSeq));
}

seed();

// 兼容存量部署：管理员仍在使用历史固定口令时强制轮换，并置为首次登录改密
const legacyAdmin = db.prepare("SELECT * FROM users WHERE username = 'admin'").get();
if (legacyAdmin && verifyPassword('Admin@123', legacyAdmin.password_hash)) {
  const password = process.env.INITIAL_ADMIN_PASSWORD || randomToken(12);
  db.prepare('UPDATE users SET password_hash = ?, must_change_password = 1 WHERE id = ?').run(
    hashPassword(password),
    legacyAdmin.id
  );
  if (!process.env.INITIAL_ADMIN_PASSWORD) writeAdminPasswordFile(password);
}
