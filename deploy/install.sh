#!/usr/bin/env bash
#
# 企业云盘（YunPan）在 UOS Server 20 / CentOS / RHEL 等 Linux 上的一键部署脚本
#
# 用法（需以 root 执行）：
#   bash deploy/install.sh
#
# 脚本会完成：安装 Node.js（>=22.5，node:sqlite 依赖）与 cifs-utils、
# 构建前端、部署后端与前端产物、写入 systemd 服务并启动。
#
# 离线安装：若安装包内含 offline/node-*-linux-x64.tar.xz、offline/nginx/*.deb|*.rpm、
# web/dist 和 server/node_modules，则直接使用这些预置内容，不访问网络。
#
set -euo pipefail

# ==================== 可配置项 ====================
APP_DIR="/opt/yunpan"                        # 应用安装目录（项目根）
DATA_DIR="/var/lib/yunpan"                   # 数据目录（SQLite、对象存储、SMB 挂载点）
PORT="4000"                                  # 服务端口
NODE_VERSION="v22.13.1"                      # Node.js 版本（须 >= 22.5）
NODE_DOWNLOAD="https://nodejs.org/dist/${NODE_VERSION}/node-${NODE_VERSION}-linux-x64.tar.xz"
NODE_URL_CACHE=""                            # 内网 Node 镜像地址，非空则覆盖上面的下载地址
NPM_REGISTRY=""                              # 可选：npm 镜像，如 https://registry.npmmirror.com
JWT_SECRET=""                                # 留空则自动生成并写入 env（推荐留空）
INITIAL_ADMIN_PASSWORD=""                    # 留空则随机生成并写入密码文件
USE_NGINX="${USE_NGINX:-0}"                  # 设为 1 时由 Nginx 终止 TLS、托管静态资源并直出文件（未安装时自动从 offline/nginx 离线安装）
# =================================================

SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# 离线资源目录：内置 Node 运行时、可选的 cifs-utils RPM
OFFLINE_DIR="${SRC_DIR}/offline"
NODE_OFFLINE_TARBALL="${OFFLINE_DIR}/node-${NODE_VERSION}-linux-x64.tar.xz"

info() { echo -e "\033[1;32m[install]\033[0m $*"; }
warn() { echo -e "\033[1;33m[warn]\033[0m $*"; }
fail() { echo -e "\033[1;31m[error]\033[0m $*" >&2; exit 1; }

# 读取软件版本：VERSION 为 k-v 格式（VERSION= / BUILD_TIME=），兼容早期纯文本；
# 文件缺失时回退 server/package.json，供安装记录与升级比对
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

APP_VERSION="$(pkg_version "$SRC_DIR" || true)"
APP_VERSION="${APP_VERSION:-unknown}"
APP_BUILD_TIME="$(pkg_build_time "$SRC_DIR" || true)"

[ "$(id -u)" -eq 0 ] || fail "请以 root 运行本脚本"

info "源码目录：${SRC_DIR}"
info "安装目录：${APP_DIR}"
info "数据目录：${DATA_DIR}"
info "软件版本：${APP_VERSION}${APP_BUILD_TIME:+（构建时间：${APP_BUILD_TIME}）}"

# ------------------------------------------------------------
download() {
  local url="$1" out="$2"
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL --connect-timeout 20 "$url" -o "$out" || fail "下载失败：${url}"
  elif command -v wget >/dev/null 2>&1; then
    wget -q --timeout=20 -O "$out" "$url" || fail "下载失败：${url}"
  else
    fail "未找到 curl 或 wget，请先手动安装其一"
  fi
}

# 将已有 Node.js 链接到 systemd 服务固定使用的 /usr/local/bin/node。
# 若两者本来就是同一个文件（例如 Node 已装在 /usr/local/bin），直接跳过，
# 否则 ln 会报“同一文件”并返回非 0，在 set -e 下会中断整个安装。
link_node_bin() {
  local src="$1"
  local target="/usr/local/bin/node"
  [ -n "$src" ] && [ -x "$src" ] || return 0
  mkdir -p /usr/local/bin
  local src_real target_real
  src_real="$(readlink -f "$src" 2>/dev/null || echo "$src")"
  target_real="$(readlink -f "$target" 2>/dev/null || echo "$target")"
  if [ "$src" = "$target" ] || [ "$src_real" = "$target_real" ]; then
    return 0
  fi
  ln -sf "$src" "$target" || warn "创建 ${target} 链接失败，SMB/服务启动可能受影响，请手动检查"
}

ensure_node() {
  local major=0 minor=0 node_bin=""
  if command -v node >/dev/null 2>&1; then
    node_bin="$(command -v node)"
    local v; v="$(node -v 2>/dev/null | sed 's/^v//')" || v=""
    major="$(echo "${v%%.*}" | cut -d. -f1)"
    minor="$(echo "$v" | cut -d. -f2)"
  fi
  # node:sqlite 自 Node 22.5 起提供
  if { [ "$major" -gt 22 ]; } || { [ "$major" -eq 22 ] && [ "$minor" -ge 5 ]; }; then
    info "已检测到 Node.js $(node -v)，满足要求"
    link_node_bin "$node_bin"
    return 0
  fi
  if [ -f "$NODE_OFFLINE_TARBALL" ]; then
    info "使用安装包内置 Node.js ${NODE_VERSION} ..."
    mkdir -p /usr/local
    tar -xJf "$NODE_OFFLINE_TARBALL" -C /usr/local --strip-components=1 || fail "解压内置 Node.js 失败"
  else
    info "安装 Node.js ${NODE_VERSION}（node:sqlite 需要 >= 22.5）..."
    local url="${NODE_URL_CACHE:-$NODE_DOWNLOAD}"
    local tarball="/tmp/node-yunpan.tar.xz"
    download "$url" "$tarball"
    mkdir -p /usr/local
    tar -xJf "$tarball" -C /usr/local --strip-components=1 || fail "解压 Node 失败"
    rm -f "$tarball"
  fi
  info "Node 安装完成：$(/usr/local/bin/node -v)"
}

ensure_cifs() {
  if command -v mount.cifs >/dev/null 2>&1; then
    info "cifs-utils 已就绪（SMB 挂载依赖）"
    return 0
  fi
  # 离线环境可将 cifs-utils 及其依赖的 RPM 放入 offline/rpms/
  local -a rpms=("${OFFLINE_DIR}/rpms/"*.rpm)
  if [ -e "${rpms[0]}" ]; then
    info "从离线目录安装 cifs-utils RPM ..."
    if command -v yum >/dev/null 2>&1; then
      yum install -y --disablerepo='*' "${rpms[@]}" || warn "离线 RPM 安装失败，SMB 功能可能不可用"
    elif command -v dnf >/dev/null 2>&1; then
      dnf install -y --disablerepo='*' "${rpms[@]}" || warn "离线 RPM 安装失败，SMB 功能可能不可用"
    elif command -v rpm >/dev/null 2>&1; then
      rpm -Uvh --force "${rpms[@]}" || warn "离线 RPM 安装失败，SMB 功能可能不可用"
    else
      warn "未找到 rpm 包管理工具，请手动安装 cifs-utils"
    fi
    return 0
  fi
  info "安装 cifs-utils ..."
  if command -v yum >/dev/null 2>&1; then
    yum install -y cifs-utils || warn "cifs-utils 安装失败，SMB 功能不可用；请从本地源安装"
  elif command -v dnf >/dev/null 2>&1; then
    dnf install -y cifs-utils || warn "cifs-utils 安装失败，SMB 功能不可用；请从本地源安装"
  elif command -v apt-get >/dev/null 2>&1; then
    apt-get update && apt-get install -y cifs-utils || warn "cifs-utils 安装失败，SMB 功能不可用"
  else
    warn "未找到 yum/dnf/apt-get，请手动安装 cifs-utils"
  fi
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

# Nginx 预检查：已安装则跳过；缺失时先按系统包管理器格式（DEB/RPM）从 offline/nginx 离线安装，
# 无匹配离线包时再退回本机软件源。$1=1 表示本次部署启用 Nginx 前置（USE_NGINX=1），
# 为 0 时安装后停用服务，避免默认站点占用 80 端口与 Node 的 HTTP 跳转冲突。
ensure_nginx() {
  local required="${1:-0}"
  if has_nginx; then
    info "已检测到 Nginx（$(nginx_version)），跳过安装"
    return 0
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
  elif [ "$required" != "1" ]; then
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
    if [ "$required" = "1" ]; then
      fail "USE_NGINX=1 但 Nginx 未安装成功，请将匹配本机系统的安装包放入 offline/nginx/ 后重试"
    fi
    warn "Nginx 未安装，本次部署不使用反代，继续执行"
    return 0
  fi
  info "Nginx 安装完成：$(nginx_version)"
  if [ "$required" != "1" ]; then
    systemctl disable --now nginx >/dev/null 2>&1 || true
    info "当前未启用 Nginx 前置（USE_NGINX=0），已停止 Nginx 服务以避免占用 80 端口"
  fi
}

build_web() {
  # 安装包已包含预构建产物时无需联网安装前端依赖
  if [ -f "$SRC_DIR/web/dist/index.html" ]; then
    info "检测到预构建前端产物，跳过构建"
    return 0
  fi
  info "构建前端（web/dist）..."
  cd "$SRC_DIR/web"
  local -a reg=()
  [ -n "$NPM_REGISTRY" ] && reg=(--registry "$NPM_REGISTRY")
  npm install "${reg[@]}" --no-audit --no-fund || fail "前端依赖安装失败"
  npm run build || fail "前端构建失败"
}

deploy_files() {
  info "部署后端与前端产物到 ${APP_DIR} ..."
  mkdir -p "$APP_DIR/server"
  # 拷贝后端：排除数据目录；离线包自带 node_modules 时一并部署，避免服务器联网安装
  local -a excludes=(--exclude='server/data')
  [ -d "$SRC_DIR/server/node_modules" ] || excludes+=(--exclude='server/node_modules')
  tar -C "$SRC_DIR" "${excludes[@]}" -cf - server \
    | tar -C "$APP_DIR" -xf -
  # 拷贝前端构建产物
  mkdir -p "$APP_DIR/web"
  rm -rf "$APP_DIR/web/dist"
  cp -a "$SRC_DIR/web/dist" "$APP_DIR/web/dist"
  # 记录版本信息（k-v 格式，含版本号与构建时间），供 update.sh 升级前比对
  if [ -f "$SRC_DIR/VERSION" ]; then
    cp -f "$SRC_DIR/VERSION" "$APP_DIR/VERSION"
  else
    printf 'VERSION=%s\nBUILD_TIME=%s\n' "$APP_VERSION" "$(date '+%Y-%m-%d %H:%M:%S')" > "$APP_DIR/VERSION"
  fi
  # 安装后端生产依赖（包内已提供则直接复用）
  cd "$APP_DIR/server"
  if node -e "require.resolve('express')" >/dev/null 2>&1; then
    info "后端依赖已随安装包提供，跳过 npm install"
    return 0
  fi
  local -a reg=()
  [ -n "$NPM_REGISTRY" ] && reg=(--registry "$NPM_REGISTRY")
  npm install "${reg[@]}" --omit=dev --no-audit --no-fund || fail "后端依赖安装失败"
}

# 数据库配置：首次安装时从示例生成 config.json（默认 SQLite，零配置可用）；
# 已存在则保留，避免重复安装覆盖管理员已填写的 MySQL / PostgreSQL 连接信息
ensure_config() {
  local example="$SRC_DIR/config.example.json"
  local target="$APP_DIR/config.json"
  if [ -f "$target" ]; then
    info "检测到已有 config.json，保留现有数据库配置"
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

# 生成自签名 TLS 证书（HTTPS 强制加密）；已存在则跳过，允许后续替换为正式证书
ensure_tls() {
  local cert="$DATA_DIR/tls/cert.pem" key="$DATA_DIR/tls/key.pem"
  mkdir -p "$DATA_DIR/tls"
  if [ -f "$cert" ] && [ -f "$key" ]; then
    info "检测到已有 TLS 证书，跳过生成"
    return 0
  fi
  if command -v openssl >/dev/null 2>&1; then
    info "生成自签名 TLS 证书（HTTPS）..."
    openssl req -x509 -newkey rsa:2048 -nodes -keyout "$key" -out "$cert" \
      -days 3650 -subj "/CN=yunpan" >/dev/null 2>&1 \
      || warn "自签名证书生成失败，服务启动时将尝试自动生成或回退 HTTP"
    chmod 600 "$key" 2>/dev/null || true
    chmod 644 "$cert" 2>/dev/null || true
  else
    warn "未找到 openssl，无法生成自签名证书；服务首次启动时会尝试自动生成"
  fi
}

setup_service() {
  info "写入环境变量并安装 systemd 服务..."
  mkdir -p /etc/yunpan
  [ -n "$JWT_SECRET" ] || JWT_SECRET="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  {
    echo "DATA_DIR=${DATA_DIR}"
    echo "PORT=${PORT}"
    echo "HTTPS_PORT=${PORT}"
    echo "HTTP_PORT=80"
    echo "HTTPS_CERT=${DATA_DIR}/tls/cert.pem"
    echo "HTTPS_KEY=${DATA_DIR}/tls/key.pem"
    echo "JWT_SECRET=${JWT_SECRET}"
    [ -n "$INITIAL_ADMIN_PASSWORD" ] && echo "INITIAL_ADMIN_PASSWORD=${INITIAL_ADMIN_PASSWORD}" || true
    # Nginx 前置：Node 只监听内网 HTTP，下载/预览交给 Nginx 直出
    if [ "$USE_NGINX" = "1" ]; then
      echo "BEHIND_NGINX=1"
      echo "USE_X_ACCEL=1"
      echo "BIND_HOST=127.0.0.1"
    fi
  } > /etc/yunpan/yunpan.env
  chmod 640 /etc/yunpan/yunpan.env

  cp -f "$SRC_DIR/deploy/yunpan.service" /etc/systemd/system/yunpan.service
  systemctl daemon-reload
  systemctl enable yunpan >/dev/null 2>&1 || warn "设置开机自启失败"
  systemctl restart yunpan || fail "启动服务失败，请执行 journalctl -u yunpan -e 查看日志"
}

# 可选：Nginx 前置（TLS 终止、静态资源托管、登录限流、文件 X-Accel-Redirect 直出）
setup_nginx() {
  [ "$USE_NGINX" = "1" ] || return 0
  if ! has_nginx; then
    warn "未检测到 nginx，已跳过反代配置"
    warn "安装 nginx 后可手动启用：sed -e 's#__APP_DIR__#${APP_DIR}#g' -e 's#__DATA_DIR__#${DATA_DIR}#g' -e 's#__PORT__#${PORT}#g' ${SRC_DIR}/deploy/nginx.conf > /etc/nginx/conf.d/yunpan.conf"
    return 0
  fi
  info "写入 Nginx 配置 /etc/nginx/conf.d/yunpan.conf ..."
  sed -e "s#__APP_DIR__#${APP_DIR}#g" \
      -e "s#__DATA_DIR__#${DATA_DIR}#g" \
      -e "s#__PORT__#${PORT}#g" \
      "$SRC_DIR/deploy/nginx.conf" > /etc/nginx/conf.d/yunpan.conf
  if ! "$(nginx_bin)" -t >/dev/null 2>&1; then
    warn "Nginx 配置校验失败，请检查 /etc/nginx/conf.d/yunpan.conf，必要时删除与之冲突的 default.conf"
    return 0
  fi
  systemctl enable nginx >/dev/null 2>&1 || true
  systemctl restart nginx || warn "Nginx 重启失败，请手动执行 systemctl restart nginx"
  info "Nginx 已启用：TLS 由 Nginx 终止，Node 仅监听 127.0.0.1:${PORT}"
}

# ------------------------------------------------------------
mkdir -p "$DATA_DIR/tmp" "$DATA_DIR/storage" "$DATA_DIR/mounts"

ensure_node
ensure_cifs
ensure_nginx "$USE_NGINX"
build_web
deploy_files
ensure_config
ensure_tls
setup_service
setup_nginx

echo
info "部署完成，当前版本：${APP_VERSION}"
if [ "$USE_NGINX" = "1" ]; then
  info "健康检查：curl -k https://127.0.0.1/api/health"
else
  info "健康检查：curl -k https://127.0.0.1:${PORT}/api/health"
fi
if [ -n "$INITIAL_ADMIN_PASSWORD" ]; then
  info "管理员账号 admin，初始密码已在 /etc/yunpan/yunpan.env 中指定"
else
  info "管理员初始密码见：${DATA_DIR}/initial-admin-password.txt"
  info "首次登录后请立即修改密码并删除该文件"
fi
info "查看状态：systemctl status yunpan    查看日志：journalctl -u yunpan -ef"