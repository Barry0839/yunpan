/**
 * Express 4 不会自动捕获 async 处理器抛出的异常，
 * 该包装器把 Promise 拒绝统一转交给 next(err)，由全局错误中间件兜底返回。
 */
export const ah = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
