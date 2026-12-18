import React, { useEffect, useState } from 'react';
import { Button, Modal, Space, Spin, Tooltip, Typography, App as AntApp } from 'antd';
import { DownloadOutlined, FullscreenExitOutlined, FullscreenOutlined } from '@ant-design/icons';
import { api, downloadMyFile, errMsg, FileNode, formatBytes, saveBlobAs } from '../api';
import { useAuth } from '../auth';
import { decryptBuffer, getPersonalKeyRaw, isEncryptedPayload } from '../crypto';
import { PreviewWatermark } from './Watermark';
import { DocxViewer } from './DocxViewer';
import { CadViewer, OfficeDocViewer, OfficeSlidesViewer, VisioViewer } from './OfficeViewers';

// 需要走浏览器端专用渲染器的 Office / 图纸格式
const OFFICE_KIND: Record<string, 'doc' | 'docx' | 'slides' | 'visio' | 'cad'> = {
  doc: 'doc',
  docx: 'docx',
  ppt: 'slides',
  pptx: 'slides',
  vsdx: 'visio',
  dwg: 'cad',
};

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
  const { session } = useAuth();
  // 用户组关闭下载权限时，预览弹窗只保留查看能力
  const canDownload = session?.group.allowDownload !== false;
  const [loading, setLoading] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [text, setText] = useState<string | null>(null);
  // Office/图纸类文件统一取原始字节，交给浏览器端渲染器还原版式
  const [office, setOffice] = useState<{ kind: 'doc' | 'docx' | 'slides' | 'visio' | 'cad'; data: ArrayBuffer } | null>(
    null
  );
  // 全屏预览：弹窗铺满视口，内容区按视口高度自适应，适合查看大图与长文档
  const [fullscreen, setFullscreen] = useState(false);

  /** 加密文件：服务端只返回密文，在本机用个人空间密钥解密后再预览/下载 */
  const decryptIfNeeded = async (buf: ArrayBuffer): Promise<ArrayBuffer> => {
    if (!node?.encrypted) return buf;
    // 历史文件可能被标记为加密但实际是明文，无密文头时直接按原内容使用
    if (!isEncryptedPayload(buf)) return buf;
    const raw = session ? getPersonalKeyRaw(session.user.id) : null;
    if (!raw) throw new Error('本机缺少个人空间密钥，请先在「我的文件 → 加密密钥」中导入密钥备份');
    return decryptBuffer(buf, raw);
  };

  /** 加密文件的统一下载入口：取密文 → 本机解密 → 保存明文 */
  const downloadNode = async (target: FileNode) => {
    if (!target.encrypted) {
      await downloadMyFile(target.id, target.name);
      return;
    }
    const res = await api.get(`/files/${target.id}/download`, { responseType: 'arraybuffer' });
    const plain = await decryptIfNeeded(res.data);
    saveBlobAs(new Blob([plain], { type: target.mime || 'application/octet-stream' }), target.name);
  };

  useEffect(() => {
    if (!node) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    const ext = (node.name.split('.').pop() || '').toLowerCase();
    setLoading(true);
    setUrl(null);
    setText(null);
    setOffice(null);
    setFullscreen(false);
    (async () => {
      try {
        const kind = OFFICE_KIND[ext];
        if (kind) {
          // .doc/.docx/.ppt/.pptx/.vsdx/.dwg 由前端渲染器按原版式还原；加密文件先在本机解密
          const res = await api.get(`/files/${node.id}/preview`, { responseType: 'arraybuffer' });
          const data = node.encrypted ? await decryptIfNeeded(res.data) : (res.data as ArrayBuffer);
          if (!cancelled) setOffice({ kind, data });
        } else {
          const res = await api.get(`/files/${node.id}/preview`, { responseType: 'blob' });
          if (cancelled) return;
          let blob = res.data as Blob;
          if (node.encrypted) {
            const plain = await decryptIfNeeded(await blob.arrayBuffer());
            blob = new Blob([plain], { type: node.mime || 'application/octet-stream' });
          }
          const mime = node.mime || '';
          if (isTextLike(node) && (!mime.startsWith('image/') || mime === 'image/svg+xml')) {
            // SVG 也按纯文本展示，避免作为图片加载时执行内嵌脚本
            setText(await blob.text());
          } else {
            objectUrl = URL.createObjectURL(blob);
            setUrl(objectUrl);
          }
        }
      } catch (err) {
        if (!cancelled) message.error(errMsg(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      // 组件卸载/切换文件时释放 Blob URL，避免内存泄漏
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [node?.id]);

  const renderBody = () => {
    if (!node) return null;
    // 全屏时按视口高度留出标题栏与底部按钮的空间
    const mediaMax = fullscreen ? 'calc(100vh - 216px)' : 520;
    if (loading) {
      return (
        <div style={{ height: 320, display: 'grid', placeItems: 'center' }}>
          <Spin tip="正在加载预览..." />
        </div>
      );
    }
    if (office) {
      if (office.kind === 'docx') return <DocxViewer data={office.data} maxHeight={mediaMax} />;
      if (office.kind === 'doc')
        return (
          <OfficeDocViewer
            data={office.data}
            height={mediaMax}
            fallbackText={async () =>
              // 加密文件服务端无法提取文本（只有密文），不做明文回退
              node.encrypted ? null : ((await api.get(`/files/${node.id}/doc-text`)).data?.text ?? null)
            }
          />
        );
      if (office.kind === 'slides') return <OfficeSlidesViewer data={office.data} height={mediaMax} />;
      if (office.kind === 'visio') return <VisioViewer data={office.data} height={mediaMax} />;
      return <CadViewer data={office.data} name={node.name} height={mediaMax} />;
    }
    if (text !== null) {
      return (
        <pre
          style={{
            margin: 0,
            maxHeight: mediaMax,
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
          <img src={url} alt={node.name} style={{ maxWidth: '100%', maxHeight: mediaMax }} />
        </div>
      );
    }
    if (url && mime === 'application/pdf') {
      return (
        <iframe
          title={node.name}
          src={url}
          style={{ width: '100%', height: fullscreen ? 'calc(100vh - 208px)' : 540, border: 'none' }}
        />
      );
    }
    if (url && mime.startsWith('video/')) {
      return <video src={url} controls style={{ width: '100%', maxHeight: mediaMax }} />;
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
      width={fullscreen ? '100vw' : 900}
      style={fullscreen ? { top: 0, maxWidth: '100vw', margin: 0, paddingBottom: 0 } : undefined}
      styles={fullscreen ? { body: { height: 'calc(100vh - 118px)', overflow: 'auto', paddingTop: 12 } } : undefined}
      footer={[
        <Button
          key="full"
          icon={fullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
          onClick={() => setFullscreen((v) => !v)}
        >
          {fullscreen ? '退出全屏' : '全屏'}
        </Button>,
        <Tooltip key="download" title={canDownload ? '' : '当前用户组未开启下载权限'}>
          <span>
            <Button
              icon={<DownloadOutlined />}
              disabled={!canDownload}
              onClick={async () => {
                if (!node) return;
                try {
                  await downloadNode(node);
                } catch (err) {
                  message.error(errMsg(err));
                }
              }}
            >
              下载
            </Button>
          </span>
        </Tooltip>,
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
      <div style={{ position: 'relative' }}>
        {renderBody()}
        <PreviewWatermark />
      </div>
    </Modal>
  );
}
