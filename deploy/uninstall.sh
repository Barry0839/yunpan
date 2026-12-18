#!/usr/bin/env bash
#
# 企业云盘（YunPan）卸载脚本
#
# 用法（需以 root 执行）：
#   bash deploy/uninstall.sh                 # 卸载程序，保留数据目录
#   bash deploy/uninstall.sh --purge-data    # 卸载程序并彻底删除数据目录
#
# 两种方式都会删除 /opt/yunpan-backups（升级备份目录），需要留档请先自行拷贝。
#
set -euo pipefail

APP_DIR="/opt/yunpan"
DATA_DIR="/var/lib/yunpan"
BACKUP_ROOT="/opt/yunpan-backups"
SERVICE="yunpan"

info() { echo -e "\033[1;32m[uninstall]\033[0m $*"; }
warn() { echo -e "\033[1;33m[warn]\033[0m $*"; }
fail() { echo -e "\033[1;31m[error]\033[0m $*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || fail "请以 root 运行本脚本"

PURGE=0
[ "${1:-}" = "--purge-data" ] && PURGE=1

# 1. 停止并禁用服务
if systemctl list-unit-files 2>/dev/null | grep -q "^${SERVICE}.service"; then
  info "停止服务 ${SERVICE} ..."
  systemctl stop "$SERVICE" 2>/dev/null || true
  systemctl disable "$SERVICE" 2>/dev/null || true
fi

# 2. 卸载由应用建立的 SMB 挂载（挂载点位于数据目录 mounts 下）
if [ -d "$DATA_DIR/mounts" ]; then
  info "卸载 SMB 挂载 ..."
  # 无匹配挂载时 grep 返回 1，不能让 pipefail 中断后续卸载流程
  grep "$DATA_DIR/mounts/" /proc/mounts 2>/dev/null | awk '{print $2}' | while read -r mp; do
    umount "$mp" 2>/dev/null || warn "无法卸载：${mp}（可稍后手动 umount）"
  done || true
fi

# 彻底删除数据前必须确认 SMB 已卸载，避免 rm -rf 进入挂载点并删除共享文件
if [ "$PURGE" -eq 1 ] && [ -d "$DATA_DIR/mounts" ] \
  && grep -q "$DATA_DIR/mounts/" /proc/mounts 2>/dev/null; then
  fail "仍存在未卸载的 SMB 挂载，已终止；请手动 umount 后重试"
fi

# 3. 删除服务单元与环境变量
info "移除 systemd 服务与环境变量 ..."
rm -f "/etc/systemd/system/${SERVICE}.service"
rm -f "/etc/yunpan/yunpan.env"
rmdir /etc/yunpan 2>/dev/null || true
systemctl daemon-reload

# 4. 移除 Nginx 反代配置（只删本应用的配置，不卸载系统 Nginx，避免影响其他站点）
if [ -f /etc/nginx/conf.d/yunpan.conf ]; then
  info "移除 Nginx 反代配置 /etc/nginx/conf.d/yunpan.conf ..."
  rm -f /etc/nginx/conf.d/yunpan.conf
  if command -v nginx >/dev/null 2>&1 || [ -x /usr/sbin/nginx ]; then
    systemctl reload nginx 2>/dev/null || systemctl restart nginx 2>/dev/null \
      || warn "Nginx 配置已删除，但重载失败，请手动执行 systemctl reload nginx"
  fi
fi

# 5. 删除应用目录
if [ -d "$APP_DIR" ]; then
  info "删除应用目录 ${APP_DIR} ..."
  rm -rf "$APP_DIR"
fi

# 6. 删除升级备份目录（每次升级产生的 /opt/yunpan-backups/<时间戳>，卸载时一并清理）
if [ -d "$BACKUP_ROOT" ]; then
  info "删除升级备份目录 ${BACKUP_ROOT} ..."
  rm -rf "$BACKUP_ROOT"
fi

# 7. 清理数据目录（仅 --purge-data 时执行）
if [ "$PURGE" -eq 1 ]; then
  info "删除数据目录 ${DATA_DIR} ..."
  rm -rf "$DATA_DIR"
else
  info "已保留数据目录：${DATA_DIR}（如需彻底删除请加 --purge-data）"
fi

echo
info "卸载完成。"