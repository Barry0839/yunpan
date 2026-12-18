/**
 * 达梦 DM8 驱动：基于官方 Node.js 驱动 dmdb（连接池）。
 * 与 MySQL / PostgreSQL 驱动保持同样的异步接口，业务代码无感。
 * 方言差异集中在本文件与 dialect.js：
 *  - 列名大小写：DM 默认大写，连接串设置 columnNameCase=lower，保证业务按小写字段取值
 *  - 结果行格式：dmdb 默认按数组返回，这里统一切换为对象格式
 *  - 自增主键：DM 用 IDENTITY，插入后用 IDENT_CURRENT('表名') 回填 lastInsertRowid；
 *    读标识值的语句与插入在同一连接、同一临界区内完成，避免同进程并发取到他人插入的标识
 *  - INSERT OR IGNORE：DM 无此语法，按普通 INSERT 执行并忽略唯一约束冲突
 *  - 事务：dmdb 默认自动提交，事务内的语句显式传 autoCommit=false，结束时 commit/rollback
 */

/** 自增主键表：这些表的 INSERT 需要回填 lastInsertRowid */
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
  'feedback',
  'feedback_attachments',
]);

let dmdbModule;
async function loadDmdb() {
  if (!dmdbModule) {
    dmdbModule = import('dmdb').then((m) => m.default || m);
  }
  return dmdbModule;
}

export function createDmDriver(cfg) {
  let poolPromise = null;
  let txConn = null;
  // 插入 + 读标识值的串行临界区（单进程内保证回填的 id 就是本次插入生成的）
  let idChain = Promise.resolve();
  function withIdLock(fn) {
    const run = idChain.then(fn, fn);
    idChain = run.then(
      () => undefined,
      () => undefined
    );
    return run;
  }

  async function getPool() {
    if (!poolPromise) {
      poolPromise = (async () => {
        const dmdb = await loadDmdb();
        dmdb.outFormat = dmdb.OUT_FORMAT_OBJECT;
        const query = new URLSearchParams({ columnNameCase: 'lower', autoCommit: 'true' });
        // DM 的 database 即登录模式（schema）；留空则使用账号默认模式
        if (cfg.database) query.set('schema', cfg.database);
        const connectString =
          `dm://${encodeURIComponent(cfg.user)}:${encodeURIComponent(cfg.password)}` +
          `@${cfg.host}:${cfg.port}?${query.toString()}`;
        return dmdb.createPool({ connectString, poolMax: cfg.poolSize || 10 });
      })().catch((err) => {
        poolPromise = null;
        throw err;
      });
    }
    return poolPromise;
  }

  async function acquire() {
    if (txConn) return { conn: txConn, own: false };
    const pool = await getPool();
    return { conn: await pool.getConnection(), own: true };
  }

  function insertTable(sql) {
    const m = /^\s*INSERT\s+INTO\s+"?(\w+)"?/i.exec(sql);
    if (!m) return null;
    const table = m[1].toLowerCase();
    return AUTO_PK_TABLES.has(table) ? table : null;
  }

  return {
    name: 'dm',
    async query(sql, params = []) {
      const { conn, own } = await acquire();
      const table = insertTable(sql);
      const ignoreDup = /^\s*INSERT\s+OR\s+IGNORE\s+INTO\b/i.test(sql);
      const stmt = ignoreDup ? sql.replace(/^\s*INSERT\s+OR\s+IGNORE\s+INTO\b/i, 'INSERT INTO') : sql;
      try {
        const run = async () => {
          let res;
          try {
            res = await conn.execute(stmt, params, { autoCommit: own });
          } catch (err) {
            // 唯一约束冲突：INSERT OR IGNORE 语义下视为成功（影响行数 0）
            if (ignoreDup && /唯一|unique|duplicate|违反/i.test(String(err?.message || err))) {
              res = { rows: [], rowsAffected: 0 };
            } else {
              throw err;
            }
          }
          const rows = res.rows || [];
          let lastInsertRowid;
          if (table) {
            // 表名来自上方白名单，直接内联，避免 DM 对函数参数绑定支持不一致
            const idRes = await conn.execute(
              `SELECT IDENT_CURRENT('${table.toUpperCase()}') AS id FROM DUAL`,
              [],
              { autoCommit: own }
            );
            const idRow = (idRes.rows || [])[0];
            if (idRow) lastInsertRowid = Number(idRow.id);
          }
          return { rows, changes: res.rowsAffected ?? 0, lastInsertRowid };
        };
        return table ? await withIdLock(run) : await run();
      } finally {
        if (own) {
          try {
            await conn.close();
          } catch {
            /* 连接释放失败时忽略，连接池会自动回收 */
          }
        }
      }
    },
    async exec(sql) {
      const { conn, own } = await acquire();
      try {
        await conn.execute(sql, [], { autoCommit: own });
      } finally {
        if (own) {
          try {
            await conn.close();
          } catch {
            /* 忽略释放异常 */
          }
        }
      }
    },
    async begin() {
      txConn = await (await getPool()).getConnection();
    },
    async commit() {
      if (!txConn) return;
      try {
        await txConn.commit();
      } finally {
        await txConn.close();
        txConn = null;
      }
    },
    async rollback() {
      if (!txConn) return;
      try {
        await txConn.rollback();
      } finally {
        await txConn.close();
        txConn = null;
      }
    },
    async tableColumns(table) {
      const pool = await getPool();
      const conn = await pool.getConnection();
      try {
        const res = await conn.execute(
          'SELECT COLUMN_NAME AS name FROM USER_TAB_COLUMNS WHERE TABLE_NAME = ?',
          [String(table).toUpperCase()],
          { autoCommit: true }
        );
        return (res.rows || []).map((r) => String(r.name).toLowerCase());
      } finally {
        await conn.close();
      }
    },
    async close() {
      const pool = await poolPromise;
      if (pool) await pool.close(0);
    },
  };
}
