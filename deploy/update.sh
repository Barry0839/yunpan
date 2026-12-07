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

[ "$(id -u)" -eq 0 ] || fail "请以 root 运行本脚本"
[ -f "$SRC_DIR/server/src/index.js" ] || fail "未找到后端源码：${SRC_DIR}/server"
[ -f "$SRC_DIR/web/package.json" ] || fail "未找到前端源码：${SRC_DIR}/web"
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

# 安装脚本允许修改端口；仅提取 PORT，不 source 整个环境文件，避免密码中的特殊字符被解析
if [ -f "$ENV_FILE" ]; then
  while IFS='=' read -r key value; do
    if [ "$key" = "PORT" ]; then PORT="$value"; fi
  done < "$ENV_FILE"
fi
case "$PORT" in
  ''|*[!0-9]*) fail "环境文件中的 PORT 无效：${PORT}" ;;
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
  local url="http://127.0.0.1:${PORT}/api/health"
  if command -v curl >/dev/null 2>&1; then
    curl -fsS --connect-timeout 2 "$url" >/dev/null 2>&1
  elif command -v wget >/dev/null 2>&1; then
    wget -q -T 2 -O /dev/null "$url" >/dev/null 2>&1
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

echo
info "更新完成，健康检查通过，当前版本：${NEW_VERSION}"
info "备份位置：${BACKUP_DIR}"
info "查看状态：systemctl status yunpan    查看日志：journalctl -u yunpan -ef"