/**
 * SQL 方言翻译层。
 * 设计约定：业务代码统一用 SQLite 语法与 ? 占位符书写 SQL（保持与既有代码一致），
 * 本模块在运行时按当前驱动把语句翻译为 MySQL 8.0 / PostgreSQL 14+ 的等价写法。
 * 覆盖的差异点：
 *  - ? 占位符：PostgreSQL 需要 $1..$n
 *  - IS ?：MySQL 用 <=>，PostgreSQL 用 IS NOT DISTINCT FROM（均支持 NULL 匹配）
 *  - INSERT OR IGNORE：MySQL 用 INSERT IGNORE；PostgreSQL 末尾追加 ON CONFLICT DO NOTHING
 *  - ON CONFLICT(key) DO UPDATE SET：MySQL 等价为 ON DUPLICATE KEY UPDATE（SET 子句语法一致）
 *  - COLLATE NOCASE：MySQL 默认排序本就不区分大小写，直接去掉；PostgreSQL 用 LOWER() 对齐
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
