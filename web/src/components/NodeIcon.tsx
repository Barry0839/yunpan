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
  const mime = node.mime || '';
  const ext = (node.name.split('.').pop() || '').toLowerCase();
  if (mime.startsWith('image/')) return { icon: <FileImageOutlined />, bg: '#ecfdf5', color: '#059669' };
  if (mime === 'application/pdf' || ext === 'pdf')
    return { icon: <FilePdfOutlined />, bg: '#fef2f2', color: '#dc2626' };
  if (mime.startsWith('video/')) return { icon: <VideoCameraOutlined />, bg: '#fff7ed', color: '#ea580c' };
  if (mime.startsWith('audio/')) return { icon: <CustomerServiceOutlined />, bg: '#f5f3ff', color: '#7c3aed' };
  if (
    mime.includes('zip') ||
    mime.includes('compressed') ||
    ['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)
  )
    return { icon: <FileZipOutlined />, bg: '#fefce8', color: '#ca8a04' };
  if (['xls', 'xlsx', 'csv'].includes(ext) || mime.includes('spreadsheet'))
    return { icon: <FileExcelOutlined />, bg: '#ecfdf5', color: '#16a34a' };
  if (['doc', 'docx'].includes(ext) || mime.includes('word'))
    return { icon: <FileWordOutlined />, bg: '#eff6ff', color: '#2563eb' };
  if (['ppt', 'pptx'].includes(ext) || mime.includes('presentation'))
    return { icon: <FilePptOutlined />, bg: '#fff7ed', color: '#ea580c' };
  if (['md', 'txt', 'json', 'log', 'xml', 'html', 'js', 'ts', 'css', 'yml', 'yaml', 'ini'].includes(ext))
    return { icon: <FileTextOutlined />, bg: '#f1f5f9', color: '#475569' };
  return { icon: <FileOutlined />, bg: '#f1f5f9', color: '#64748b' };
}

export function NodeIcon({ node, size = 32 }: { node: Pick<FileNode, 'type' | 'mime' | 'name'>; size?: number }) {
  const visual = nodeVisual(node);
  return (
    <div
      className="file-icon"
      style={{ background: visual.bg, color: visual.color, width: size, height: size }}
    >
      {visual.icon}
    </div>
  );
}
