import React from 'react';
import {
  FolderFilled,
  FileImageOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  FileZipOutlined,
  FileExcelOutlined,
  FileWordOutlined,
  FilePptOutlined,
  VideoCameraOutlined,
  CustomerServiceOutlined,
  FileOutlined,
} from '@ant-design/icons';
import { FileNode } from '../api';

export function nodeVisual(node: Pick<FileNode, 'type' | 'mime' | 'name'>) {
  if (node.type === 'folder') {
    return { icon: <FolderFilled />, bg: '#eff6ff', color: '#2563eb' };
  }
  const mime = (node.mime || '').toLowerCase();
  const ext = (node.name.split('.').pop() || '').toLowerCase();
  // 按扩展名优先识别：部分浏览器/旧数据会把 mime 存成 application/octet-stream，
  // 仅靠 mime 会退化成通用图标，因此扩展名与 mime 取并集判断
  if (mime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'ico', 'svg', 'tif', 'tiff'].includes(ext))
    return { icon: <FileImageOutlined />, bg: '#ecfdf5', color: '#059669' };
  if (mime === 'application/pdf' || ext === 'pdf')
    return { icon: <FilePdfOutlined />, bg: '#fef2f2', color: '#dc2626' };
  if (
    mime.startsWith('video/') ||
    ['mp4', 'mov', 'avi', 'mkv', 'wmv', 'flv', 'webm', 'm4v', 'mpg', 'mpeg', 'rmvb'].includes(ext)
  )
    return { icon: <VideoCameraOutlined />, bg: '#fff7ed', color: '#ea580c' };
  if (mime.startsWith('audio/') || ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a', 'wma', 'ape'].includes(ext))
    return { icon: <CustomerServiceOutlined />, bg: '#f5f3ff', color: '#7c3aed' };
  if (
    mime.includes('zip') ||
    mime.includes('compressed') ||
    ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'iso'].includes(ext)
  )
    return { icon: <FileZipOutlined />, bg: '#fefce8', color: '#ca8a04' };
  if (['xls', 'xlsx', 'csv', 'et', 'ods'].includes(ext) || mime.includes('spreadsheet') || mime.includes('excel'))
    return { icon: <FileExcelOutlined />, bg: '#ecfdf5', color: '#16a34a' };
  if (['doc', 'docx', 'wps', 'odt', 'rtf'].includes(ext) || mime.includes('word') || mime.includes('wordprocessing'))
    return { icon: <FileWordOutlined />, bg: '#eff6ff', color: '#2563eb' };
  if (['ppt', 'pptx', 'dps', 'odp'].includes(ext) || mime.includes('presentation') || mime.includes('powerpoint'))
    return { icon: <FilePptOutlined />, bg: '#fff7ed', color: '#ea580c' };
  if (
    ['md', 'markdown', 'txt', 'json', 'log', 'xml', 'html', 'js', 'ts', 'css', 'yml', 'yaml', 'ini', 'conf'].includes(ext) ||
    mime.startsWith('text/') ||
    mime.includes('json') ||
    mime.includes('xml')
  )
    return { icon: <FileTextOutlined />, bg: '#f1f5f9', color: '#475569' };
  return { icon: <FileOutlined />, bg: '#f1f5f9', color: '#64748b' };
}

export function NodeIcon({ node, size = 32 }: { node: Pick<FileNode, 'type' | 'mime' | 'name'>; size?: number }) {
  const visual = nodeVisual(node);
  return (
    <div
      className="file-icon"
      style={{
        background: visual.bg,
        color: visual.color,
        width: size,
        height: size,
        // 图标随容器等比放大；列表默认 32px 时仍为 16px，与原有样式一致
        fontSize: Math.round(size * 0.5),
      }}
    >
      {visual.icon}
    </div>
  );
}
