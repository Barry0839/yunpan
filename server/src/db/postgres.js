import pg from 'pg';

/**
 * PostgreSQL 14+ 驱动：连接池 + pg。
 * - int8(BIGINT) 默认返回字符串，统一转为 Number（本系统数值均在 2^53 安全范围内）
 * - INSERT ... RETURNING id 的行由 query() 映射为 lastInsertRowid
 * - 事务期间所有查询路由到同一客户端（通过内部 txClient 状态）
 */
export function createPostgresDriver(cfg) {
  pg.types.setTypeParser(pg.types.builtins.INT8, (v) => (v === null ? null : Number(v)));

  const pool = new pg.Pool({
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
    database: cfg.database,
    max: cfg.poolSize,
    ssl: cfg.ssl ? { rejectUnauthorized: false } : undefined,
  });

  let txClient = null;
  const conn = () => txClient || pool;

  return {
    name: 'postgres',
    async query(sql, params = []) {
      const res = await conn().query(sql, params);
      const rows = res.rows || [];
      let lastInsertRowid;
      if (rows.length && rows[0].id !== undefined && /^\s*INSERT/i.test(sql)) {
        lastInsertRowid = Number(rows[0].id);
      }
      return { rows, changes: res.rowCount || 0, lastInsertRowid };
    },
    async exec(sql) {
      await conn().query(sql);
    },
    async begin() {
      txClient = await pool.connect();
      await txClient.query('BEGIN');
    },
    async commit() {
      try {
        await txClient.query('COMMIT');
      } finally {
        txClient.release();
        txClient = null;
      }
    },
    async rollback() {
      try {
        await txClient.query('ROLLBACK');
      } finally {
        txClient.release();
        txClient = null;
      }
    },
    async tableColumns(table) {
      const res = await pool.query(
        "SELECT column_name AS name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1",
        [table]
      );
      return res.rows.map((r) => r.name);
    },
    async close() {
      await pool.end();
    },
  };
}
