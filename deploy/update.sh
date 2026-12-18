#!/usr/bin/env bash
#
# 企业云盘（YunPan）在线更新脚本
#
# 用法（需以 root 执行）：
#   bash deploy/update.sh                    # 从当前项目源码更新
#   bash deploy/update.sh /path/to/source    # 从指定源码目录更新
#   bash deploy/update.sh [SOURCE] --force   # 允许降级到比当前更低的版本
#
# 版本号取自源码目录的 VERSION 文件（缺失时回退 server/package.json），
# 与 /opt/yunpan/VERSION 中的版本号、构建时间同时比对：
# 版本号更高为升级；版本号相同但构建时间更晚也算更新；
# 版本号更低，或同版本构建时间更早，均视为降级，需 --force 才允许执行。
#
# 保留 /etc/yunpan/yunpan.env 与数据目录，不重置 JWT_SECRET 或管理员密码。
# 更新前自动备份当前后端代码和前端产物；启动失败时自动恢复备份。
#
set -euo pipefail

APP_DIR="/opt/yunpan"
DATA_DIR="/var/lib/yunpan"
PORT="4000"
SERVICE="yunpan"
ENV_FILE="/etc/yunpan/yunpan.env"
BACKUP_ROOT="/opt/yunpan-backups"
# 升级备份保留份数：每次成功升级后只保留最近 N 份，避免反复升级把备份目录堆满
# 可用环境变量覆盖，例如 YUNPAN_BACKUP_KEEP=10 bash deploy/update.sh
BACKUP_KEEP="${YUNPAN_BACKUP_KEEP:-5}"
NPM_REGISTRY=""                              # 可选：npm 镜像

# npm 参数统一在脚本级定义，供构建、依赖安装和回滚分支复用
declare -a reg=()
[ -n "$NPM_REGISTRY" ] && reg=(--registry "$NPM_REGISTRY")

info() { echo -e "\033[1;32m[update]\033[0m $*"; }
warn() { echo -e "\033[1;33m[warn]\033[0m $*"; }
fail() { echo -e "\033[1;31m[error]\033[0m $*" >&2; exit 1; }

# 支持：bash deploy/update.sh [源码目录] [--force]
# --force 允许目标版本低于当前版本（降级）时继续执行
FORCE=0
SRC_ARG=""
for arg in "$@"; do
  case "$arg" in
    --force) FORCE=1 ;;
    -*) fail "未知参数：${arg}" ;;
    *) SRC_ARG="$arg" ;;
  esac
done
SRC_DIR="${SRC_ARG:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
# 离线资源目录：内置 Node 运行时、可选的 Nginx 安装包
OFFLINE_DIR="${SRC_DIR}/offline"

# 读取软件版本：VERSION 为 k-v 格式（VERSION= / BUILD_TIME=），兼容早期纯文本；
# 文件缺失或缺少版本行时回退 server/package.json
pkg_version() {
  local dir="$1" file v=""
  # 注意：同一条 local 中的变量不会在展开阶段就可用，必须分开赋值，否则 set -u 会报未绑定变量
  file="$dir/VERSION"
  if [ -f "$file" ]; then
    if grep -q '=' "$file" 2>/dev/null; then
      v="$(sed -n 's/^[[:space:]]*VERSION[[:space:]]*=[[:space:]]*//p' "$file" | head -n1)"
    else
      v="$(head -n1 "$file")"
    fi
    v="$(printf '%s' "$v" | tr -d '[:space:]')"
    [ -n "$v" ] && { echo "$v"; return 0; }
  fi
  local pj="$dir/server/package.json"
  [ -f "$pj" ] || pj="$dir/package.json"
  [ -f "$pj" ] || return 1
  sed -n 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$pj" | head -n1
}

# 读取 VERSION 中的构建时间（仅用于日志展示）
pkg_build_time() {
  local file="$1/VERSION"
  [ -f "$file" ] || return 0
  sed -n 's/^[[:space:]]*BUILD_TIME[[:space:]]*=[[:space:]]*//p' "$file" | head -n1
}

# 判断 $1 是否小于 $2（sort -V 按版本号排序）
version_lt() {
  [ "$1" != "$2" ] || return 1
  [ "$(printf '%s\n%s\n' "$1" "$2" | sort -V | head -n1)" = "$1" ]
}

# 判断构建时间 $1 是否早于 $2；VERSION 中固定为 YYYY-MM-DD HH:mm:ss，可直接按字符串排序
time_lt() {
  [ "$1" != "$2" ] || return 1
  [ "$(printf '%s\n%s\n' "$1" "$2" | sort | head -n1)" = "$1" ]
}

# 解析 Nginx 可执行文件路径（兼容 PATH 中缺少 /usr/sbin 的场景）
nginx_bin() {
  if command -v nginx >/dev/null 2>&1; then
    command -v nginx
  elif [ -x /usr/sbin/nginx ]; then
    echo /usr/sbin/nginx
  fi
}

has_nginx() { [ -n "$(nginx_bin)" ]; }

nginx_version() { "$(nginx_bin)" -v 2>&1 | sed 's/^nginx version: //'; }

# Nginx 预检查（升级前）：已安装则跳过；缺失时先按系统包管理器格式（DEB/RPM）从 offline/nginx
# 离线安装，无匹配离线包时再退回本机软件源。通过 env 中的 BEHIND_NGINX=1 或
# /etc/nginx/conf.d/yunpan.conf 判断是否启用反代，未启用时跳过安装，避免无意义告警。
ensure_nginx() {
  if has_nginx; then
    info "已检测到 Nginx（$(nginx_version)），跳过安装"
    return 0
  fi
  local in_use=0
  if grep -q '^BEHIND_NGINX=1' "$ENV_FILE" 2>/dev/null || [ -f /etc/nginx/conf.d/yunpan.conf ]; then
    in_use=1
  fi
  local -a debs=("${OFFLINE_DIR}/nginx/"*.deb)
  local -a rpms=("${OFFLINE_DIR}/nginx/"*.rpm)
  local has_debs=0 has_rpms=0
  [ -e "${debs[0]}" ] && has_debs=1
  [ -e "${rpms[0]}" ] && has_rpms=1
  # 先判断系统是 DEB 还是 RPM 系，避免在 RPM 系统上执行 dpkg 报“未找到命令”
  if [ "$has_debs" = "1" ] && command -v dpkg >/dev/null 2>&1; then
    info "从离线目录安装 Nginx DEB 包 ..."
    dpkg -i "${debs[@]}" || warn "离线 DEB 安装失败，请检查 offline/nginx 内是否缺少依赖包"
  elif [ "$has_rpms" = "1" ] && command -v rpm >/dev/null 2>&1; then
    info "从离线目录安装 Nginx RPM 包 ..."
    if command -v yum >/dev/null 2>&1; then
      yum install -y --disablerepo='*' "${rpms[@]}" || warn "离线 RPM 安装失败"
    elif command -v dnf >/dev/null 2>&1; then
      dnf install -y --disablerepo='*' "${rpms[@]}" || warn "离线 RPM 安装失败"
    else
      rpm -Uvh --force "${rpms[@]}" || warn "离线 RPM 安装失败"
    fi
  elif [ "$in_use" != "1" ]; then
    info "未启用 Nginx 前置，跳过 Nginx 安装"
    return 0
  else
    # 启用反代但离线包与当前系统格式不匹配（或无离线包）：说明原因后尝试本机软件源
    if [ "$has_debs" = "1" ] && ! command -v dpkg >/dev/null 2>&1; then
      warn "离线包为 DEB 格式，但当前系统未检测到 dpkg（属 RPM 系），请将 nginx 的 rpm 包放入 offline/nginx/"
    elif [ "$has_rpms" = "1" ] && ! command -v rpm >/dev/null 2>&1; then
      warn "离线包为 RPM 格式，但当前系统未检测到 rpm，请将 nginx 的 deb 包放入 offline/nginx/"
    else
      warn "未找到 Nginx 离线安装包（offline/nginx/*.deb|*.rpm），尝试使用本机软件源安装"
    fi
    if command -v apt-get >/dev/null 2>&1; then
      apt-get install -y nginx || warn "Nginx 安装失败"
    elif command -v yum >/dev/null 2>&1; then
      yum install -y nginx || warn "Nginx 安装失败"
    elif command -v dnf >/dev/null 2>&1; then
      dnf install -y nginx || warn "Nginx 安装失败"
    fi
  fi
  if ! has_nginx; then
    if [ "$in_use" = "1" ]; then
      warn "Nginx 未安装成功，但当前启用了反代（BEHIND_NGINX=1），升级后网站可能无法访问"
      warn "请将匹配本机系统的安装包放入 offline/nginx/ 后重新执行，或手动安装并重启 Nginx"
    else
      warn "Nginx 未安装，本次升级不使用反代，继续执行"
    fi
    return 0
  fi
  info "Nginx 安装完成：$(nginx_version)"
  if [ "$in_use" = "1" ]; then
    systemctl enable nginx >/dev/null 2>&1 || true
    systemctl restart nginx >/dev/null 2>&1 || warn "Nginx 重启失败，请手动执行 systemctl restart nginx"
  else
    systemctl disable --now nginx >/dev/null 2>&1 || true
    info "当前未启用 Nginx 前置，已停止 Nginx 服务以避免占用 80 端口"
  fi
}

# 数据库配置：升级时保留管理员已填写的 config.json，仅刷新示例文件；
# 首次从旧版本升级（无 config.json）时生成默认 SQLite 配置，保证行为与升级前一致
ensure_config() {
  local example="$SRC_DIR/config.example.json"
  local target="$APP_DIR/config.json"
  if [ -f "$example" ]; then
    cp -f "$example" "$APP_DIR/config.example.json"
  fi
  if [ -f "$target" ]; then
    info "保留现有数据库配置 ${target}"
    return 0
  fi
  if [ -f "$example" ]; then
    cp -f "$example" "$target"
    chmod 600 "$target" 2>/dev/null || true
    info "已生成数据库配置文件 ${target}（默认 SQLite；切换 MySQL/PostgreSQL 时修改 driver 与连接信息后重启服务）"
  else
    warn "未找到 config.example.json，将使用内置默认 SQLite 配置"
  fi
}

[ "$(id -u)" -eq 0 ] || fail "请以 root 运行本脚本"
[ -f "$SRC_DIR/server/src/index.js" ] || fail "未找到后端源码：${SRC_DIR}/server"
# 离线包只带预构建的 web/dist、不含前端源码，因此两者有其一即可更新；
# 都没有时才报错（前端源码仅在需要现场构建时才会用到 web/package.json）
if [ ! -f "$SRC_DIR/web/dist/index.html" ] && [ ! -f "$SRC_DIR/web/package.json" ]; then
  fail "未找到前端产物或源码：${SRC_DIR}/web（离线包需含 web/dist，源码包需含 web/package.json）"
fi
[ -f "$APP_DIR/server/src/index.js" ] || fail "未找到已安装应用，请先执行 deploy/install.sh"
command -v node >/dev/null 2>&1 || fail "未找到 Node.js，请先执行 deploy/install.sh"
command -v npm >/dev/null 2>&1 || fail "未找到 npm，请先执行 deploy/install.sh"

# 版本比对：同时比较版本号与构建时间，避免误用旧包把系统降级
# 规则：版本号不同时以版本号为准；版本号相同时再比较构建时间，时间更早视为降级
NEW_VERSION="$(pkg_version "$SRC_DIR" || true)"
CURRENT_VERSION="$(pkg_version "$APP_DIR" || true)"
NEW_VERSION="${NEW_VERSION:-unknown}"
CURRENT_VERSION="${CURRENT_VERSION:-unknown}"
NEW_BUILD_TIME="$(pkg_build_time "$SRC_DIR" || true)"
CURRENT_BUILD_TIME="$(pkg_build_time "$APP_DIR" || true)"
if [ "$NEW_VERSION" != "unknown" ] && [ "$CURRENT_VERSION" != "unknown" ]; then
  downgrade_reason=""
  if version_lt "$NEW_VERSION" "$CURRENT_VERSION"; then
    downgrade_reason="版本 ${NEW_VERSION} 低于当前 ${CURRENT_VERSION}"
  elif [ "$NEW_VERSION" = "$CURRENT_VERSION" ]; then
    if [ -n "$NEW_BUILD_TIME" ] && [ -n "$CURRENT_BUILD_TIME" ] && [ "$NEW_BUILD_TIME" != "$CURRENT_BUILD_TIME" ]; then
      if time_lt "$NEW_BUILD_TIME" "$CURRENT_BUILD_TIME"; then
        downgrade_reason="同版本构建时间 ${NEW_BUILD_TIME} 早于当前 ${CURRENT_BUILD_TIME}"
      else
        info "同版本新构建：${CURRENT_BUILD_TIME} → ${NEW_BUILD_TIME}，继续更新"
      fi
    elif [ -z "$NEW_BUILD_TIME" ] || [ -z "$CURRENT_BUILD_TIME" ]; then
      warn "构建时间缺失（当前：${CURRENT_BUILD_TIME:-未知}，目标：${NEW_BUILD_TIME:-未知}），仅按版本号判断"
      info "当前已是版本 ${CURRENT_VERSION}，将按同版本重新部署"
    else
      info "当前已是版本 ${CURRENT_VERSION}（构建时间 ${CURRENT_BUILD_TIME}），将按同版本重新部署"
    fi
  else
    info "版本升级：${CURRENT_VERSION}（${CURRENT_BUILD_TIME:-未知}） → ${NEW_VERSION}（${NEW_BUILD_TIME:-未知}）"
  fi
  if [ -n "$downgrade_reason" ]; then
    if [ "$FORCE" -eq 1 ]; then
      warn "检测到降级（${downgrade_reason}），已指定 --force，继续执行"
    else
      fail "检测到降级：${downgrade_reason}；如确需降级请加 --force"
    fi
  fi
else
  warn "版本号无法完整识别（当前：${CURRENT_VERSION}，目标：${NEW_VERSION}），跳过版本比对"
fi

# 安装脚本允许修改端口；仅提取 PORT 与 BEHIND_NGINX，不 source 整个环境文件，避免密码中的特殊字符被解析
BEHIND_NGINX=0
if [ -f "$ENV_FILE" ]; then
  while IFS='=' read -r key value; do
    if [ "$key" = "PORT" ]; then PORT="$value"; fi
    if [ "$key" = "BEHIND_NGINX" ]; then BEHIND_NGINX="$value"; fi
  done < "$ENV_FILE"
fi
case "$PORT" in
  ''|*[!0-9]*) fail "环境文件中的 PORT 无效：${PORT}" ;;
esac
case "$BACKUP_KEEP" in
  ''|*[!0-9]*) warn "备份保留份数无效：${BACKUP_KEEP}，按 5 份处理"; BACKUP_KEEP=5 ;;
esac

info "更新源：${SRC_DIR}"
info "目标目录：${APP_DIR}（保留数据与环境变量）"

# 1. 在停止服务前构建前端，缩短停机时间；离线包已带 dist 时直接复用
if [ -f "$SRC_DIR/web/dist/index.html" ]; then
  info "检测到预构建前端产物，跳过构建"
else
  info "构建前端 ..."
  cd "$SRC_DIR/web"
  npm install "${reg[@]}" --no-audit --no-fund || fail "前端依赖安装失败"
  npm run build || fail "前端构建失败"
fi

# 2. 备份当前版本（含后端依赖，离线环境回滚时无需重新联网安装）
STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP_DIR="$BACKUP_ROOT/$STAMP"
mkdir -p "$BACKUP_DIR"
info "备份当前版本到 ${BACKUP_DIR} ..."
tar -C "$APP_DIR" -czf "$BACKUP_DIR/app.tar.gz" server
if [ -d "$APP_DIR/web/dist" ]; then
  tar -C "$APP_DIR" -czf "$BACKUP_DIR/web-dist.tar.gz" web/dist
fi
# 版本文件（含构建时间）纳入备份，回滚时原样恢复
[ -f "$APP_DIR/VERSION" ] && cp -f "$APP_DIR/VERSION" "$BACKUP_DIR/VERSION"

# 3. 停止服务并部署新代码
info "停止服务 ${SERVICE} ..."
systemctl stop "$SERVICE"

# 升级前的 Nginx 预检查：已安装直接跳过，缺失时离线安装（此时端口已释放，安装后启动不会冲突）
ensure_nginx

restore_backup() {
  warn "正在恢复更新前版本 ..."
  # 健康检查失败时新进程可能仍处于 active，必须先停止再恢复并启动旧版本
  systemctl stop "$SERVICE" 2>/dev/null || true
  rm -rf "$APP_DIR/server" "$APP_DIR/web/dist"
  tar -C "$APP_DIR" -xzf "$BACKUP_DIR/app.tar.gz"
  if [ -f "$BACKUP_DIR/web-dist.tar.gz" ]; then
    tar -C "$APP_DIR" -xzf "$BACKUP_DIR/web-dist.tar.gz"
  fi
  # 版本文件随代码一起回滚，避免升级失败后仍显示新版本
  if [ -f "$BACKUP_DIR/VERSION" ]; then
    cp -f "$BACKUP_DIR/VERSION" "$APP_DIR/VERSION"
  else
    rm -f "$APP_DIR/VERSION"
  fi
  cd "$APP_DIR/server"
  # 备份中已包含 node_modules；仅在缺失时才尝试安装
  if ! node -e "require.resolve('express')" >/dev/null 2>&1; then
    npm install "${reg[@]}" --omit=dev --no-audit --no-fund >/dev/null 2>&1 || true
  fi
  systemctl start "$SERVICE" || true
}

# 清理历史升级备份：目录名固定为 YYYYmmdd-HHMMSS，按名称倒序即可视为新旧顺序；
# 只处理匹配该格式的目录，其它手工放入的文件/目录不会被动删除
prune_backups() {
  [ -d "$BACKUP_ROOT" ] || return 0
  local i=0 d
  while IFS= read -r d; do
    i=$((i + 1))
    [ "$i" -le "$BACKUP_KEEP" ] && continue
    rm -rf "${BACKUP_ROOT:?}/$d"
    info "已清理过期备份：$d"
  done < <(
    ls -1 "$BACKUP_ROOT" 2>/dev/null | grep -E '^[0-9]{8}-[0-9]{6}$' | sort -r || true
  )
}

info "部署后端 ..."
# 离线包自带 node_modules 时一并部署
declare -a excludes=(--exclude='server/data')
[ -d "$SRC_DIR/server/node_modules" ] || excludes+=(--exclude='server/node_modules')
tar -C "$SRC_DIR" "${excludes[@]}" -cf - server \
  | tar -C "$APP_DIR" -xf -

info "部署前端产物 ..."
mkdir -p "$APP_DIR/web"
rm -rf "$APP_DIR/web/dist"
cp -a "$SRC_DIR/web/dist" "$APP_DIR/web/dist"

# 记录目标版本信息（k-v 格式）；健康检查失败回滚时会恢复为更新前的内容
if [ -f "$SRC_DIR/VERSION" ]; then
  cp -f "$SRC_DIR/VERSION" "$APP_DIR/VERSION"
else
  printf 'VERSION=%s\nBUILD_TIME=%s\n' "$NEW_VERSION" "$(date '+%Y-%m-%d %H:%M:%S')" > "$APP_DIR/VERSION"
fi

ensure_config

info "更新后端生产依赖 ..."
cd "$APP_DIR/server"
if node -e "require.resolve('express')" >/dev/null 2>&1; then
  info "后端依赖已就绪，跳过 npm install"
elif ! npm install "${reg[@]}" --omit=dev --no-audit --no-fund; then
  restore_backup
  fail "后端依赖安装失败，已恢复更新前版本"
fi

# 4. 启动并验证健康状态；失败则恢复备份
info "启动服务 ..."
if ! systemctl start "$SERVICE"; then
  restore_backup
  fail "服务启动失败，已恢复更新前版本；日志：journalctl -u yunpan -e"
fi

health_check() {
  # 启用 Nginx 前置时 Node 只提供内部 HTTP，健康检查需用 http 协议
  local scheme="https"
  [ "$BEHIND_NGINX" = "1" ] && scheme="http"
  local url="${scheme}://127.0.0.1:${PORT}/api/health"
  if command -v curl >/dev/null 2>&1; then
    curl -kfsS --connect-timeout 2 "$url" >/dev/null 2>&1
  elif command -v wget >/dev/null 2>&1; then
    wget --no-check-certificate -q -T 2 -O /dev/null "$url" >/dev/null 2>&1
  else
    return 1
  fi
}

healthy=0
for _ in $(seq 1 15); do
  if health_check; then
    healthy=1
    break
  fi
  sleep 1
done

if [ "$healthy" -ne 1 ]; then
  restore_backup
  fail "健康检查未通过，已恢复更新前版本；日志：journalctl -u yunpan -e"
fi

# 升级成功后按 BACKUP_KEEP 清理更早的备份，避免 /opt/yunpan-backups 无限增长
prune_backups

echo
info "更新完成，健康检查通过，当前版本：${NEW_VERSION}"
info "备份位置：${BACKUP_DIR}（保留最近 ${BACKUP_KEEP} 份，可用 YUNPAN_BACKUP_KEEP 调整）"
info "查看状态：systemctl status yunpan    查看日志：journalctl -u yunpan -ef"