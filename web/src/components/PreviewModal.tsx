import React, { useEffect, useState } from 'react';
import { Button, Modal, Space, Spin, Typography, App as AntApp } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { api, downloadMyFile, errMsg, FileNode, formatBytes } from '../api';

function isTextLike(node: FileNode) {
  const mime = node.mime || '';
  const ext = (node.name.split('.').pop() || '').toLowerCase();
  return (
    mime.startsWith('text/') ||
    ['md', 'txt', 'json', 'log', 'xml', 'html', 'js', 'ts', 'css', 'yml', 'yaml', 'ini', 'svg'].includes(ext)
  );
}

export default function PreviewModal({ node, onClose }: { node: FileNode | null; onClose: () => void }) {
  const { message } = AntApp.useApp();
  const [loading, setLoading] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    if (!node) return;
    let objectUrl: string | null = null;
    // cancelled 防止快速切换文件时，旧请求的响应覆盖新预览
    let cancelled = false;
    setLoading(true);
    setUrl(null);
    setText(null);
    api
      .get(`/files/${node.id}/preview`, { responseType: 'blob' })
      .then(async (res) => {
        if (cancelled) return;
        const blob = res.data as Blob;
        const mime = node.mime || '';
        if (isTextLike(node) && (!mime.startsWith('image/') || mime === 'image/svg+xml')) {
          // SVG 也按纯文本展示，避免作为图片加载时执行内嵌脚本
          setText(await blob.text());
        } else {
          objectUrl = URL.createObjectURL(blob);
          setUrl(objectUrl);
        }
      })
      .catch((err) => message.error(errMsg(err)))
      .finally(() => setLoading(false));
    return () => {
      // 组件卸载/切换文件时释放 Blob URL，避免内存泄漏
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [node?.id]);

  const renderBody = () => {
    if (!node) return null;
    if (loading) {
      return (
        <div style={{ height: 320, display: 'grid', placeItems: 'center' }}>
          <Spin tip="正在加载预览..." />
        </div>
      );
    }
    if (text !== null) {
      return (
        <pre
          style={{
            margin: 0,
            maxHeight: 520,
            overflow: 'auto',
            background: '#f8fafc',
            borderRadius: 10,
            padding: 18,
            fontSize: 13,
            lineHeight: 1.8,
            whiteSpace: 'pre-wrap',
          }}
        >
          {text}
        </pre>
      );
    }
    const mime = node.mime || '';
    if (url && mime.startsWith('image/')) {
      return (
        <div style={{ textAlign: 'center', background: '#f8fafc', borderRadius: 10, padding: 16 }}>
          <img src={url} alt={node.name} style={{ maxWidth: '100%', maxHeight: 520 }} />
        </div>
      );
    }
    if (url && mime === 'application/pdf') {
      return <iframe title={node.name} src={url} style={{ width: '100%', height: 540, border: 'none' }} />;
    }
    if (url && mime.startsWith('video/')) {
      return <video src={url} controls style={{ width: '100%', maxHeight: 520 }} />;
    }
    if (url && mime.startsWith('audio/')) {
      return <audio src={url} controls style={{ width: '100%' }} />;
    }
    return (
      <div style={{ padding: '48px 0', textAlign: 'center', color: '#64748b' }}>
        该文件类型暂不支持在线预览，请下载后查看
      </div>
    );
  };

  return (
    <Modal
      open={!!node}
      onCancel={onClose}
      width={900}
      footer={[
        <Button
          key="download"
          icon={<DownloadOutlined />}
          onClick={async () => {
            if (!node) return;
            try {
              await downloadMyFile(node.id, node.name);
            } catch (err) {
              message.error(errMsg(err));
            }
          }}
        >
          下载
        </Button>,
        <Button key="close" onClick={onClose}>
          关闭
        </Button>,
      ]}
      title={
        node ? (
          <Space size={10}>
            <span>{node.name}</span>
            <Typography.Text type="secondary" style={{ fontSize: 12, fontWeight: 400 }}>
              {formatBytes(node.size)}
            </Typography.Text>
          </Space>
        ) : null
      }
    >
      {renderBody()}
    </Modal>
  );
}
