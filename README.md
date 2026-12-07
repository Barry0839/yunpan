# 企业云盘 YunPan

- 版本：1.0.0
- 构建时间：2026-12-07 10:13:29
- 技术栈：Node.js（>= 22.5，`node:sqlite`）+ Express + SQLite + React 18 + Ant Design 5

## 功能概览

- 个人文件与部门文件管理、回收站、外链分享
- 用户 / 部门 / 用户组与配额管理
- 存储策略：本地磁盘、SMB/CIFS 网络共享
- 操作审计日志、管理概览统计
- 权限分级：R1 系统管理员、R2 部门管理员、R3 员工

## 环境要求

- 操作系统：UOS Server 20 / CentOS / RHEL 等 Linux（x86_64）
- 权限：root（SMB 自动挂载依赖 `mount.cifs`）
- 端口：默认 4000

## 安装包内容

```
yunpan-1.0.0-offline-uos20-x86_64/
├── VERSION              # 版本号与构建时间（k-v 格式）
├── README.md            # 本文件
├── deploy/              # install.sh / update.sh / uninstall.sh / yunpan.service
├── offline/             # 内置 Node.js 运行时，可选 cifs-utils RPM
├── server/              # 后端源码与生产依赖 node_modules
└── web/dist/            # 预构建前端产物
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

1. 浏览器访问 `http://<服务器IP>:4000`
2. 使用账号 `admin` 和初始密码登录，登录后立即修改密码并删除密码文件
3. 如外部无法访问，开放防火墙：

```bash
firewall-cmd --add-port=4000/tcp --permanent
firewall-cmd --reload
```

## 版本管理

版本信息统一记录在 `VERSION` 文件中，采用键值对格式：

```
VERSION=1.0.0
BUILD_TIME=2026-12-07 10:13:29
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

- 备份到 `/opt/yunpan-backups/<时间戳>`（含后端、前端产物、版本文件）
- 保留 `/etc/yunpan/yunpan.env` 与数据目录，不重置密钥或密码
- 启动后做健康检查，失败自动回滚到更新前版本（含版本文件）

## 卸载

```bash
# 卸载程序，保留数据目录
bash deploy/uninstall.sh

# 卸载程序并删除数据目录（含所有文件与数据库）
bash deploy/uninstall.sh --purge-data
```

卸载时会自动卸载应用建立的 SMB 挂载；存在未卸载挂载时 `--purge-data` 会终止，避免误删共享文件。

## 运维常用命令

```bash
systemctl status yunpan          # 服务状态（进程名为 yunpan）
journalctl -u yunpan -ef         # 实时日志
curl http://127.0.0.1:4000/api/health   # 健康检查
ps -ef | grep yunpan             # 查看进程
```

## SMB 共享说明

- 使用 SMB 存储策略需要系统具备 `cifs-utils`（`mount.cifs`）
- 离线环境可将相关 RPM 放入安装包的 `offline/rpms/` 目录后再执行安装，脚本会优先从离线目录安装
- 共享由应用自动挂载到数据目录 `mounts/` 下，卸载前会自动 `umount`
