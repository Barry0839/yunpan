import mysql from 'mysql2/promise';

/**
 * MySQL 8.0 驱动：连接池 + mysql2/promise。
 * 写语句返回 OkPacket（insertId/affectedRows），映射为统一的 lastInsertRowid/changes；
 * 事务期间所有查询路由到同一连接（通过内部 txConn 状态）。
 */
export function createMysqlDriver(cfg) {
  const pool = mysql.createPool({
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
    database: cfg.database,
    connectionLimit: cfg.poolSize,
    charset: 'utf8mb4',
    ssl: cfg.ssl ? { rejectUnauthorized: false } : undefined,
    namedPlaceholders: false,
  });

  const isQuery = (sql) => /^\s*(SELECT|WITH|SHOW|DESCRIBE|EXPLAIN|VALUES|TABLE)/i.test(sql);
  let txConn = null;

  return {
    name: 'mysql',
    async query(sql, params = []) {
      const [result] = await (txConn || pool).query(sql, params);
      if (Array.isArray(result)) {
        return { rows: result, changes: 0, lastInsertRowid: undefined };
      }
      return {
        rows: [],
        changes: Number(result.affectedRows || 0),
        lastInsertRowid: result.insertId ? Number(result.insertId) : undefined,
      };
    },
    async exec(sql) {
      await (txConn || pool).query(sql);
    },
    async begin() {
      txConn = await pool.getConnection();
      await txConn.beginTransaction();
    },
    async commit() {
      try {
        await txConn.commit();
      } finally {
        txConn.release();
        txConn = null;
      }
    },
    async rollback() {
      try {
        await txConn.rollback();
      } finally {
        txConn.release();
        txConn = null;
      }
    },
    async tableColumns(table) {
      const [rows] = await pool.query(
        'SELECT COLUMN_NAME AS name FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ?',
        [table]
      );
      return rows.map((r) => r.name);
    },
    async close() {
      await pool.end();
    },
  };
}
