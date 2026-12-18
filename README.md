# 企业云盘 YunPan

- 版本：1.0.0
- 构建时间：2026-12-18 10:24:00
- 技术栈：Node.js（>= 22.5，`node:sqlite`）+ Express + 多数据库（SQLite 默认 / MySQL 8.0 / PostgreSQL 14+ / 达梦 DM8，配置文件可切换）+ React 18 + Ant Design 5

## 功能概览

- 个人文件与部门文件管理：新建文件夹、上传（分片续传）、下载、移动、重命名、回收站（支持清空）
- 个人空间：默认分配 5GB，文件端到端加密存储，仅本人可见；文件可临时分享（最长 7 天）
- 历史版本：单文件最多保留 10 个历史版本，支持回滚
- 在线预览带水印：文件预览、分享页预览、意见反馈附件预览三处统一平铺“姓名 · 工号”，便于追溯截图外泄
- 分享必须指定接收成员或部门，并设置提取码与有效期；提取码可手动修改或重新生成；分享信息支持一键复制；跨部门分享走审批流
- 下载支持指定保存路径（浏览器“另存为”对话框，不支持时回退默认下载目录）
- 意见反馈：普通用户提交文字 + 附件（单个 ≤ 20MB，最多 5 个），服务端自动快照公司/部门/姓名/工号；仅系统管理员汇总处理并回复，侧边栏“意见反馈”带未读红点
- 用户 / 部门 / 用户组管理：按组配置配额、单文件上限，以及是否允许分享、是否允许下载；新建用户默认 5GB 个人空间
- 存储策略：本地磁盘、SMB/CIFS 网络共享
- 操作审计日志、管理概览统计
- 权限分级：R1 系统管理员、R2 部门管理员、R3 员工、R4 外部协作（仅接收/查看分享、提交反馈）

## 界面预览

![登录页](screenshots/01-login.png)

*图 1 登录页：工号 + 密码登录，首次登录强制修改初始密码*

![我的文件](screenshots/02-my-files.png)

*图 2 我的文件：列表 / 卡片双视图，支持上传、分享、在线预览与下载；侧边栏按角色展示功能入口*

## 环境要求

- 操作系统：UOS Server 20 / CentOS / RHEL 等 Linux（x86_64）
- 权限：root（SMB 自动挂载依赖 `mount.cifs`）
- 端口：默认 4000（服务自带 HTTPS，使用安装时生成的自签名证书；如启用 Nginx 前置，则由 Nginx 在 443 终止 TLS，Node 仅监听内网 4000）

## 安装包内容

```
yunpan-1.0.0-offline-uos20-x86_64/
├── VERSION              # 版本号与构建时间（k-v 格式）
├── README.md            # 本文件
├── 产品说明书.md         # 功能说明与操作指引
├── 技术白皮书.md         # 架构、数据模型与容量边界
├── deploy/              # install.sh / update.sh / uninstall.sh / yunpan.service
├── offline/             # 内置 Node.js 运行时，可选 cifs-utils RPM
├── server/              # 后端源码与生产依赖 node_modules
├── web/dist/            # 预构建前端产物
└── screenshots/         # 文档引用的系统截图
```

离线包已内置 Node.js v22.13.1、后端生产依赖与前端构建产物，安装过程无需联网。

## 安装

```bash
tar -xzf yunpan-1.0.0-offline-uos20-x86_64.tar.gz
cd yunpan-1.0.0-offline-uos20-x86_64
bash deploy/install.sh
```

安装后的默认位置：

| 项目 | 路径 |
|---|---|
| 应用目录 | `/opt/yunpan` |
| 数据目录（SQLite、对象存储、SMB 挂载点） | `/var/lib/yunpan` |
| 环境变量 | `/etc/yunpan/yunpan.env` |
| systemd 服务 | `yunpan.service` |
| 初始管理员密码 | `/var/lib/yunpan/initial-admin-password.txt` |

安装完成后：

1. 浏览器访问 `https://<服务器IP>:4000`（默认自签名证书，首次访问需在浏览器中选择"继续访问"；启用 Nginx 前置时访问 `https://<域名或IP>`）
2. 使用账号 `admin` 和初始密码登录，登录后立即修改密码并删除密码文件
3. 如外部无法访问，开放防火墙：

```bash
firewall-cmd --add-port=4000/tcp --permanent
firewall-cmd --add-port=80/tcp --permanent   # 仅默认安装（80 端口自动跳转 HTTPS）需要
firewall-cmd --reload
```

## 版本管理

版本信息统一记录在 `VERSION` 文件中，采用键值对格式：

```
VERSION=1.0.0
BUILD_TIME=2026-12-17 10:57:42
```

- 安装完成后会写入 `/opt/yunpan/VERSION`，作为升级比对基线
- 服务健康接口同时返回版本：`GET /api/health` → `{"ok":true,"version":"1.0.0",...}`
- 发新版本时修改 `VERSION` 的两个键（并同步 `package.json` 的 `version`），重新打包即可

## 升级

```bash
# 从当前目录源码升级
bash deploy/update.sh

# 从指定目录升级
bash deploy/update.sh /path/to/new/source

# 允许降级（版本号更低或同版本构建时间更早）
bash deploy/update.sh /path/to/new/source --force
```

升级前会同时比对**版本号**与**构建时间**：

| 源码版本 vs 已安装版本 | 结果 |
|---|---|
| 版本号更高 | 正常升级 |
| 版本号更低 | 视为降级，终止；需 `--force` |
| 版本号相同、构建时间更晚 | 同版本新构建，继续更新 |
| 版本号相同、构建时间更早 | 视为降级，终止；需 `--force` |
| 版本号与构建时间都相同 | 同版本重新部署 |
| 缺少构建时间 | 仅按版本号判断 |

升级过程会：

- 备份到 `/opt/yunpan-backups/<时间戳>`（含后端、前端产物、版本文件），每次升级都会新增一份；脚本默认只保留最近 5 份并自动清理更早的备份，可用 `YUNPAN_BACKUP_KEEP=10 bash deploy/update.sh` 调整
- 保留 `/etc/yunpan/yunpan.env` 与数据目录，不重置密钥或密码
- 启动后做健康检查，失败自动回滚到更新前版本（含版本文件）

升级完成后如页面仍是旧界面，请按 `Ctrl+F5` 强制刷新浏览器缓存。

## 卸载

```bash
# 卸载程序，保留数据目录
bash deploy/uninstall.sh

# 卸载程序并删除数据目录（含所有文件与数据库）
bash deploy/uninstall.sh --purge-data
```

卸载时会自动卸载应用建立的 SMB 挂载；存在未卸载挂载时 `--purge-data` 会终止，避免误删共享文件。

两种卸载方式都会删除升级备份目录 `/opt/yunpan-backups`（如需留档请先自行拷贝）；数据目录仅在 `--purge-data` 时删除。

## 运维常用命令

```bash
systemctl status yunpan          # 服务状态（进程名为 yunpan）
journalctl -u yunpan -ef         # 实时日志
curl -k https://127.0.0.1:4000/api/health   # 健康检查（-k 跳过自签名证书校验）
ps -ef | grep yunpan             # 查看进程
```

## SMB 共享说明

- 使用 SMB 存储策略需要系统具备 `cifs-utils`（`mount.cifs`）
- 离线环境可将相关 RPM 放入安装包的 `offline/rpms/` 目录后再执行安装，脚本会优先从离线目录安装
- 共享由应用自动挂载到数据目录 `mounts/` 下，卸载前会自动 `umount`

## 文档索引

| 文档 | 内容 |
|---|---|
| `产品说明书.md` | 面向最终用户与管理员的功能说明、操作指引与性能边界 |
| `技术白皮书.md` | 架构设计、数据模型、多数据库适配、关键流程、安全与容量设计 |
| `screenshots/` | 文档引用的系统截图 |
