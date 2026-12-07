import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Empty, Input, List, Modal, Space, Spin, Tag, Typography, App as AntApp } from 'antd';
import {
  ArrowLeftOutlined,
  CloudServerOutlined,
  DownloadOutlined,
  EyeOutlined,
  FolderFilled,
  LockOutlined,
} from '@ant-design/icons';
import { useParams } from 'react-router-dom';
import { api, errMsg, formatBytes, formatTime } from '../api';
import { NodeIcon } from '../components/NodeIcon';

interface PublicNode {
  id: number;
  name: string;
  type: 'file' | 'folder';
  size: number;
  mime: string | null;
}

interface PublicInfo {
  token: string;
  status: string;
  needPassword: boolean;
  expireAt: string | null;
  maxDownloads: number | null;
  downloadCount: number;
  node: PublicNode | null;
  children: PublicNode[];
}

const STATUS_TEXT: Record<string, string> = {
  expired: '该分享已过期',
  disabled: '该分享已被取消',
  exhausted: '该分享的下载次数已用尽',
};

export default function PublicShare() {
  const { token = '' } = useParams();
  const { message } = AntApp.useApp();
  const [info, setInfo] = useState<PublicInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [children, setChildren] = useState<PublicNode[]>([]);
  const [stack, setStack] = useState<{ id: number; name: string }[]>([]);
  const [preview, setPreview] = useState<{ node: PublicNode; text?: string; url?: string; mode: string } | null>(
    null
  );

  const base = `/api/public/shares/${token}`;

  const query = (extra: Record<string, string> = {}) => {
    const params = new URLSearchParams();
    if (password) params.set('password', password);
    Object.entries(extra).forEach(([k, v]) => params.set(k, v));
    return params.toString();
  };

  const fetchInfo = async (pwd?: string) => {
    setLoading(true);
    try {
      const res = await api.get(`/public/shares/${token}`, { params: pwd ? { password: pwd } : {} });
      setInfo(res.data);
      // 后端在提取码不正确时不会返回 node；只有拿到 node 才视为解锁成功
      if (res.data.node && (!res.data.needPassword || pwd)) {
        setUnlocked(true);
        setChildren(res.data.children || []);
        setStack(res.data.node.type === 'folder' ? [{ id: res.data.node.id, name: res.data.node.name }] : []);
      }
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInfo();
  }, [token]);

  const verify = async () => {
    if (!password.trim()) {
      message.warning('请输入提取码');
      return;
    }
    setVerifying(true);
    try {
      await api.post(`/public/shares/${token}/verify`, { password });
      await fetchInfo(password);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setVerifying(false);
    }
  };

  const openFolder = async (node: PublicNode) => {
    try {
      // 进入子目录时把目录压入栈，用于“返回上级”；后端会校验目录必须在分享子树内
      const res = await api.get(`/public/shares/${token}/children`, {
        params: { dirId: node.id, ...(password ? { password } : {}) },
      });
      setChildren(res.data.items);
      setStack((prev) => [...prev, { id: node.id, name: node.name }]);
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  const goBack = async () => {
    if (stack.length <= 1) return;
    const next = stack.slice(0, -1);
    const target = next[next.length - 1];
    try {
      const res = await api.get(`/public/shares/${token}/children`, {
        params: { dirId: target.id, ...(password ? { password } : {}) },
      });
      setChildren(res.data.items);
      setStack(next);
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  const download = (node: PublicNode) => {
    // 通过隐藏链接触发浏览器原生下载；下载后延迟刷新信息，更新剩余下载次数
    const a = document.createElement('a');
    a.href = `${base}/download?${query({ nodeId: String(node.id) })}`;
    a.download = node.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => fetchInfo(password), 1200);
  };

  const previewNode = async (node: PublicNode) => {
    const mime = node.mime || '';
    const ext = (node.name.split('.').pop() || '').toLowerCase();
    const textLike =
      mime.startsWith('text/') ||
      ['md', 'txt', 'json', 'log', 'xml', 'html', 'js', 'ts', 'yml', 'yaml', 'ini', 'svg'].includes(ext);
    if (mime.startsWith('image/') && mime !== 'image/svg+xml') {
      setPreview({ node, url: `${base}/preview?${query({ nodeId: String(node.id) })}`, mode: 'image' });
      return;
    }
    if (mime === 'application/pdf') {
      setPreview({ node, url: `${base}/preview?${query({ nodeId: String(node.id) })}`, mode: 'pdf' });
      return;
    }
    if (textLike) {
      try {
        const res = await fetch(`${base}/preview?${query({ nodeId: String(node.id) })}`);
        if (!res.ok) throw new Error('预览失败');
        const text = await res.text();
        setPreview({ node, text, mode: 'text' });
      } catch {
        message.warning('该文件暂不支持在线预览，请下载查看');
      }
      return;
    }
    message.info('该文件类型暂不支持在线预览，请下载查看');
  };

  const statusAlert = useMemo(() => {
    if (!info || info.status === 'active') return null;
    return (
      <Alert
        type="warning"
        showIcon
        message={STATUS_TEXT[info.status] || '该分享当前不可用'}
        style={{ marginBottom: 18 }}
      />
    );
  }, [info]);

  const showPasswordGate = info && info.needPassword && !unlocked;

  return (    <div className="public-wrap">
      <div className="public-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div
            className="mark"
            style={{
              width: 38,
              height: 38,
              borderRadius: 11,
              background: 'linear-gradient(135deg,#2563eb,#38bdf8)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              fontSize: 18,
            }}
          >
            <CloudServerOutlined />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>企业云盘 · 文件分享</div>
            <div className="weak">CloudVault 外链只读访问</div>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '64px 0', textAlign: 'center' }}>
            <Spin tip="正在加载分享内容..." />
          </div>
        ) : !info ? (
          <Empty description="分享不存在或链接有误" />
        ) : (
          <>
            {statusAlert}
            {showPasswordGate ? (
              <div style={{ padding: '8px 0 4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <LockOutlined style={{ color: '#2563eb' }} />
                  <Typography.Text strong>该分享已设置提取码</Typography.Text>
                </div>
                <Space.Compact style={{ width: '100%' }}>
                  <Input.Password
                    placeholder="请输入提取码"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onPressEnter={verify}
                    maxLength={8}
                  />
                  <Button type="primary" loading={verifying} onClick={verify}>
                    访问
                  </Button>
                </Space.Compact>
                <div className="weak" style={{ marginTop: 12 }}>
                  提示：演示外链「云盘使用指南」的提取码为 1234
                </div>
              </div>
            ) : info.node ? (
              <>
                <div
                  style={{
                    display: 'flex',
                    gap: 14,
                    alignItems: 'center',
                    padding: 16,
                    background: '#f8fafc',
                    borderRadius: 12,
                    marginBottom: 16,
                  }}
                >
                  <NodeIcon node={info.node} size={44} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 15, wordBreak: 'break-all' }}>{info.node.name}</div>
                    <div className="weak" style={{ marginTop: 4 }}>
                      {info.node.type === 'folder' ? '文件夹' : formatBytes(info.node.size)} · 下载{' '}
                      {info.downloadCount}
                      {info.maxDownloads ? ` / ${info.maxDownloads}` : ''} 次
                      {info.expireAt ? ` · 有效期至 ${formatTime(info.expireAt)}` : ' · 长期有效'}
                    </div>
                  </div>
                  {info.node.type === 'file' && (
                    <Space direction="vertical">
                      <Button type="primary" icon={<DownloadOutlined />} onClick={() => download(info.node!)}>
                        下载
                      </Button>
                      <Button icon={<EyeOutlined />} onClick={() => previewNode(info.node!)}>
                        预览
                      </Button>
                    </Space>
                  )}
                </div>

                {info.node.type === 'folder' && (
                  <>
                    {stack.length > 1 && (
                      <Button type="link" icon={<ArrowLeftOutlined />} onClick={goBack} style={{ paddingLeft: 0 }}>
                        返回上级
                      </Button>
                    )}
                    <List
                      bordered
                      locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="空文件夹" /> }}
                      dataSource={children}
                      renderItem={(item) => (
                        <List.Item
                          actions={[
                            item.type === 'file' ? (
                              <Button key="p" type="link" size="small" onClick={() => previewNode(item)}>
                                预览
                              </Button>
                            ) : null,
                            item.type === 'file' ? (
                              <Button
                                key="d"
                                type="link"
                                size="small"
                                icon={<DownloadOutlined />}
                                onClick={() => download(item)}
                              >
                                下载
                              </Button>
                            ) : (
                              <Button key="o" type="link" size="small" onClick={() => openFolder(item)}>
                                打开
                              </Button>
                            ),
                          ].filter(Boolean)}
                        >
                          <List.Item.Meta
                            avatar={
                              item.type === 'folder' ? (
                                <FolderFilled style={{ fontSize: 22, color: '#2563eb' }} />
                              ) : (
                                <NodeIcon node={item} />
                              )
                            }
                            title={
                              <a onClick={() => (item.type === 'folder' ? openFolder(item) : previewNode(item))}>
                                {item.name}
                              </a>
                            }
                            description={item.type === 'folder' ? '文件夹' : formatBytes(item.size)}
                          />
                        </List.Item>
                      )}
                    />
                  </>
                )}
              </>
            ) : (
              <Empty description="分享内容不可用" />
            )}
          </>
        )}

        <div style={{ marginTop: 22, fontSize: 12, color: '#94a3b8', textAlign: 'center' }}>
          由企业云盘 CloudVault 生成 · 请勿将链接转发给无关人员
        </div>
      </div>

      <Modal
        open={!!preview}
        title={preview?.node.name}
        onCancel={() => setPreview(null)}
        width={860}
        footer={
          preview ? (
            <Button type="primary" icon={<DownloadOutlined />} onClick={() => download(preview.node)}>
              下载
            </Button>
          ) : null
        }
      >
        {preview?.mode === 'image' && (
          <div style={{ textAlign: 'center' }}>
            <img src={preview.url} alt={preview.node.name} style={{ maxWidth: '100%', maxHeight: 520 }} />
          </div>
        )}
        {preview?.mode === 'pdf' && (
          <iframe src={preview.url} title={preview.node.name} style={{ width: '100%', height: 540, border: 'none' }} />
        )}
        {preview?.mode === 'text' && (
          <pre
            style={{
              maxHeight: 520,
              overflow: 'auto',
              background: '#f8fafc',
              padding: 18,
              borderRadius: 10,
              fontSize: 13,
              lineHeight: 1.8,
              whiteSpace: 'pre-wrap',
            }}
          >
            {preview.text}
          </pre>
        )}
      </Modal>
    </div>
  );
}
