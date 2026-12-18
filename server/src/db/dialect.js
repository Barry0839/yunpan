/**
 * SQL 方言翻译层。
 * 设计约定：业务代码统一用 SQLite 语法与 ? 占位符书写 SQL（保持与既有代码一致），
 * 本模块在运行时按当前驱动把语句翻译为 MySQL 8.0 / PostgreSQL 14+ / 达梦 DM8 的等价写法。
 * 覆盖的差异点：
 *  - ? 占位符：PostgreSQL 需要 $1..$n；DM8 原生支持 ?
 *  - IS ?：MySQL 用 <=>，PostgreSQL 用 IS NOT DISTINCT FROM，DM8 用 NVL 比较（均支持 NULL 匹配）
 *  - INSERT OR IGNORE：MySQL 用 INSERT IGNORE；PostgreSQL 末尾追加 ON CONFLICT DO NOTHING；
 *    DM8 由驱动按普通 INSERT 执行并忽略唯一约束冲突
 *  - ON CONFLICT(key) DO UPDATE SET：MySQL 等价为 ON DUPLICATE KEY UPDATE；DM8 等价为 MERGE INTO
 *  - COLLATE NOCASE：MySQL 默认排序本就不区分大小写，直接去掉；PostgreSQL 用 LOWER() 对齐；DM8 去掉
 *  - LIKE 大小写语义：PostgreSQL 用 ILIKE 对齐 SQLite/MySQL 的不区分大小写搜索
 *  - 保留字：GROUPS 是 MySQL 8.0 保留字；settings 表的 key 列也是保留字，自动补反引号
 *  - 自增主键回填：PostgreSQL 的 INSERT 追加 RETURNING id，供 lastInsertRowid 回填
 */

/** 自增主键表清单：这些表的 INSERT 在 PostgreSQL 下追加 RETURNING id（对象/会话/设置表主键由业务生成，无需回填） */
const AUTO_PK_TABLES = new Set([
  'groups',
  'companies',
  'departments',
  'users',
  'storage_policies',
  'nodes',
  'share_links',
  'file_versions',
  'audit_logs',
]);

export function translateSql(sql, driver) {
  if (driver === 'sqlite') return sql;
  if (driver === 'dm') return translateDm(String(sql));
  let s = String(sql);

  // IS ?：SQLite 专有；等价改写后 NULL 参数同样能匹配（parent_id IS ? 场景）
  if (driver === 'mysql') {
    s = s.replace(/\bIS\s+\?/g, '<=> ?');
  } else {
    s = s.replace(/\bIS\s+\?/g, 'IS NOT DISTINCT FROM ?');
  }

  // INSERT OR IGNORE INTO：注意 PostgreSQL 的追加必须放在语句末尾（兼容 INSERT ... SELECT 形式）
  const hasInsertOrIgnore = /\bINSERT\s+OR\s+IGNORE\s+INTO\b/i.test(s);
  if (hasInsertOrIgnore) {
    if (driver === 'mysql') {
      s = s.replace(/\bINSERT\s+OR\s+IGNORE\s+INTO\b/gi, 'INSERT IGNORE INTO');
    } else {
      s = s.replace(/\bINSERT\s+OR\s+IGNORE\s+INTO\b/gi, 'INSERT INTO') + ' ON CONFLICT DO NOTHING';
    }
  }

  // COLLATE NOCASE：PostgreSQL 用 LOWER() 保持大小写不敏感排序，其余直接去掉
  if (driver === 'postgres') {
    s = s.replace(/\b(\w+)\s+COLLATE\s+NOCASE\b/gi, 'LOWER($1)');
    // 搜索语义对齐：SQLite/MySQL 的 LIKE 不区分大小写，PostgreSQL 用 ILIKE
    s = s.replace(/\bLIKE\b/g, 'ILIKE');
  } else {
    s = s.replace(/\s*\bCOLLATE\s+NOCASE\b/gi, '');
  }

  if (driver === 'mysql') {
    // 类型转换：MySQL 的 CAST 目标类型用 SIGNED，不接受 INTEGER
    s = s.replace(/\bCAST\s*\(([^()]*?)\s+AS\s+INTEGER\s*\)/gi, 'CAST($1 AS SIGNED)');
    // SQLite upsert → MySQL ON DUPLICATE KEY UPDATE（其后的 SET 子句两者语法一致）
    s = s.replace(
      /\bON\s+CONFLICT\s*\([^)]*\)\s+DO\s+UPDATE\s+SET\b/gi,
      'ON DUPLICATE KEY UPDATE'
    );
    // 保留字补引号：GROUPS 是 MySQL 8.0 保留字，出现在建表/引用位置时需反引号；
    // settings 的 key 列同样是保留字。key 只处理小写，避免误伤 "ON DUPLICATE KEY UPDATE"（大写 KEY）
    s = s.replace(
      /\b(INTO|FROM|UPDATE|JOIN|TABLE|REFERENCES|EXISTS)\s+groups\b/gi,
      (m, kw) => `${kw} \`groups\``
    );
    s = s.replace(/\bkey\b/g, '`key`');
  }

  // PostgreSQL：自增主键插入追加 RETURNING id，用于回填 lastInsertRowid
  if (driver === 'postgres') {
    const m = /^\s*INSERT\s+INTO\s+"?(\w+)"?/i.exec(s);
    if (m && AUTO_PK_TABLES.has(m[1].toLowerCase())) {
      s += ' RETURNING id';
    }
    // ? 占位符 → $1..$n（必须在所有含 ? 的改写完成之后执行）
    let i = 0;
    s = s.replace(/\?/g, () => `$${++i}`);
  }

  return s;
}

/** settings 表的 upsert 语句（业务里全部是键值对写入/自增，结构一致，可安全改写为 MERGE） */
const SETTINGS_UPSERT =
  /^\s*INSERT\s+INTO\s+settings\s*\(\s*key\s*,\s*value\s*\)\s*VALUES\s*\(([\s\S]+?)\)\s*ON\s+CONFLICT\s*\(\s*key\s*\)\s+DO\s+UPDATE\s+SET\s+value\s*=\s*([\s\S]+)$/i;

/**
 * 达梦 DM8 方言：DM 无 ON CONFLICT / IS NOT DISTINCT FROM / COLLATE NOCASE，
 * 统一改写为 DM 支持的写法；INSERT OR IGNORE 交由驱动忽略唯一约束冲突。
 */
function translateDm(sql) {
  let s = sql;
  // IS ?：用 NVL 兜底 NULL 匹配（业务中该写法只出现在数值型 id 列上）
  s = s.replace(/\b(\w+)\s+IS\s+\?/gi, 'NVL($1, -1) = NVL(?, -1)');
  // COLLATE NOCASE：DM 按库/列排序规则排序，去掉 SQLite 专用修饰
  s = s.replace(/\s*\bCOLLATE\s+NOCASE\b/gi, '');
  // 类型名对齐：DM 同时支持 INT/INTEGER，统一用 INT 减少歧义
  s = s.replace(/\bAS\s+INTEGER\b/gi, 'AS INT');

  const m = SETTINGS_UPSERT.exec(s);
  if (!m) return s;
  const vals = /^\s*([^,]+?)\s*,\s*([\s\S]+?)\s*$/.exec(m[1]);
  if (!vals) return s;
  const update = m[2]
    .trim()
    .replace(/\bexcluded\s*\.\s*value\b/gi, 's.v')
    .replace(/(?<![\w.])value\b/gi, 't.value');
  return (
    `MERGE INTO settings t USING (SELECT ${vals[1]} AS k, ${vals[2]} AS v FROM DUAL) s\n` +
    'ON (t.key = s.k)\n' +
    `WHEN MATCHED THEN UPDATE SET value = ${update}\n` +
    'WHEN NOT MATCHED THEN INSERT (key, value) VALUES (s.k, s.v)'
  );
}
