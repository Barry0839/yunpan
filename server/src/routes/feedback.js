import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express, { Router } from 'express';
import mime from 'mime-types';
import { db } from '../db.js';
import { DATA_DIR } from '../config.js';
import { clientIp, requireRole } from '../middleware/auth.js';
import { audit } from '../services/audit.js';
import { defaultPolicy, storeObject, objectPath, releaseObject } from '../services/storage.js';
import { now, safeName, toInt, contentDisposition, safeInlineMime } from '../utils/misc.js';
import { ah } from '../utils/async.js';

const router = Router();

/** 反馈正文与回复的最大长度（字符数） */
const MAX_TEXT = 2000;
/** 单个附件上限 20MB，每条反馈最多 5 个附件 */
const MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024;
const MAX_ATTACHMENTS = 5;
const TMP_DIR = path.join(DATA_DIR, 'tmp', 'feedback');

/** 提交与查看自己的反馈：除系统管理员（R1）外的所有角色 */
const submitterOnly = requireRole('R2', 'R3', 'R4');
/** 汇总查看与回复：仅系统管理员 */
const adminOnly = requireRole('R1');

function serialize(row, attachments) {
  return {
    id: row.id,
    content: row.content,
    status: row.status,
    reply: row.reply || null,
    repliedByName: row.replied_by_name || null,
    repliedAt: row.replied_at || null,
    submitter: {
      id: row.user_id,
      displayName: row.display_name,
      employeeNo: row.employee_no || null,
      department: row.department || null,
      companyName: row.company_name || null,
    },
    attachments: attachments.map((a) => ({
      id: a.id,
      name: a.name,
      size: a.size,
      mime: a.mime || null,
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** 一次查出本页反馈的全部附件，避免逐条查询造成 N+1 */
async function loadAttachments(ids) {
  const map = new Map();
  if (!ids.length) return map;
  const rows = await db
    .prepare(
      `SELECT * FROM feedback_attachments WHERE feedback_id IN (${ids.map(() => '?').join(',')}) ORDER BY id`
    )
    .all(...ids);
  for (const row of rows) {
    if (!map.has(row.feedback_id)) map.set(row.feedback_id, []);
    map.get(row.feedback_id).push(row);
  }
  return map;
}

/**
 * 附件上传：请求体为文件原始二进制，文件名通过 name 查询参数传递。
 * 落库后 feedback_id 为空，提交反馈时再绑定；未绑定的孤儿附件由定时任务回收。
 */
router.post(
  '/attachments',
  submitterOnly,
  express.raw({ type: () => true, limit: MAX_ATTACHMENT_BYTES }),
  ah(async (req, res) => {
    const body = req.body;
    if (!Buffer.isBuffer(body) || body.length === 0) {
      return res.status(400).json({ code: 'EMPTY_FILE', message: '附件内容为空' });
    }
    const name = safeName(req.query.name) || '未命名附件';
    // 限制同一用户未提交的附件数量，避免反复上传但从不提交而占用存储
    const pending = (
      await db
        .prepare('SELECT COUNT(*) AS c FROM feedback_attachments WHERE owner_id = ? AND feedback_id IS NULL')
        .get(req.user.id)
    ).c;
    if (Number(pending) >= MAX_ATTACHMENTS) {
      return res.status(409).json({ code: 'TOO_MANY_PENDING', message: '待提交附件过多，请先提交当前反馈' });
    }
    const policy = await defaultPolicy();
    if (!policy) {
      return res.status(503).json({ code: 'NO_POLICY', message: '存储策略不可用，请联系管理员' });
    }
    fs.mkdirSync(TMP_DIR, { recursive: true });
    const tmp = path.join(TMP_DIR, `${crypto.randomUUID()}.part`);
    fs.writeFileSync(tmp, body);
    try {
      const hash = crypto.createHash('sha256').update(body).digest('hex');
      await storeObject(tmp, hash, body.length, policy);
      const mimeType =
        mime.lookup(name) || String(req.headers['content-type'] || '').split(';')[0] ||
        'application/octet-stream';
      const ins = await db
        .prepare(
          `INSERT INTO feedback_attachments (owner_id, feedback_id, name, size, mime, hash, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(req.user.id, null, name, body.length, mimeType, hash, now());
      res.json({ id: Number(ins.lastInsertRowid), name, size: body.length, mime: mimeType });
    } finally {
      fs.rmSync(tmp, { force: true });
    }
  })
);

/** 撤销尚未提交的附件：仅本人、且未绑定到反馈时可删除，并释放对象引用 */
router.delete(
  '/attachments/:id',
  submitterOnly,
  ah(async (req, res) => {
    const row = await db
      .prepare('SELECT * FROM feedback_attachments WHERE id = ? AND owner_id = ?')
      .get(toInt(req.params.id), req.user.id);
    if (!row || row.feedback_id !== null) {
      return res.status(404).json({ code: 'NOT_FOUND', message: '附件不存在' });
    }
    await db.prepare('DELETE FROM feedback_attachments WHERE id = ?').run(row.id);
    if (row.hash) await releaseObject(row.hash);
    res.json({ ok: true });
  })
);

/** 提交反馈：公司/部门/姓名/工号一律取自登录态，前端无法伪造 */
router.post(
  '/',
  submitterOnly,
  ah(async (req, res) => {
    const content = String((req.body && req.body.content) || '').trim();
    if (!content) {
      return res.status(400).json({ code: 'CONTENT_REQUIRED', message: '请填写反馈内容' });
    }
    if (content.length > MAX_TEXT) {
      return res.status(400).json({ code: 'CONTENT_TOO_LONG', message: `反馈内容不能超过 ${MAX_TEXT} 字` });
    }
    const rawIds = Array.isArray(req.body?.attachmentIds) ? req.body.attachmentIds : [];
    const ids = [...new Set(rawIds.map((v) => toInt(v)).filter((v) => v > 0))];
    if (ids.length > MAX_ATTACHMENTS) {
      return res.status(400).json({ code: 'TOO_MANY_ATTACHMENTS', message: `最多上传 ${MAX_ATTACHMENTS} 个附件` });
    }
    // 只允许绑定本人上传且尚未绑定到其他反馈的附件，防止越权引用他人附件
    let attachments = [];
    if (ids.length) {
      attachments = await db
        .prepare(
          `SELECT * FROM feedback_attachments
           WHERE id IN (${ids.map(() => '?').join(',')}) AND owner_id = ? AND feedback_id IS NULL`
        )
        .all(...ids, req.user.id);
      if (attachments.length !== ids.length) {
        return res.status(400).json({ code: 'INVALID_ATTACHMENT', message: '附件已失效，请重新上传' });
      }
    }
    const ts = now();
    const feedbackId = await db.tx(async () => {
      const ins = await db
        .prepare(
          `INSERT INTO feedback
             (user_id, company_name, department, display_name, employee_no, content, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)`
        )
        .run(
          req.user.id,
          req.user.company_name || null,
          req.user.department || null,
          req.user.display_name,
          req.user.employee_no || null,
          content,
          ts,
          ts
        );
      const id = Number(ins.lastInsertRowid);
      for (const item of attachments) {
        await db
          .prepare('UPDATE feedback_attachments SET feedback_id = ? WHERE id = ? AND feedback_id IS NULL')
          .run(id, item.id);
      }
      return id;
    });
    await audit(req.user, 'feedback.create', 'feedback', feedbackId, { attachments: attachments.length }, clientIp(req));
    res.json({ id: feedbackId });
  })
);

/** 我的反馈：仅返回本人提交的记录，含管理员回复 */
router.get(
  '/mine',
  submitterOnly,
  ah(async (req, res) => {
    const rows = await db
      .prepare('SELECT * FROM feedback WHERE user_id = ? ORDER BY id DESC LIMIT 100')
      .all(req.user.id);
    const attachments = await loadAttachments(rows.map((r) => r.id));
    res.json({ items: rows.map((row) => serialize(row, attachments.get(row.id) || [])) });
  })
);

/** 系统管理员汇总列表：按状态筛选并分页 */
router.get(
  '/',
  adminOnly,
  ah(async (req, res) => {
    const status = String(req.query.status || 'pending');
    const where = [];
    const params = [];
    if (status === 'pending' || status === 'replied') {
      where.push('status = ?');
      params.push(status);
    }
    const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = (await db.prepare(`SELECT COUNT(*) AS c FROM feedback ${clause}`).get(...params)).c;
    const pendingCount = (
      await db.prepare("SELECT COUNT(*) AS c FROM feedback WHERE status = 'pending'").get()
    ).c;
    const page = Math.max(1, toInt(req.query.page, 1));
    const pageSize = Math.min(100, Math.max(1, toInt(req.query.pageSize, 20)));
    const rows = await db
      .prepare(`SELECT * FROM feedback ${clause} ORDER BY id DESC LIMIT ? OFFSET ?`)
      .all(...params, pageSize, (page - 1) * pageSize);
    const attachments = await loadAttachments(rows.map((r) => r.id));
    res.json({
      total,
      page,
      pageSize,
      pendingCount,
      items: rows.map((row) => serialize(row, attachments.get(row.id) || [])),
    });
  })
);

/** 处理回复：仅系统管理员；可对同一条反馈更新回复内容 */
router.post(
  '/:id/reply',
  adminOnly,
  ah(async (req, res) => {
    const id = toInt(req.params.id);
    const row = await db.prepare('SELECT * FROM feedback WHERE id = ?').get(id);
    if (!row) {
      return res.status(404).json({ code: 'NOT_FOUND', message: '反馈不存在' });
    }
    const reply = String((req.body && req.body.reply) || '').trim();
    if (!reply) {
      return res.status(400).json({ code: 'REPLY_REQUIRED', message: '请填写回复内容' });
    }
    if (reply.length > MAX_TEXT) {
      return res.status(400).json({ code: 'REPLY_TOO_LONG', message: `回复内容不能超过 ${MAX_TEXT} 字` });
    }
    const ts = now();
    await db
      .prepare(
        "UPDATE feedback SET reply = ?, status = 'replied', replied_by = ?, replied_by_name = ?, replied_at = ?, updated_at = ? WHERE id = ?"
      )
      .run(reply, req.user.id, req.user.display_name, ts, ts, id);
    await audit(req.user, 'feedback.reply', 'feedback', id, { submitterId: row.user_id }, clientIp(req));
    res.json({ ok: true });
  })
);

/**
 * 附件下载/预览：提交人本人或系统管理员可访问。
 * 图片、PDF 等可 inline 预览；其余主动内容（html/svg 等）统一降级为纯文本，避免同源 XSS。
 */
router.get(
  '/attachments/:id/download',
  ah(async (req, res) => {
    const row = await db.prepare('SELECT * FROM feedback_attachments WHERE id = ?').get(toInt(req.params.id));
    if (!row) {
      return res.status(404).json({ code: 'NOT_FOUND', message: '附件不存在' });
    }
    if (req.user.role !== 'R1' && row.owner_id !== req.user.id) {
      return res.status(404).json({ code: 'NOT_FOUND', message: '附件不存在' });
    }
    const object = await db.prepare('SELECT * FROM objects WHERE hash = ?').get(row.hash);
    const full = object ? await objectPath(object) : null;
    if (!full || !fs.existsSync(full)) {
      return res.status(404).json({ code: 'OBJECT_MISSING', message: '附件数据不存在' });
    }
    const inline = String(req.query.inline || '') === '1';
    if (inline) {
      const original = row.mime || 'application/octet-stream';
      const preview = safeInlineMime(original);
      res.setHeader('Content-Type', preview);
      res.setHeader('Content-Disposition', contentDisposition(row.name, 'inline'));
      if (preview !== original) res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      fs.createReadStream(full).pipe(res);
      return;
    }
    res.download(full, row.name);
  })
);

export default router;
