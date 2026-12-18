import { db } from './db/index.js';
import { now } from './utils/misc.js';

/**
 * 数据库结构层：四方言（SQLite / MySQL 8.0 / PostgreSQL 14+ / 达梦 DM8）的建表、补列与存量数据迁移。
 * - 全新库：按当前方言直接建完整表结构（含全部迁移列）
 * - 旧库升级：CREATE IF NOT EXISTS 跳过 → ensureColumn 补列 → 存量数据回填
 * MySQL 特有约束的处理：TEXT 列不能带默认值（用 VARCHAR 代替）；
 * DM8 的处理：自增主键用 IDENTITY，TEXT 统一落成 VARCHAR（DM 的 TEXT 是 CLOB，无法直接比较/排序）；
 * GROUPS / key 等保留字统一由 db/dialect.js 补反引号，本文件保持标准写法。
 */

const INDEXES = [
  { table: 'nodes', name: 'idx_nodes_owner_parent', cols: 'owner_id, parent_id' },
  { table: 'nodes', name: 'idx_nodes_deleted', cols: 'deleted_at' },
  { table: 'file_versions', name: 'idx_file_versions_node', cols: 'node_id, version_no' },
  { table: 'upload_sessions', name: 'idx_upload_sessions_owner', cols: 'owner_id, fingerprint' },
  { table: 'audit_logs', name: 'idx_audit_time', cols: 'created_at' },
  { table: 'feedback', name: 'idx_feedback_status', cols: 'status, id' },
  { table: 'feedback', name: 'idx_feedback_user', cols: 'user_id' },
  { table: 'feedback_attachments', name: 'idx_feedback_attachments_feedback', cols: 'feedback_id' },
  { table: 'feedback_attachments', name: 'idx_feedback_attachments_owner', cols: 'owner_id, feedback_id' },
];

/** 按方言构建完整建表语句列表 */
function buildDdl(driver) {
  const pk =
    driver === 'sqlite'
      ? 'INTEGER PRIMARY KEY AUTOINCREMENT'
      : driver === 'mysql'
        ? 'INT AUTO_INCREMENT PRIMARY KEY'
        : driver === 'dm'
          ? 'BIGINT IDENTITY(1,1) PRIMARY KEY'
          : 'BIGSERIAL PRIMARY KEY';
  const int = driver === 'sqlite' ? 'INTEGER' : 'INT';
  const big = driver === 'sqlite' ? 'INTEGER' : 'BIGINT';
  const flag =
    driver === 'sqlite'
      ? 'INTEGER'
      : driver === 'mysql' || driver === 'dm'
        ? 'TINYINT'
        : 'SMALLINT';
  const vc = (n) => (driver === 'mysql' || driver === 'dm' ? `VARCHAR(${n})` : 'TEXT');

  const ddl = [
    // 用户组：配额、单文件上限与操作权限（分享/下载/WebDAV）按组统一控制
    `CREATE TABLE IF NOT EXISTS groups (
      id ${pk},
      name ${vc(190)} NOT NULL UNIQUE,
      quota_bytes ${big} NOT NULL,
      single_file_limit_bytes ${big} NOT NULL,
      allow_external_share ${flag} NOT NULL DEFAULT 1,
      allow_download ${flag} NOT NULL DEFAULT 1,
      allow_webdav ${flag} NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    )`,
    // 公司主体：用户归属公司仅可从该表选择
    `CREATE TABLE IF NOT EXISTS companies (
      id ${pk},
      name ${vc(190)} NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    )`,
    // 部门：隶属某公司（company_id），用户部门仅可从该表选择
    `CREATE TABLE IF NOT EXISTS departments (
      id ${pk},
      name ${vc(190)} NOT NULL UNIQUE,
      company_id ${int} REFERENCES companies(id),
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS users (
      id ${pk},
      username ${vc(190)} NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      display_name ${vc(190)} NOT NULL,
      role ${vc(8)} NOT NULL DEFAULT 'R3',
      group_id ${int} NOT NULL REFERENCES groups(id),
      company_id ${int},
      department TEXT,
      employee_no ${vc(32)},
      status ${vc(16)} NOT NULL DEFAULT 'active',
      must_change_password ${flag} NOT NULL DEFAULT 0,
      token_version ${int} NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      last_login_at TEXT,
      last_login_ip TEXT,
      last_login_ua TEXT,
      failed_login_attempts ${int} NOT NULL DEFAULT 0,
      locked_until TEXT,
      personal_quota_bytes ${big} NOT NULL DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS storage_policies (
      id ${pk},
      name ${vc(190)} NOT NULL UNIQUE,
      driver ${vc(16)} NOT NULL DEFAULT 'local',
      root_path TEXT NOT NULL,
      access_base TEXT,
      capacity_bytes ${big} NOT NULL DEFAULT 0,
      is_default ${flag} NOT NULL DEFAULT 0,
      status ${vc(16)} NOT NULL DEFAULT 'enabled',
      created_at TEXT NOT NULL,
      smb_host TEXT,
      smb_share TEXT,
      smb_subpath TEXT,
      smb_username TEXT,
      smb_password_enc TEXT
    )`,
    // 内容对象表：hash 为主键，多个文件节点共享同一对象（去重），ref_count 记录引用数
    `CREATE TABLE IF NOT EXISTS objects (
      hash ${vc(64)} PRIMARY KEY,
      size ${big} NOT NULL,
      ref_count ${int} NOT NULL DEFAULT 1,
      object_key TEXT NOT NULL,
      policy_id ${int} NOT NULL REFERENCES storage_policies(id),
      created_at TEXT NOT NULL
    )`,
    // 云盘节点：文件夹与文件共用一张表；deleted_at 非空表示在回收站（软删除）
    `CREATE TABLE IF NOT EXISTS nodes (
      id ${pk},
      owner_id ${int} NOT NULL REFERENCES users(id),
      parent_id ${int},
      name TEXT NOT NULL,
      type ${vc(16)} NOT NULL,
      size ${big} NOT NULL DEFAULT 0,
      mime TEXT,
      hash ${vc(64)},
      policy_id ${int},
      shareable ${flag} NOT NULL DEFAULT 1,
      deleted_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      space ${vc(16)} NOT NULL DEFAULT 'normal',
      encrypted ${flag} NOT NULL DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS share_links (
      id ${pk},
      token ${vc(64)} NOT NULL UNIQUE,
      node_id ${int} NOT NULL REFERENCES nodes(id),
      creator_id ${int} NOT NULL REFERENCES users(id),
      password_hash TEXT,
      password_plain TEXT,
      target_type ${vc(16)},
      target_user_id ${int},
      target_department ${vc(190)},
      approval_status ${vc(16)} NOT NULL DEFAULT 'approved',
      approver_id ${int},
      approved_at TEXT,
      reject_reason TEXT,
      expire_at TEXT,
      max_downloads ${int},
      download_count ${int} NOT NULL DEFAULT 0,
      status ${vc(16)} NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL
    )`,
    // 文件历史版本：每次“上传新版本/恢复版本”前把当前内容快照为一行
    `CREATE TABLE IF NOT EXISTS file_versions (
      id ${pk},
      node_id ${int} NOT NULL REFERENCES nodes(id),
      version_no ${int} NOT NULL,
      hash ${vc(64)} NOT NULL,
      size ${big} NOT NULL,
      mime TEXT,
      policy_id ${int},
      uploader_id ${int},
      created_at TEXT NOT NULL
    )`,
    // 分片上传会话：记录未完成上传的元数据，支持断点续传
    `CREATE TABLE IF NOT EXISTS upload_sessions (
      id ${vc(64)} PRIMARY KEY,
      owner_id ${int} NOT NULL REFERENCES users(id),
      parent_id ${int},
      node_id ${int},
      name TEXT NOT NULL,
      size ${big} NOT NULL,
      chunk_size ${int} NOT NULL,
      total_chunks ${int} NOT NULL,
      fingerprint ${vc(128)} NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS audit_logs (
      id ${pk},
      actor_id ${int},
      actor_name TEXT,
      action ${vc(128)} NOT NULL,
      target_type ${vc(32)},
      target_id ${vc(64)},
      detail TEXT,
      ip ${vc(64)},
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS settings (
      key ${vc(190)} PRIMARY KEY,
      value TEXT NOT NULL
    )`,
    // 意见反馈：由非系统管理员提交，提交时把公司/部门/姓名/工号快照落库，
    // 避免用户资料后续变更导致历史反馈的归属信息失真
    `CREATE TABLE IF NOT EXISTS feedback (
      id ${pk},
      user_id ${int} NOT NULL REFERENCES users(id),
      company_name ${vc(190)},
      department ${vc(190)},
      display_name ${vc(190)} NOT NULL,
      employee_no ${vc(32)},
      content TEXT NOT NULL,
      status ${vc(16)} NOT NULL DEFAULT 'pending',
      reply TEXT,
      replied_by ${int},
      replied_by_name ${vc(190)},
      replied_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    // 反馈附件：先上传（feedback_id 为空）再随提交绑定到反馈；未提交的孤儿附件由定时任务清理
    `CREATE TABLE IF NOT EXISTS feedback_attachments (
      id ${pk},
      owner_id ${int} NOT NULL REFERENCES users(id),
      feedback_id ${int},
      name TEXT NOT NULL,
      size ${big} NOT NULL,
      mime TEXT,
      hash ${vc(64)} NOT NULL,
      created_at TEXT NOT NULL
    )`,
  ];
  // DM 的 TEXT 实为 CLOB，不能参与 = / LIKE / ORDER BY，统一落成 VARCHAR(4000)
  return driver === 'dm' ? ddl.map((sql) => sql.replace(/\bTEXT\b/g, 'VARCHAR(4000)')) : ddl;
}

/**
 * 旧库补列定义：值为字符串表示三方言通用；值为对象表示按方言给出（MySQL 的 TEXT 不能带默认值）。
 * employee_no / share_links 定向分享列不在此处：它们的补列与数据回填绑定，见 migrateData。
 */
const EXTRA_COLUMNS = {
  groups: {
    allow_download: {
      sqlite: 'allow_download INTEGER NOT NULL DEFAULT 1',
      mysql: 'allow_download TINYINT NOT NULL DEFAULT 1',
      postgres: 'allow_download SMALLINT NOT NULL DEFAULT 1',
    },
  },
  users: {
    token_version: {
      sqlite: 'token_version INTEGER NOT NULL DEFAULT 0',
      mysql: 'token_version INT NOT NULL DEFAULT 0',
      postgres: 'token_version INTEGER NOT NULL DEFAULT 0',
    },
    company_id: {
      sqlite: 'company_id INTEGER',
      mysql: 'company_id INT',
      postgres: 'company_id INTEGER',
    },
    last_login_ip: 'last_login_ip TEXT',
    last_login_ua: 'last_login_ua TEXT',
    failed_login_attempts: {
      sqlite: 'failed_login_attempts INTEGER NOT NULL DEFAULT 0',
      mysql: 'failed_login_attempts INT NOT NULL DEFAULT 0',
      postgres: 'failed_login_attempts INTEGER NOT NULL DEFAULT 0',
    },
    locked_until: 'locked_until TEXT',
    personal_quota_bytes: {
      sqlite: 'personal_quota_bytes INTEGER NOT NULL DEFAULT 0',
      mysql: 'personal_quota_bytes BIGINT NOT NULL DEFAULT 0',
      postgres: 'personal_quota_bytes BIGINT NOT NULL DEFAULT 0',
    },
  },
  nodes: {
    space: {
      sqlite: "space TEXT NOT NULL DEFAULT 'normal'",
      mysql: "space VARCHAR(16) NOT NULL DEFAULT 'normal'",
      postgres: "space TEXT NOT NULL DEFAULT 'normal'",
    },
    encrypted: {
      sqlite: 'encrypted INTEGER NOT NULL DEFAULT 0',
      mysql: 'encrypted TINYINT NOT NULL DEFAULT 0',
      postgres: 'encrypted SMALLINT NOT NULL DEFAULT 0',
    },
  },
  share_links: {
    password_plain: 'password_plain TEXT',
  },
  departments: {
    company_id: {
      sqlite: 'company_id INTEGER',
      mysql: 'company_id INT',
      postgres: 'company_id INTEGER',
    },
  },
  storage_policies: {
    smb_host: 'smb_host TEXT',
    smb_share: 'smb_share TEXT',
    smb_subpath: 'smb_subpath TEXT',
    smb_username: 'smb_username TEXT',
    smb_password_enc: 'smb_password_enc TEXT',
  },
};

async function ensureColumn(table, column, def) {
  const cols = await db.tableColumns(table);
  if (cols.includes(column)) return;
  const raw = typeof def === 'string' ? def : def[db.driver] || def.postgres;
  // DM 沿用 PostgreSQL 的片段，仅把 TEXT/INTEGER 换成 DM 下可比较、可排序的类型
  const fragment =
    db.driver === 'dm'
      ? raw.replace(/\bTEXT\b/g, 'VARCHAR(4000)').replace(/\bINTEGER\b/g, 'INT')
      : raw;
  await db.exec(`ALTER TABLE ${table} ADD COLUMN ${fragment}`);
}

/** 建索引：MySQL 8.0 / DM8 不支持 CREATE INDEX IF NOT EXISTS，改查数据字典 */
async function ensureIndex(table, name, unique, cols) {
  if (db.driver === 'mysql') {
    const row = await db
      .prepare(
        'SELECT 1 AS x FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = ? AND index_name = ? LIMIT 1'
      )
      .get(table, name);
    if (!row) await db.exec(`CREATE ${unique ? 'UNIQUE ' : ''}INDEX ${name} ON ${table}(${cols})`);
  } else if (db.driver === 'dm') {
    const row = await db
      .prepare('SELECT 1 AS x FROM USER_INDEXES WHERE INDEX_NAME = ?')
      .get(name.toUpperCase());
    if (!row) await db.exec(`CREATE ${unique ? 'UNIQUE ' : ''}INDEX ${name} ON ${table}(${cols})`);
  } else {
    await db.exec(`CREATE ${unique ? 'UNIQUE ' : ''}INDEX IF NOT EXISTS ${name} ON ${table}(${cols})`);
  }
}

const DEFAULT_SETTINGS = {
  share_default_expire_days: '7',
  share_max_expire_days: '30',
  recycle_retention_days: '30',
  site_name: '企业云盘',
};

async function seedDefaultSettings() {
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    const exists = await db.prepare('SELECT 1 AS x FROM settings WHERE key = ?').get(key);
    if (!exists) await db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run(key, value);
  }
}

async function migrateData() {
  // 保证至少存在一个默认公司，并把未归属公司的存量用户归入默认公司
  let defaultCompany = await db.prepare('SELECT id FROM companies ORDER BY id LIMIT 1').get();
  if (!defaultCompany) {
    const ins = await db
      .prepare('INSERT INTO companies (name, created_at) VALUES (?, ?)')
      .run('总公司', now());
    defaultCompany = { id: Number(ins.lastInsertRowid) };
  }
  await db.prepare('UPDATE users SET company_id = ? WHERE company_id IS NULL').run(defaultCompany.id);
  await db
    .prepare('UPDATE departments SET company_id = ? WHERE company_id IS NULL')
    .run(defaultCompany.id);

  // 把存量用户里已有的部门名抽取到 departments 表（按用户所属公司归属）
  await db
    .prepare(
      `INSERT OR IGNORE INTO departments (name, company_id, created_at)
       SELECT DISTINCT department, company_id, ? FROM users
       WHERE department IS NOT NULL AND department != '' AND company_id IS NOT NULL`
    )
    .run(now());

  // 用户组改名（历史库）：与种子数据保持一致；若新名称已存在则跳过，避免 name 唯一约束冲突
  for (const [oldName, newName] of [
    ['标准员工组', '管理部组'],
    ['设计部组', '研发组'],
  ]) {
    const taken = await db.prepare('SELECT 1 AS x FROM groups WHERE name = ?').get(newName);
    if (!taken) {
      await db.prepare('UPDATE groups SET name = ? WHERE name = ?').run(newName, oldName);
    }
  }

  // 工号迁移：老库补 employee_no 列，并按用户 id 顺序为存量账号分配 00001 起的工号
  const userColumns = await db.tableColumns('users');
  if (!userColumns.includes('employee_no')) {
    await db.exec(
      `ALTER TABLE users ADD COLUMN employee_no ${db.driver === 'sqlite' ? 'TEXT' : 'VARCHAR(32)'}`
    );
    const existing = await db.prepare('SELECT id FROM users ORDER BY id').all();
    let n = 0;
    for (const row of existing) {
      n += 1;
      await db.prepare('UPDATE users SET employee_no = ? WHERE id = ?').run(String(n).padStart(5, '0'), row.id);
    }
    await db
      .prepare(
        "INSERT INTO settings (key, value) VALUES ('employee_no_seq', ?) ON CONFLICT(key) DO UPDATE SET value = ?"
      )
      .run(String(n), String(n));
  }
  // 工号唯一索引（老库需先补列才能建索引）
  await ensureIndex('users', 'idx_users_employee_no', true, 'employee_no');
  // 若工号计数器尚未初始化，以当前用户数兜底（新建库走 seed()，正常不会到这里）
  const seqRow = await db.prepare("SELECT value FROM settings WHERE key = 'employee_no_seq'").get();
  if (!seqRow) {
    const c = (await db.prepare('SELECT COUNT(*) AS c FROM users').get()).c;
    await db.prepare("INSERT INTO settings (key, value) VALUES ('employee_no_seq', ?)").run(String(c));
  }

  // 定向分享迁移：老库补分享对象与审批字段；历史公开外链升级后统一停用
  const shareColumns = await db.tableColumns('share_links');
  if (!shareColumns.includes('target_type')) {
    const textCol = db.driver === 'dm' ? 'VARCHAR(4000)' : 'TEXT';
    const targetDept = db.driver === 'mysql' || db.driver === 'dm' ? 'VARCHAR(190)' : 'TEXT';
    const approval =
      db.driver === 'mysql' || db.driver === 'dm'
        ? "VARCHAR(16) NOT NULL DEFAULT 'approved'"
        : "TEXT NOT NULL DEFAULT 'approved'";
    await db.exec(`ALTER TABLE share_links ADD COLUMN target_type VARCHAR(32)`);
    await db.exec('ALTER TABLE share_links ADD COLUMN target_user_id INTEGER');
    await db.exec(`ALTER TABLE share_links ADD COLUMN target_department ${targetDept}`);
    await db.exec(`ALTER TABLE share_links ADD COLUMN approval_status ${approval}`);
    await db.exec('ALTER TABLE share_links ADD COLUMN approver_id INTEGER');
    await db.exec(`ALTER TABLE share_links ADD COLUMN approved_at ${textCol}`);
    await db.exec(`ALTER TABLE share_links ADD COLUMN reject_reason ${textCol}`);
    await db.exec("UPDATE share_links SET status = 'disabled'");
  }
}

/** 初始化数据库结构：建表 → 补列 → 基础索引 → 存量数据迁移 → 默认设置 */
export async function initSchema() {
  for (const stmt of buildDdl(db.driver)) {
    await db.exec(stmt);
  }
  for (const [table, columns] of Object.entries(EXTRA_COLUMNS)) {
    for (const [column, def] of Object.entries(columns)) {
      await ensureColumn(table, column, def);
    }
  }
  for (const idx of INDEXES) {
    await ensureIndex(idx.table, idx.name, false, idx.cols);
  }
  await migrateData();
  await seedDefaultSettings();
}
