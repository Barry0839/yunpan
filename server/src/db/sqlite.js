import { DatabaseSync } from 'node:sqlite';

/**
 * SQLite 驱动：node:sqlite 的同步 API 包装为统一异步接口。
 * query() 按语句类型分流：查询语句用 .all() 取行，写语句用 .run() 取 changes/lastInsertRowid。
 */
export function createSqliteDriver({ file }) {
  const conn = new DatabaseSync(file);
  conn.exec('PRAGMA journal_mode = WAL');
  conn.exec('PRAGMA foreign_keys = ON');

  const isQuery = (sql) => /^\s*(SELECT|WITH|PRAGMA|VALUES|TABLE|EXPLAIN)/i.test(sql);

  return {
    name: 'sqlite',
    async query(sql, params = []) {
      if (isQuery(sql)) {
        return { rows: conn.prepare(sql).all(...params), changes: 0, lastInsertRowid: undefined };
      }
      const res = conn.prepare(sql).run(...params);
      return {
        rows: [],
        changes: Number(res.changes || 0),
        lastInsertRowid: res.lastInsertRowid !== undefined ? Number(res.lastInsertRowid) : undefined,
      };
    },
    async exec(sql) {
      conn.exec(sql);
    },
    async begin() {
      conn.exec('BEGIN IMMEDIATE');
    },
    async commit() {
      conn.exec('COMMIT');
    },
    async rollback() {
      conn.exec('ROLLBACK');
    },
    async tableColumns(table) {
      return conn
        .prepare(`PRAGMA table_info(${table})`)
        .all()
        .map((c) => c.name);
    },
    async close() {
      conn.close();
    },
  };
}
