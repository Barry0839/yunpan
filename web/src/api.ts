import axios from 'axios';
import { extractFileKeyFromHeader, isLegacyCipherHeader, keyToFragment } from './crypto';

// 统一的 Axios 实例：自动附带 JWT，避免每个页面重复处理鉴权头
export const api = axios.create({ baseURL: '/api', timeout: 120000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('yunpan_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    // 登录接口的 401 由登录页自行提示；其他接口 401 说明令牌失效，统一清理并回登录页
    if (error?.response?.status === 401 && !String(error.config?.url || '').includes('/auth/login')) {
      localStorage.removeItem('yunpan_token');
      if (!location.pathname.startsWith('/login') && !location.pathname.startsWith('/s/')) {
        location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

/** 将后端错误转换为可展示文案，优先使用服务端 code 对应的 message */
export function errMsg(error: any): string {
  return error?.response?.data?.message || error?.message || '操作失败，请稍后重试';
}

/**
 * 复制文本到剪贴板。
 * navigator.clipboard 仅在 HTTPS 或 localhost 等安全上下文可用；
 * 内网通过 http://IP:端口 访问时必须回退到 textarea + execCommand。
 */
export async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* 继续尝试兼容方案 */
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.top = '-1000px';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

export interface SessionUser {
  id: number;
  username: string;
  displayName: string;
  role: 'R1' | 'R2' | 'R3' | 'R4';
  department: string | null;
  employeeNo: string | null;
  companyId: number | null;
  companyName: string | null;
  status: string;
  groupId: number;
  groupName: string;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
}

export interface Usage {
  used: number;
  quota: number;
  ratio: number;
  warning: boolean;
  limit: boolean;
}

export interface Session {
  user: SessionUser;
  usage: Usage;
  /** 个人空间独立配额；quota 为 0 表示管理员未分配 */
  personal?: Usage;
  group: {
    id: number;
    name: string;
    quotaBytes: number;
    singleFileLimitBytes: number;
    allowShare: boolean;
    allowDownload: boolean;
  };
  sharePolicy?: {
    defaultExpireDays: number;
    maxExpireDays: number;
  };
}

export interface FileNode {
  id: number;
  parentId: number | null;
  name: string;
  type: 'file' | 'folder';
  size: number;
  mime: string | null;
  shareable: boolean;
  createdAt: string;
  updatedAt: string;
  /** normal=我的文件；personal=个人空间（仅本人可见，可临时分享） */
  space?: 'normal' | 'personal';
  /** 1/true 表示内容为客户端加密密文，需本机个人空间密钥解密 */
  encrypted?: boolean;
}

export const ROLE_LABEL: Record<string, string> = {
  R1: '系统管理员',
  R2: '部门管理员',
  R3: '普通员工',
  R4: '外部协作者',
};

export const ROLE_COLOR: Record<string, string> = {
  R1: 'red',
  R2: 'orange',
  R3: 'blue',
  R4: 'purple',
};

export const AUDIT_LABELS: Record<string, string> = {
  'auth.login': '登录',
  'auth.logout': '退出登录',
  'auth.change_password': '修改密码',
  'file.upload': '上传文件',
  'file.download': '下载文件',
  'file.preview': '预览文件',
  'file.dept_download': '部门文件下载',
  'file.mkdir': '新建文件夹',
  'file.rename': '重命名',
  'file.move': '移动文件',
  'file.delete': '删除文件',
  'file.restore': '还原文件',
  'file.purge': '彻底删除',
  'file.purge_all': '清空回收站',
  'file.shareable': '调整外链开关',
  'file.new_version': '上传新版本',
  'file.restore_version': '恢复历史版本',
  'share.create': '创建分享',
  'share.view': '打开分享页',
  'share.preview': '预览分享文件',
  'share.download': '下载分享文件',
  'share.disable': '取消分享',
  'share.approve': '通过分享审批',
  'share.reject': '驳回分享审批',
  'user.create': '创建用户',
  'user.update': '更新用户',
  'user.freeze': '冻结账号',
  'user.unfreeze': '解冻账号',
  'user.reset_password': '重置密码',
  'group.create': '创建用户组',
  'group.update': '更新用户组',
  'policy.create': '新增存储策略',
  'policy.default': '切换默认策略',
  'policy.disable': '停用存储策略',
  'policy.enable': '启用存储策略',
  'settings.update': '修改系统设置',
  'feedback.create': '提交意见反馈',
  'feedback.reply': '回复意见反馈',
};

/** 字节数格式化：小于 10 的值保留 1 位小数，避免出现 1.0 B 这类冗余展示 */
export function formatBytes(bytes = 0): string {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = Number(bytes);
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value >= 10 || unit === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[unit]}`;
}

export function formatTime(value?: string | null): string {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
}

export function formatDate(value?: string | null): string {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 拼装分享信息文本：链接、提取码、有效期合并为一段可整段转发的文本 */
export function shareCopyText(opts: {
  url: string;
  hasPassword: boolean;
  password?: string;
  expireAt?: string | null;
  fileName?: string;
  recipient?: string;
  personal?: boolean;
  keyAttached?: boolean;
}): string {
  const lines: string[] = [];
  if (opts.fileName) lines.push(`文件：${opts.fileName}`);
  if (opts.recipient) lines.push(`分享对象：${opts.recipient}`);
  lines.push(`链接：${opts.url}`);
  if (opts.hasPassword) lines.push(`提取码：${opts.password || '已设置'}`);
  if (opts.expireAt) lines.push(`有效期至：${formatTime(opts.expireAt)}`);
  // 个人空间为端到端加密：必须提示对方链接末尾 #key= 是关键部分，截断后将无法解密
  if (opts.personal) {
    lines.push(
      opts.keyAttached
        ? '说明：个人空间加密文件，链接中 #key= 之后为该文件专属解密密钥（其他文件不通用），请完整转发，勿截断或修改'
        : '说明：个人空间加密文件，本机未找到解密密钥，请先在「我的文件 → 加密密钥」中导入后重新复制'
    );
  }
  return lines.join('\n');
}

/** 用 Blob 触发浏览器下载；延迟释放 URL，兼容部分浏览器的异步下载 */
export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** File System Access API 在部分 TS DOM 版本中缺失，这里做最小类型声明 */
type SaveFilePicker = (options?: { suggestedName?: string }) => Promise<{
  createWritable: () => Promise<{ write: (data: Blob) => Promise<void>; close: () => Promise<void> }>;
}>;

export type SaveResult = 'saved' | 'cancelled' | 'fallback';

/**
 * 下载文件并允许指定保存路径。
 * 支持的浏览器（Chrome/Edge 等安全上下文）会弹出系统“另存为”对话框，由用户选择目录与文件名；
 * 不支持时（HTTP 非安全上下文、Firefox/Safari）自动回退到浏览器默认下载目录。
 */
export async function saveBlobAs(blob: Blob, name: string): Promise<SaveResult> {
  const picker = (window as any).showSaveFilePicker as SaveFilePicker | undefined;
  if (picker) {
    try {
      const handle = await picker({ suggestedName: name });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return 'saved';
    } catch (err: any) {
      // 用户主动取消时不回退，避免文件被意外保存到默认下载目录
      if (err?.name === 'AbortError') return 'cancelled';
      // 其他异常（如用户手势过期、权限被拒绝）回退普通下载，保证下载仍然可用
    }
  }
  saveBlob(blob, name);
  return 'fallback';
}

export async function downloadMyFile(id: number, name: string) {
  const res = await api.get(`/files/${id}/download`, { responseType: 'blob' });
  await saveBlobAs(res.data as Blob, name);
}

/**
 * 取某个文件专属的分享密钥（base64）。
 * 服务端只返回密文头，解包在本机用主密钥完成；历史明文文件 key 为 null。
 * legacy=true 表示该文件是旧版 YPC1 格式（共用主密钥，无法做到一文件一密钥）。
 */
export async function fetchFileShareKey(
  nodeId: number,
  masterRaw: string
): Promise<{ key: string | null; legacy: boolean; contentTag: string | null }> {
  const res = await api.get(`/files/${nodeId}/key-header`, { responseType: 'arraybuffer' });
  const key = await extractFileKeyFromHeader(res.data, masterRaw);
  // 内容版本号：链接里带上它，接收端即可判断「文件在分享后又被更新」导致的链接失效
  const tag = res.headers?.['x-content-tag'];
  return { key, legacy: isLegacyCipherHeader(res.data), contentTag: typeof tag === 'string' ? tag : null };
}

/**
 * 分享链接 # 片段：key= 为解密密钥，v= 为该文件当前内容的版本号。
 * 接收端用 v 与分享信息中的内容版本号比对，可精确区分「文件已被更新（链接过期）」与「密钥不对」。
 */
export function shareKeyFragment(rawKey: string, contentTag?: string | null): string {
  const base = `key=${keyToFragment(rawKey)}`;
  return contentTag ? `${base}&v=${contentTag}` : base;
}

/** 分片上传：8MB 一片、同一文件最多 3 片并发，失败自动重试该分片 */
const CHUNK_SIZE = 8 * 1024 * 1024;
const UPLOAD_CONCURRENCY = 3;
const CHUNK_RETRY = 3;

export interface ChunkUploadOptions {
  /** 上传到哪个目录（新文件） */
  parentId?: number | null;
  /** 传该值表示给已有文件上传新版本 */
  nodeId?: number;
  onProgress?: (percent: number) => void;
}

interface UploadSessionInfo {
  uploadId: string;
  chunkSize: number;
  totalChunks: number;
  uploaded: number[];
}

/** 断点续传依据：同一文件（名称+大小+修改时间）重新选择时复用未完成会话 */
function fileFingerprint(file: File) {
  return `v1|${file.name}|${file.size}|${file.lastModified}`;
}

async function putChunk(
  uploadId: string,
  index: number,
  blob: Blob,
  onLoaded: (loaded: number) => void
): Promise<void> {
  let lastError: unknown = null;
  for (let attempt = 0; attempt < CHUNK_RETRY; attempt += 1) {
    try {
      await api.put(`/files/uploads/${uploadId}/chunks/${index}`, blob, {
        headers: { 'Content-Type': 'application/octet-stream' },
        // 大分片在慢速链路上可能超过默认 120s，这里不设超时，由分片重试兜底
        timeout: 0,
        onUploadProgress: (event) => onLoaded(event.loaded),
      });
      return;
    } catch (err) {
      lastError = err;
      // 重试前把该分片进度归零，避免进度条虚高
      onLoaded(0);
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

/**
 * 分片上传文件：初始化会话 → 并发上传缺失分片 → 通知服务端合并落库。
 * 断网或刷新后重新选择同一文件，会从服务端已保存的分片继续（会话保留 24 小时）。
 */
export async function uploadFile(file: File, opts: ChunkUploadOptions = {}) {
  const init = await api.post<UploadSessionInfo>('/files/uploads/init', {
    name: file.name,
    size: file.size,
    parentId: opts.parentId ?? null,
    nodeId: opts.nodeId,
    fingerprint: fileFingerprint(file),
  });
  const session = init.data;
  const chunkSize = session.chunkSize || CHUNK_SIZE;
  const totalChunks = session.totalChunks || Math.max(1, Math.ceil(file.size / chunkSize));
  const done = new Set(session.uploaded || []);
  const pending: number[] = [];
  for (let i = 0; i < totalChunks; i += 1) {
    if (!done.has(i)) pending.push(i);
  }
  const chunkLength = (index: number) => Math.min(chunkSize, file.size - index * chunkSize);
  const loaded = new Array<number>(totalChunks).fill(0);
  done.forEach((index) => {
    loaded[index] = chunkLength(index);
  });
  const report = () => {
    const sum = loaded.reduce((a, b) => a + b, 0);
    // 服务端还要合并分片并计算哈希，完成前最多显示 99%
    opts.onProgress?.(Math.min(99, Math.round((sum / Math.max(1, file.size)) * 100)));
  };
  report();
  const workers = Array.from({ length: Math.min(UPLOAD_CONCURRENCY, pending.length) }, async () => {
    while (pending.length) {
      const index = pending.shift() as number;
      const start = index * chunkSize;
      const blob = file.slice(start, Math.min(start + chunkSize, file.size));
      await putChunk(session.uploadId, index, blob, (n) => {
        loaded[index] = n;
        report();
      });
    }
  });
  await Promise.all(workers);
  const res = await api.post(`/files/uploads/${session.uploadId}/complete`, null, { timeout: 0 });
  opts.onProgress?.(100);
  return res.data as FileNode & { instant?: boolean };
}

