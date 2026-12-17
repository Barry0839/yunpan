import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import {
  ROOT,
  DATA_DIR,
  APP_VERSION,
  HTTPS_PORT,
  HTTP_PORT,
  BEHIND_NGINX,
  BIND_HOST,
} from './config.js';
import { db, initDb, DB_DRIVER } from './db.js';
import { releaseObject } from './services/storage.js';
import { backfillMirror, reconcileMirror, migrateUserFolderNames } from './services/mirror.js';
import authRoutes from './routes/auth.js';
import fileRoutes from './routes/files.js';
import shareRoutes from './routes/shares.js';
import publicRoutes from './routes/public.js';
import recycleRoutes from './routes/recycle.js';
import adminRoutes from './routes/admin.js';
import deptFileRoutes from './routes/deptfiles.js';
import approvalRoutes from './routes/approvals.js';
import receivedRoutes from './routes/received.js';
import feedbackRoutes from './routes/feedback.js';
import { auth } from './middleware/auth.js';
import { httpsOptions } from './services/tls.js';

// 进程名固定为 yunpan：便于 ps/top 与 systemctl 直接识别服务，
// 否则默认会显示为 node，无法与其他 Node 进程区分。
process.title = 'yunpan';

const app = express();
app.disable('x-powered-by');
// Nginx 前置模式下信任一层代理，保证 req.ip / 协议判断取到真实客户端信息
if (BEHIND_NGINX) app.set('trust proxy', 1);
app.use(cors());
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  // HSTS 仅在 HTTPS 下由浏览器采纳；HTTP 跳转服务已在跳转响应中单独设置
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});
app.use(express.json({ limit: '2mb' })); // JSON 请求体上限，防止超大请求耗尽内存

// database 字段回显当前数据库驱动（sqlite / mysql / postgres），便于部署核对
app.get('/api/health', (req, res) =>
  res.json({ ok: true, version: APP_VERSION, database: DB_DRIVER, time: new Date().toISOString() })
);

app.use('/api/auth', authRoutes);
app.use('/api/public/shares', publicRoutes);
app.use('/api/files', auth, fileRoutes);
app.use('/api/shares', auth, shareRoutes);
app.use('/api/received-shares', auth, receivedRoutes);
app.use('/api/recycle', auth, recycleRoutes);
app.use('/api/admin', auth, adminRoutes);
// 部门管理员查看下属用户文件（只读）
app.use('/api/dept-files', auth, deptFileRoutes);
app.use('/api/approvals', auth, approvalRoutes);
// 意见反馈：非系统管理员提交，系统管理员汇总查看与回复
app.use('/api/feedback', auth, feedbackRoutes);

// 生产模式下托管前端构建产物；所有非 /api 路径回退到 index.html，支持前端路由刷新
const dist = path.join(ROOT, 'web', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use('/api', (req, res) => res.status(404).json({ code: 'NOT_FOUND', message: '接口不存在' }));

// 统一错误出口：上传超限返回 413，其余按业务状态码/500 返回，避免泄漏堆栈
app.use((err, req, res, next) => {
  console.error('[error]', err);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ code: 'FILE_TOO_LARGE', message: '文件超过服务端允许的最大体积' });
  }
  // express.json / express.raw 的限长错误统一提示为中文
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ code: 'PAYLOAD_TOO_LARGE', message: '请求体超过服务端允许的最大体积' });
  }
  const status = err.status || 500;
  res.status(status).json({
    code: err.code || 'INTERNAL_ERROR',
    message: err.message || '服务器内部错误',
  });
});

/**
 * 回收站到期自动清理：
 * 只挑选“已删除且父节点未删除/不存在”的根节点，避免同一棵子树被重复处理；
 * 随后递归删除整棵子树、释放对象引用并清理外链。
 */
async function sweepRecycle() {
  try {
    const row = await db.prepare("SELECT value FROM settings WHERE key = 'recycle_retention_days'").get();
    const days = row ? Number(row.value) : 30;
    const cutoff = new Date(Date.now() - days * 86400000).toISOString();
    const roots = await db
      .prepare(
        `SELECT * FROM nodes n WHERE n.deleted_at IS NOT NULL AND n.deleted_at < ?
           AND (n.parent_id IS NULL OR NOT EXISTS (
             SELECT 1 FROM nodes p WHERE p.id = n.parent_id AND p.deleted_at IS NOT NULL
           ))`
      )
      .all(cutoff);
    for (const root of roots) {
      const items = await db
        .prepare(
          `WITH RECURSIVE sub(id) AS (
             SELECT id FROM nodes WHERE id = ?
             UNION ALL SELECT n.id FROM nodes n JOIN sub ON n.parent_id = sub.id
           ) SELECT * FROM nodes WHERE id IN (SELECT id FROM sub)`
        )
        .all(root.id);
      for (const item of items) {
        if (item.type === 'file' && item.hash) await releaseObject(item.hash);
      }
      // 到期彻底清理：同时释放节点全部历史版本对象并删除版本记录
      const versionRows = db.prepare('SELECT hash FROM file_versions WHERE node_id = ?');
      const delVersions = db.prepare('DELETE FROM file_versions WHERE node_id = ?');
      for (const item of items) {
        for (const v of await versionRows.all(item.id)) {
          if (v.hash) await releaseObject(v.hash);
        }
        await delVersions.run(item.id);
      }
      const delShare = db.prepare('DELETE FROM share_links WHERE node_id = ?');
      for (const item of items) await delShare.run(item.id);
      const del = db.prepare('DELETE FROM nodes WHERE id = ?');
      for (const item of items) await del.run(item.id);
    }
    // 上传后未随反馈提交的孤儿附件：超过 24 小时释放对象并删除记录
    const orphanCutoff = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const orphans = await db
      .prepare('SELECT id, hash FROM feedback_attachments WHERE feedback_id IS NULL AND created_at < ?')
      .all(orphanCutoff);
    for (const item of orphans) {
      if (item.hash) await releaseObject(item.hash);
      await db.prepare('DELETE FROM feedback_attachments WHERE id = ?').run(item.id);
    }
  } catch (err) {
    console.error('[recycle-sweep]', err.message);
  }
}

function logAdminPasswordHint() {
  const pwdFile = path.join(DATA_DIR, 'initial-admin-password.txt');
  if (fs.existsSync(pwdFile)) {
    console.log(`管理员初始密码见 ${pwdFile}，首次登录后请立即修改密码并删除该文件`);
  }
}

/** 纯 HTTP 端口：301 跳转到 HTTPS（携带路径），并附 HSTS 头 */
function startHttpRedirect() {
  const redirector = express();
  redirector.disable('x-powered-by');
  redirector.use((req, res) => {
    const host = String(req.headers.host || '').replace(/:\d+$/, '');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.redirect(301, `https://${host}:${HTTPS_PORT}${req.originalUrl}`);
  });
  redirector.listen(HTTP_PORT, () => {
    console.log(
      `HTTP→HTTPS 跳转已启动: http://0.0.0.0:${HTTP_PORT} -> https://<host>:${HTTPS_PORT}`
    );
  });
}

/**
 * 启动流程：先按 config.json 选定的驱动初始化数据库结构与种子数据，
 * 再执行回收站清理与存储镜像校准，最后监听端口。
 * 数据库不可用时直接退出非零码，交由 systemd 拉起重试。
 */
async function main() {
  await initDb();
  console.log(`数据库已就绪（驱动: ${DB_DRIVER}）`);

  await sweepRecycle();
  setInterval(sweepRecycle, 6 * 3600 * 1000).unref();

  // 先把历史“用户名（拼音）”取名的用户文件夹迁移为工号命名，再补建/校准镜像
  try {
    const migrated = await migrateUserFolderNames();
    if (migrated > 0) console.log(`存储镜像用户目录迁移完成：重命名 ${migrated} 个为用户工号`);
  } catch (err) {
    console.error('[mirror] migrate user folders failed', err.message);
  }

  // 首次升级时，为存量文件补建“云盘路径 = 存储介质路径”的镜像
  try {
    const mirror = await backfillMirror();
    if (!mirror.skipped) {
      console.log(`存储镜像初始化完成：成功 ${mirror.linked} 个，失败 ${mirror.failed} 个`);
    }
    const removed = await reconcileMirror();
    if (removed > 0) console.log(`存储镜像校准完成：清理残留文件 ${removed} 个`);
  } catch (err) {
    console.error('[mirror] backfill failed', err.message);
  }

  const listenHost = BIND_HOST || undefined;
  // Nginx 前置时不启动自带 TLS 与 HTTP 跳转：证书/跳转/静态资源均由 Nginx 负责
  const tlsOptions = BEHIND_NGINX ? null : httpsOptions();
  if (BEHIND_NGINX) {
    app.listen(HTTPS_PORT, listenHost, () => {
      console.log(
        `企业云盘服务已启动（Nginx 反代，内部 HTTP）: http://${BIND_HOST || '127.0.0.1'}:${HTTPS_PORT}`
      );
      logAdminPasswordHint();
    });
  } else if (tlsOptions) {
    const server = https.createServer(tlsOptions, app);
    server.listen(HTTPS_PORT, listenHost, () => {
      console.log(`企业云盘服务已启动: https://localhost:${HTTPS_PORT}`);
      logAdminPasswordHint();
    });
    startHttpRedirect();
  } else {
    // 兜底：证书生成失败时仅 HTTP，保证服务可用但醒目告警
    console.warn('[https] 未找到证书且 openssl 生成失败，已回退到未加密 HTTP，请尽快配置正式证书');
    app.listen(HTTPS_PORT, listenHost, () => {
      console.log(`企业云盘服务已启动（未加密）: http://localhost:${HTTPS_PORT}`);
      logAdminPasswordHint();
    });
  }
}

main().catch((err) => {
  console.error('[startup] 服务启动失败:', err);
  process.exit(1);
});
