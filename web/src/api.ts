import axios from 'axios';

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
  group: {
    id: number;
    name: string;
    quotaBytes: number;
    singleFileLimitBytes: number;
    allowExternalShare: boolean;
    allowWebdav: boolean;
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
  'file.dept_download': '部门文件下载',
  'file.mkdir': '新建文件夹',
  'file.rename': '重命名',
  'file.move': '移动文件',
  'file.delete': '删除文件',
  'file.restore': '还原文件',
  'file.purge': '彻底删除',
  'file.purge_all': '清空回收站',
  'file.shareable': '调整外链开关',
  'share.create': '创建外链',
  'share.disable': '取消外链',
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

export async function downloadMyFile(id: number, name: string) {
  const res = await api.get(`/files/${id}/download`, { responseType: 'blob' });
  saveBlob(res.data as Blob, name);
}

