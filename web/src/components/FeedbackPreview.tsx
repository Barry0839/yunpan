import { useEffect, useState } from 'react';
import { Button, Modal, Space, Spin, Typography, App as AntApp } from 'antd';
import { DownloadOutlined, FullscreenExitOutlined, FullscreenOutlined } from '@ant-design/icons';
import { api, errMsg, formatBytes, saveBlobAs } from '../api';
import { DocxViewer } from './DocxViewer';
import { PreviewWatermark } from './Watermark';

export interface FeedbackAttachmentMeta {
  id: number;
  name: string;
  size: number;
  mime: string | null;
}

type PreviewKind = 'image' | 'pdf' | 'video' | 'audio' | 'text' | 'docx' | 'other';

// 纯文本类扩展名：统一按文本渲染，避免浏览器下载或乱码
const TEXT_EXT = [
  'txt', 'log', 'md', 'json', 'xml', 'csv', 'yml', 'yaml', 'ini', 'conf',
  'js', 'ts', 'tsx', 'jsx', 'css', 'html', 'svg', 'sql', 'sh', 'py', 'java', 'c', 'cpp', 'h',
];
const IMAGE_EXT = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'ico'];

function extOf(name: string) {
  return (name.split('.').pop() || '').toLowerCase();
}

/** 按 MIME 与扩展名判定预览方式；svg 按纯文本展示，避免作为图片加载时执行内嵌脚本 */
function kindOf(att: FeedbackAttachmentMeta): PreviewKind {
  const ext = extOf(att.name);
  const mime = (att.mime || '').toLowerCase();
  if (ext === 'docx') return 'docx';
  if (mime === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('audio/')) return 'audio';
  if (mime.startsWith('text/') || TEXT_EXT.includes(ext)) return 'text';
  if ((mime.startsWith('image/') && mime !== 'image/svg+xml') || IMAGE_EXT.includes(ext)) return 'image';
  return 'other';
}

export default function FeedbackPreview({
  attachment,
  onClose,
}: {
  attachment: FeedbackAttachmentMeta | null;
  onClose: () => void;
}) {
  const { message } = AntApp.useApp();
  const [loading, setLoading] = useState(false);
  const [kind, setKind] = useState<PreviewKind>('other');
  const [url, setUrl] = useState<string | null>(null);
  const [text, setText] = useState<string | null>(null);
  const [docx, setDocx] = useState<ArrayBuffer | null>(null);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    // 切换附件时退出全屏，避免上一个文件的显示状态影响下一个
    setFullscreen(false);
  }, [attachment?.id]);

  useEffect(() => {
    if (!attachment) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    const nextKind = kindOf(attachment);
    setKind(nextKind);
    setUrl(null);
    setText(null);
    setDocx(null);
    if (nextKind === 'other') return;
    setLoading(true);
    (async () => {
      try {
        if (nextKind === 'docx') {
          // docx 需要原始字节交给前端渲染器，inline 接口会把非安全类型降级为纯文本，因此走下载接口
          const res = await api.get(`/feedback/attachments/${attachment.id}/download`, {
            responseType: 'arraybuffer',
          });
          if (!cancelled) setDocx(res.data as ArrayBuffer);
          return;
        }
        // inline 接口对 html/svg 等主动内容已降级为 text/plain，预览不会执行脚本
        const res = await api.get(`/feedback/attachments/${attachment.id}/download`, {
          params: { inline: 1 },
          responseType: 'blob',
        });
        if (cancelled) return;
        const blob = res.data as Blob;
        if (nextKind === 'text') {
          setText(await blob.text());
        } else {
          objectUrl = URL.createObjectURL(new Blob([blob], { type: blob.type || attachment.mime || '' }));
          setUrl(objectUrl);
        }
      } catch (err) {
        if (!cancelled) message.error(errMsg(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [attachment?.id]);

  const download = async () => {
    if (!attachment) return;
    try {
      const res = await api.get(`/feedback/attachments/${attachment.id}/download`, { responseType: 'blob' });
      await saveBlobAs(res.data as Blob, attachment.name);
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  // 全屏时按视口高度铺满预览区，普通模式固定 520px（与文件预览保持一致）
  const bodyHeight = fullscreen ? 'calc(100vh - 216px)' : 520;

  const renderBody = () => {
    if (!attachment) return null;
    if (kind === 'other') {
      return (
        <div style={{ padding: '48px 0', textAlign: 'center', color: '#64748b' }}>
          该附件类型暂不支持在线预览，请下载后查看
        </div>
      );
    }
    if (loading) {
      return (
        <div style={{ height: 320, display: 'grid', placeItems: 'center' }}>
          <Spin tip="正在加载预览..." />
        </div>
      );
    }
    if (docx) return <DocxViewer data={docx} maxHeight={bodyHeight} />;
    if (text !== null) {
      return (
        <pre
          style={{
            margin: 0,
            maxHeight: bodyHeight,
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
    if (url && kind === 'image') {
      return (
        <div style={{ textAlign: 'center', background: '#f8fafc', borderRadius: 10, padding: 16 }}>
          <img src={url} alt={attachment.name} style={{ maxWidth: '100%', maxHeight: bodyHeight }} />
        </div>
      );
    }
    if (url && kind === 'pdf') {
      return (
        <iframe
          title={attachment.name}
          src={url}
          style={{ width: '100%', height: fullscreen ? 'calc(100vh - 208px)' : 540, border: 'none' }}
        />
      );
    }
    if (url && kind === 'video') {
      return <video src={url} controls style={{ width: '100%', maxHeight: bodyHeight }} />;
    }
    if (url && kind === 'audio') {
      return <audio src={url} controls style={{ width: '100%' }} />;
    }
    return null;
  };

  return (
    <Modal
      open={!!attachment}
      onCancel={onClose}
      width={fullscreen ? '100vw' : 900}
      // 管理员从详情抽屉中打开预览，需要高于抽屉层级
      zIndex={1100}
      centered={!fullscreen}
      style={fullscreen ? { top: 0, maxWidth: '100vw', margin: 0, paddingBottom: 0 } : undefined}
      styles={fullscreen ? { body: { height: 'calc(100vh - 118px)', overflow: 'auto', paddingTop: 12 } } : undefined}
      footer={[
        <Button
          key="fullscreen"
          icon={fullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
          onClick={() => setFullscreen((v) => !v)}
        >
          {fullscreen ? '退出全屏' : '全屏'}
        </Button>,
        <Button key="download" icon={<DownloadOutlined />} onClick={download}>
          下载
        </Button>,
        <Button key="close" onClick={onClose}>
          关闭
        </Button>,
      ]}
      title={
        attachment ? (
          <Space size={10}>
            <span>{attachment.name}</span>
            <Typography.Text type="secondary" style={{ fontSize: 12, fontWeight: 400 }}>
              {formatBytes(attachment.size)}
            </Typography.Text>
          </Space>
        ) : null
      }
    >
      <div style={{ position: 'relative' }}>
        {renderBody()}
        {/* 预览水印：与文件预览、分享预览保持一致，显示姓名 + 工号防止截图外泄 */}
        <PreviewWatermark />
      </div>
    </Modal>
  );
}
