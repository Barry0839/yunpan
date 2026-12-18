import { DB_CONFIG } from '../config.js';
import { translateSql } from './dialect.js';
import { createSqliteDriver } from './sqlite.js';
import { createMysqlDriver } from './mysql.js';
import { createPostgresDriver } from './postgres.js';
import { createDmDriver } from './dm.js';

/**
 * 统一数据库访问层（异步 API）。
 * 业务代码只依赖本对象：
 *   await db.prepare(sql).get(params)   → 首行或 undefined
 *   await db.prepare(sql).all(params)   → 行数组
 *   await db.prepare(sql).run(params)   → { changes, lastInsertRowid }
 *   await db.exec(sql)                  → DDL / 多语句脚本
 *   await db.tx(async () => { ... })    → 事务（内部语句同连接同事务）
 * SQL 统一按 SQLite 语法书写，发送前经 dialect.translateSql 翻译为目标方言；
 * 语句翻译结果按 SQL 文本缓存，避免重复正则开销。
 */
const impl =
  DB_CONFIG.driver === 'mysql'
    ? createMysqlDriver(DB_CONFIG)
    : DB_CONFIG.driver === 'postgres'
      ? createPostgresDriver(DB_CONFIG)
      : DB_CONFIG.driver === 'dm'
        ? createDmDriver(DB_CONFIG)
        : createSqliteDriver(DB_CONFIG);

const translated = new Map();
function toDialect(sql) {
  let cached = translated.get(sql);
  if (!cached) {
    cached = translateSql(sql, impl.name);
    translated.set(sql, cached);
  }
  return cached;
}

export const db = {
  driver: impl.name,
  config: DB_CONFIG,

  prepare(sql) {
    const target = () => toDialect(sql);
    return {
      get: async (...params) => (await impl.query(target(), params)).rows[0],
      all: async (...params) => (await impl.query(target(), params)).rows,
      run: async (...params) => {
        const res = await impl.query(target(), params);
        return { changes: res.changes, lastInsertRowid: res.lastInsertRowid };
      },
    };
  },

  exec(sql) {
    return impl.exec(toDialect(sql));
  },

  /**
   * 事务：同一函数内的所有语句走同一连接。
   * 不支持嵌套事务——嵌套调用时直接在当前事务内执行。
   */
  async tx(fn) {
    if (impl.name !== 'sqlite' && impl._txActive) {
      return fn(db);
    }
    if (impl.name === 'sqlite') {
      // node:sqlite 为单连接实现，直接用 BEGIN/COMMIT 包裹即可
      await impl.begin();
      try {
        const result = await fn(db);
        await impl.commit();
        return result;
      } catch (err) {
        try {
          await impl.rollback();
        } catch {
          /* 连接已失效时忽略回滚错误 */
        }
        throw err;
      }
    }
    impl._txActive = true;
    try {
      await impl.begin();
      const result = await fn(db);
      await impl.commit();
      return result;
    } catch (err) {
      try {
        await impl.rollback();
      } catch {
        /* 连接已失效时忽略回滚错误 */
      }
      throw err;
    } finally {
      impl._txActive = false;
    }
  },

  tableColumns(table) {
    return impl.tableColumns(table);
  },

  close() {
    return impl.close();
  },
};
