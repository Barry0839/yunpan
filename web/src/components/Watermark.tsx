import React from 'react';
import { useAuth } from '../auth';

/** 转义水印文本，避免姓名中的 & < > 等字符破坏 SVG */
function escapeXml(text: string) {
  const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
  return text.replace(/[&<>"']/g, (c) => map[c]);
}

/**
 * 预览水印：把“姓名 · 工号”以半透明文字平铺在预览内容上方。
 * 覆盖层不接收鼠标事件，不影响图片缩放、PDF 滚动和视频控制。
 */
export function watermarkStyle(text: string): React.CSSProperties {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="150">
<text x="12" y="88" fill="rgba(15,23,42,0.13)" font-size="14" font-family="system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif" transform="rotate(-22 12 88)">${escapeXml(text)}</text>
</svg>`;
  return {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    backgroundImage: `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`,
    backgroundRepeat: 'repeat',
  };
}

/**
 * 当前登录用户的水印覆盖层：姓名 + 工号。
 * 需要放在 position: relative 的容器内，由父容器决定覆盖范围。
 */
export function PreviewWatermark() {
  const { session } = useAuth();
  // 用户名与工号：本系统登录账号即工号，优先用姓名 + 工号，避免水印重复显示同一串数字
  const text = session?.user
    ? [session.user.displayName || session.user.username, session.user.employeeNo].filter(Boolean).join(' · ')
    : '';
  if (!text) return null;
  return <div aria-hidden style={watermarkStyle(text)} />;
}
