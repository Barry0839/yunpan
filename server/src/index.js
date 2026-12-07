import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import { PORT, ROOT, DATA_DIR, APP_VERSION } from './config.js';
import { db } from './db.js';
import { releaseObject } from './services/storage.js';
import { backfillMirror, reconcileMirror, migrateUserFolderNames } from './services/mirror.js';
import authRoutes from './routes/auth.js';
import fileRoutes from './routes/files.js';
import shareRoutes from './routes/shares.js';
import publicRoutes from './routes/public.js';
import recycleRoutes from './routes/recycle.js';
import adminRoutes from './routes/admin.js';
import deptFileRoutes from './routes/deptfiles.js';
import { auth } from './middleware/auth.js';

// 进程名固定为 yunpan：便于 ps/top 与 systemctl 直接识别服务，
// 否则默认会显示为 node，无法与其他 Node 进程区分。
process.title = 'yunpan';

const app = express();
app.disable('x-powered-by');
app.use(cors());
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});
app.use(express.json({ limit: '2mb' })); // JSON 请求体上限，防止超大请求耗尽内存

app.get('/api/health', (req, res) =>
  res.json({ ok: true, version: APP_VERSION, time: new Date().toISOString() })
);

app.use('/api/auth', authRoutes);
app.use('/api/public/shares', publicRoutes);
app.use('/api/files', auth, fileRoutes);
app.use('/api/shares', auth, shareRoutes);
app.use('/api/recycle', auth, recycleRoutes);
app.use('/api/admin', auth, adminRoutes);
// 部门管理员查看下属用户文件（只读）
app.use('/api/dept-files', auth, deptFileRoutes);

/**
 * 回收站到期自动清理：
 * 只挑选“已删除且父节点未删除/不存在”的根节点，避免同一棵子树被重复处理；
 * 随后递归删除整棵子树、释放对象引用并清理外链。
 */
function sweepRecycle() {
  try {
    const row = db.prepare("SELECT value FROM settings WHERE key = 'recycle_retention_days'").get();
    const days = row ? Number(row.value) : 30;
    const cutoff = new Date(Date.now() - days * 86400000).toISOString();
    const roots = db
      .prepare(
        `SELECT * FROM nodes n WHERE n.deleted_at IS NOT NULL AND n.deleted_at < ?
           AND (n.parent_id IS NULL OR NOT EXISTS (
             SELECT 1 FROM nodes p WHERE p.id = n.parent_id AND p.deleted_at IS NOT NULL
           ))`
      )
      .all(cutoff);
    for (const root of roots) {
      const items = db
        .prepare(
          `WITH RECURSIVE sub(id) AS (
             SELECT id FROM nodes WHERE id = ?
             UNION ALL SELECT n.id FROM nodes n JOIN sub ON n.parent_id = sub.id
           ) SELECT * FROM nodes WHERE id IN (SELECT id FROM sub)`
        )
        .all(root.id);
      for (const item of items) {
        if (item.type === 'file' && item.hash) releaseObject(item.hash);
      }
      const delShare = db.prepare('DELETE FROM share_links WHERE node_id = ?');
      for (const item of items) delShare.run(item.id);
      const del = db.prepare('DELETE FROM nodes WHERE id = ?');
      for (const item of items) del.run(item.id);
    }
  } catch (err) {
    console.error('[recycle-sweep]', err.message);
  }
}
sweepRecycle();
setInterval(sweepRecycle, 6 * 3600 * 1000).unref();

// 先把历史“用户名（拼音）”取名的用户文件夹迁移为工号命名，再补建/校准镜像
try {
  const migrated = migrateUserFolderNames();
  if (migrated > 0) console.log(`存储镜像用户目录迁移完成：重命名 ${migrated} 个为用户工号`);
} catch (err) {
  console.error('[mirror] migrate user folders failed', err.message);
}

// 首次升级时，为存量文件补建“云盘路径 = 存储介质路径”的镜像
try {
  const mirror = backfillMirror();
  if (!mirror.skipped) {
    console.log(`存储镜像初始化完成：成功 ${mirror.linked} 个，失败 ${mirror.failed} 个`);
  }
  const removed = reconcileMirror();
  if (removed > 0) console.log(`存储镜像校准完成：清理残留文件 ${removed} 个`);
} catch (err) {
  console.error('[mirror] backfill failed', err.message);
}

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
  const status = err.status || 500;
  res.status(status).json({
    code: err.code || 'INTERNAL_ERROR',
    message: err.message || '服务器内部错误',
  });
});

app.listen(PORT, () => {
  console.log(`企业云盘服务已启动: http://localhost:${PORT}`);
  const pwdFile = path.join(DATA_DIR, 'initial-admin-password.txt');
  if (fs.existsSync(pwdFile)) {
    console.log(`管理员初始密码见 ${pwdFile}，首次登录后请立即修改密码并删除该文件`);
  }
});
