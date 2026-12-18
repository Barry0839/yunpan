import { useEffect, useRef } from 'react';
import { renderAsync } from 'docx-preview';

/**
 * 使用 docx-preview 在浏览器端渲染 .docx（保留段落、表格、图片等排版）。
 * 渲染结果写入容器 DOM，组件卸载/切换文件时清空，避免残留。
 */
export function DocxViewer({ data, maxHeight }: { data: Blob | ArrayBuffer; maxHeight: number | string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    el.innerHTML = '';
    renderAsync(data, el, undefined, { inWrapper: true, breakPages: true, useBase64URL: true }).catch(() => {
      if (!cancelled) el.textContent = '文档渲染失败，请下载后查看';
    });
    return () => {
      cancelled = true;
      el.innerHTML = '';
    };
  }, [data]);
  return (
    <div
      ref={ref}
      style={{
        maxHeight,
        minHeight: 200,
        overflow: 'auto',
        background: '#f1f5f9',
        borderRadius: 10,
        padding: 12,
      }}
    />
  );
}
