export const now = () => new Date().toISOString();

export function addDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

/** CSV 单元格转义：双引号包裹并把内部双引号翻倍，防止公式/分隔符注入 */
export function escapeCsv(value) {
  if (value === null || value === undefined) return '';
  const s = String(value);
  return `"${s.replace(/"/g, '""')}"`;
}

export function safeName(name) {
  return String(name || '')
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\.\./g, '_')
    .trim()
    .slice(0, 180);
}

export function extName(name) {
  const i = String(name).lastIndexOf('.');
  return i > 0 ? String(name).slice(i + 1).toLowerCase() : '';
}

export function toInt(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

/** 兼容中文文件名的 Content-Disposition */
export function contentDisposition(name, type = 'inline') {
  const encoded = encodeURIComponent(name);
  const ascii = String(name).replace(/[^\x20-\x7E]/g, '_').replace(/"/g, "'");
  return `${type}; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}

/**
 * 内联预览的安全 MIME 白名单。
 * 用户上传的 html / svg / xml / js 等主动内容一律降级为纯文本，
 * 避免在站点同源下被浏览器当作文档执行脚本。
 */
export function safeInlineMime(mime) {
  const type = String(mime || '').split(';')[0].trim().toLowerCase();
  if (type === 'application/pdf') return 'application/pdf';
  if (type.startsWith('image/') && type !== 'image/svg+xml') return type;
  if (type.startsWith('video/') || type.startsWith('audio/')) return type;
  return 'text/plain; charset=utf-8';
}
