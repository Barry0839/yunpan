import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Empty, Input, List, Modal, Space, Spin, Tag, Tooltip, Typography, App as AntApp } from 'antd';
import {
  ArrowLeftOutlined,
  CloudServerOutlined,
  DownloadOutlined,
  EyeOutlined,
  FolderFilled,
  FullscreenExitOutlined,
  FullscreenOutlined,
  LockOutlined,
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { api, errMsg, formatBytes, formatTime, saveBlobAs } from '../api';
import { NodeIcon } from '../components/NodeIcon';
import { PreviewWatermark } from '../components/Watermark';
import { DocxViewer } from '../components/DocxViewer';
import { CadViewer, OfficeDocViewer, OfficeSlidesViewer, VisioViewer } from '../components/OfficeViewers';
import { useAuth } from '../auth';
import { decryptBuffer, fragmentToKey, isEncryptedPayload } from '../crypto';

interface PublicNode {
  id: number;
  name: string;
  type: 'file' | 'folder';
  size: number;
  mime: string | null;
  /** true 表示服务端保存的是密文，需用分享链接 # 片段中的密钥在本机解密 */
  encrypted?: boolean;
  /** personal 表示分享内容位于分享者的个人空间（目录本身不加密，其子文件为密文） */
  space?: 'normal' | 'personal';
  /** 服务端密文格式：YPC1=旧版共用主密钥，YPC2=一文件一密钥；null 表示非密文 */
  cipher?: 'YPC1' | 'YPC2' | null;
  /** 内容版本号（对象哈希前 12 位），与链接中的 v 比对可识别「文件在分享后被更新」 */
  contentTag?: string | null;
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
  pending: '该分享正在等待部门管理员审批，审批通过后方可访问',
  rejected: '该分享未通过部门管理员审批，暂不可访问',
};

/** 从地址栏 # 片段解析解密密钥与内容版本号；片段缺失或不合法时返回空密钥（按“未携带密钥”处理） */
function readHash(): { key: string; tag: string } {
  const hash = window.location.hash;
  const keyMatch = hash.match(/key=([^&]+)/);
  if (!keyMatch) return { key: '', tag: '' };
  const tagMatch = hash.match(/[&]v=([^&]+)/);
  try {
    return {
      key: fragmentToKey(decodeURIComponent(keyMatch[1])),
      tag: tagMatch ? decodeURIComponent(tagMatch[1]) : '',
    };
  } catch {
    return { key: '', tag: '' };
  }
}

/** 校验解密失败的真实原因：旧版格式 / 文件已被更新（旧链接失效）/ 密钥与文件不对应 */
function explainDecryptFailure(node: PublicNode, buf: ArrayBuffer, linkTag: string): string {
  const magic = String.fromCharCode(...new Uint8Array(buf).subarray(0, 4));
  if (magic === 'YPC1') {
    return '解密失败：该文件是旧版加密格式（所有文件共用一把密钥），当前密钥无法解开。请分享者重新上传该文件后再分享';
  }
  if (linkTag && node.contentTag && linkTag !== node.contentTag) {
    return '解密失败：该文件在分享后被更新过，旧链接里的密钥已失效。请分享者在「我的分享」中重新复制最新链接';
  }
  return '解密失败：链接里的密钥与该文件不匹配（链接可能来自其他浏览器或上一次分享）。请分享者重新复制最新链接；若仍失败，请让分享者重新上传后再分享';
}

export default function PublicShare() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const { message } = AntApp.useApp();
  const { session } = useAuth();
  // 用户组关闭下载权限时，分享内容仅支持在线预览
  const canDownload = session?.group.allowDownload !== false;
  const [info, setInfo] = useState<PublicInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<'login' | 'forbidden' | null>(null);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [children, setChildren] = useState<PublicNode[]>([]);
  const [stack, setStack] = useState<{ id: number; name: string }[]>([]);
  const [preview, setPreview] = useState<{
    node: PublicNode;
    text?: string;
    url?: string;
    data?: ArrayBuffer;
    mode: string;
  } | null>(null);
  // 全屏预览：分享页同样支持铺满视口查看大图与 PDF
  const [fullscreen, setFullscreen] = useState(false);
  // 个人空间分享未携带密钥时，允许接收人手动粘贴分享者提供的密钥或完整链接
  const [manualKey, setManualKey] = useState('');
  const [manualTag, setManualTag] = useState('');
  const [keyInput, setKeyInput] = useState('');

  // api 实例已配置 baseURL=/api，这里只拼接业务路径，避免出现 /api/api 前缀导致 404
  const base = `/public/shares/${token}`;

  // 加密分享的密钥只存在于链接 # 片段中（不随请求发送到服务器），下载/预览在本机解密
  // 用状态而非 useMemo：登录回跳后 hash 可能晚于首帧写入，需要随 hashchange 同步
  const [hashKey, setHashKey] = useState(readHash);
  useEffect(() => {
    const sync = () => setHashKey(readHash());
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [token]);
  // 链接未带密钥时（例如从「分享给我的」直接打开），允许手动粘贴密钥或完整链接补全
  const shareKey = hashKey.key || manualKey;
  // 密钥对应的内容版本号：与文件当前版本不一致说明分享后文件被更新过，旧链接必然失效
  const linkTag = hashKey.key ? hashKey.tag : manualTag;
  // 已应用的密钥解密失败时置为 true，重新展示补录入口，方便换一份密钥重试
  const [keyRejected, setKeyRejected] = useState(false);
  // 是否来自个人空间：文件本身为密文，或分享的是个人空间内的目录（其子文件为密文）
  const isPersonalShare = !!(info?.node && (info.node.encrypted || info.node.space === 'personal'));
  // 链接中的版本号与当前文件版本不一致：分享后文件被重新上传/更新过，旧链接里的密钥必然失效
  const staleLink = !!(isPersonalShare && linkTag && info?.node?.contentTag && linkTag !== info.node.contentTag);
  // 旧版 YPC1：所有文件共用主密钥，无法保证与链接里的密钥一致
  const legacyCipher = !!(isPersonalShare && info?.node?.cipher === 'YPC1');

  /** 应用手动粘贴的解密密钥：支持完整链接（自动截取 #key= 及版本号 v）或纯密钥片段 */
  const applyKey = () => {
    const raw = keyInput.trim();
    if (!raw) {
      message.warning('请粘贴分享者提供的完整链接或解密密钥');
      return;
    }
    const matched = /[#&]key=([^&]+)/.exec(raw);
    // 粘贴的是链接但没有 #key=：说明对方复制时未带上密钥，必须让对方重新复制
    if (!matched && /^(https?:)?\/\//i.test(raw)) {
      message.error('该链接不含解密密钥（缺少 #key 部分），请让分享者在其浏览器上从「我的分享」重新复制完整链接');
      return;
    }
    let key = '';
    try {
      key = fragmentToKey(matched ? decodeURIComponent(matched[1]) : raw);
    } catch (err) {
      message.error(errMsg(err));
      return;
    }
    setManualKey(key);
    // 手动粘贴的完整链接同样带版本号，可用于判定「链接对应的文件已被更新」
    const tagMatch = /[&]v=([^&]+)/.exec(raw);
    setManualTag(tagMatch ? decodeURIComponent(tagMatch[1]) : '');
    setKeyRejected(false);
    setKeyInput('');
    message.success('解密密钥已应用，可继续预览与下载');
  };

  /** 解密分享内容：历史明文文件（无密文头）直接返回；真密文缺密钥或密钥不对时给出可读提示 */
  const decryptShare = async (node: PublicNode, buf: ArrayBuffer) => {
    if (!node.encrypted || !isEncryptedPayload(buf)) return buf;
    if (!shareKey) throw new Error('该文件来自个人空间并已加密，请先粘贴分享者提供的解密密钥或完整链接');
    try {
      return await decryptBuffer(buf, shareKey);
    } catch {
      setKeyRejected(true);
      // 按真实原因区分：旧版格式 / 文件已被更新 / 密钥确实不对，便于接收人知道下一步该做什么
      throw new Error(explainDecryptFailure(node, buf, linkTag));
    }
  };

  const fetchInfo = async (pwd?: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await api.get(`/public/shares/${token}`, { params: pwd ? { password: pwd } : {} });
      setInfo(res.data);
      // 后端在提取码不正确时不会返回 node；只有拿到 node 才视为解锁成功。
      // 已登录的指定接收人同样必须输入提取码，登录身份只决定能否访问该分享
      if (res.data.node) {
        setUnlocked(true);
        setChildren(res.data.children || []);
        setStack(res.data.node.type === 'folder' ? [{ id: res.data.node.id, name: res.data.node.name }] : []);
      }
    } catch (err: any) {
      // 定向分享必须登录：401 引导登录，403 说明当前账号不在分享对象内
      const status = err?.response?.status;
      if (status === 401) {
        setAuthError('login');
        setInfo(null);
      } else if (status === 403) {
        setAuthError('forbidden');
        setInfo(null);
      } else {
        message.error(errMsg(err));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInfo();
  }, [token]);

  const verify = async () => {
    if (!password.trim()) {
      setPasswordError('请输入提取码');
      return;
    }
    setVerifying(true);
    setPasswordError('');
    try {
      await api.post(`/public/shares/${token}/verify`, { password });
      await fetchInfo(password);
    } catch (err) {
      // 提取码错误时在输入框下方保留提示，避免只依赖顶部轻提示
      const status = (err as any)?.response?.status;
      if (status === 403) setPasswordError('提取码不正确，请重新输入');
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

  const download = async (node: PublicNode) => {
    // 定向分享的下载同样需要登录令牌，使用 Blob 方式携带 Authorization
    try {
      const res = await api.get(`${base}/download`, {
        params: { nodeId: node.id, ...(password ? { password } : {}) },
        responseType: 'arraybuffer',
      });
      // 加密文件在本机解密后再保存；未加密文件直接保存原始字节
      const plain = await decryptShare(node, res.data);
      // 弹出“另存为”对话框，由用户指定保存路径；不支持时回退默认下载目录
      await saveBlobAs(new Blob([plain], { type: node.mime || 'application/octet-stream' }), node.name);
      // 下载后延迟刷新信息，更新剩余下载次数
      setTimeout(() => fetchInfo(password), 1200);
    } catch (err) {
      // 解密失败（密钥不对/文件损坏）或下载被拒时，直接告知真实原因
      message.error(errMsg(err));
    }
  };

  const previewNode = async (node: PublicNode) => {
    const mime = node.mime || '';
    const ext = (node.name.split('.').pop() || '').toLowerCase();
    const textLike =
      mime.startsWith('text/') ||
      ['md', 'txt', 'json', 'log', 'xml', 'html', 'js', 'ts', 'yml', 'yaml', 'ini', 'svg'].includes(ext);
    const params = { nodeId: node.id, ...(password ? { password } : {}) };
    // .doc/.docx/.ppt/.pptx/.vsdx/.dwg 需原始字节，交前端渲染器还原版式
    if (['doc', 'docx', 'ppt', 'pptx', 'vsdx', 'dwg'].includes(ext)) {
      try {
        const res = await api.get(`${base}/preview`, { params, responseType: 'arraybuffer' });
        // 加密文件先在本机解密，再交给前端渲染器
        setPreview({ node, data: await decryptShare(node, res.data), mode: ext });
      } catch (err) {
        message.warning(errMsg(err));
      }
      return;
    }
    if ((mime.startsWith('image/') && mime !== 'image/svg+xml') || mime === 'application/pdf') {
      try {
        const res = await api.get(`${base}/preview`, {
          params,
          responseType: node.encrypted ? 'arraybuffer' : 'blob',
        });
        let blob: Blob;
        if (node.encrypted) {
          blob = new Blob([await decryptShare(node, res.data)], { type: mime });
        } else {
          blob = res.data as Blob;
        }
        setPreview({
          node,
          url: URL.createObjectURL(blob),
          mode: mime === 'application/pdf' ? 'pdf' : 'image',
        });
      } catch (err) {
        message.warning(errMsg(err));
      }
      return;
    }
    if (textLike) {
      try {
        if (node.encrypted) {
          // 密文不能按文本解码，先取字节解密再转文本
          const res = await api.get(`${base}/preview`, { params, responseType: 'arraybuffer' });
          const plain = await decryptShare(node, res.data);
          setPreview({ node, text: new TextDecoder().decode(plain), mode: 'text' });
          return;
        }
        const res = await api.get(`${base}/preview`, { params, responseType: 'text' });
        setPreview({ node, text: res.data, mode: 'text' });
      } catch (err) {
        message.warning(errMsg(err));
      }
      return;
    }
    message.info('该文件类型暂不支持在线预览，请下载查看');
  };

  // 关闭预览时释放 Blob URL，避免浏览器内存持续占用
  const closePreview = () => {
    if (preview?.url?.startsWith('blob:')) URL.revokeObjectURL(preview.url);
    setFullscreen(false);
    setPreview(null);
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
            <div className="weak">定向分享 · 登录后只读访问</div>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '64px 0', textAlign: 'center' }}>
            <Spin tip="正在加载分享内容..." />
          </div>
        ) : !info ? (
          authError === 'login' ? (
            <div style={{ padding: '32px 0', textAlign: 'center' }}>
              <Empty description="该分享为定向分享，请先登录后访问" />
              <Button
                type="primary"
                style={{ marginTop: 16 }}
                onClick={() =>
                  // 带上 #key 片段，否则登录回跳后取不到解密密钥，接收人将无法预览/下载
                  navigate(`/login?redirect=${encodeURIComponent(`/s/${token}${window.location.hash}`)}`)
                }
              >
                登录后访问
              </Button>
            </div>
          ) : authError === 'forbidden' ? (
            <Empty description="该分享未授权给你的账号，请联系分享人确认分享对象" />
          ) : (
            <Empty description="分享不存在或链接有误" />
          )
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
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setPasswordError('');
                    }}
                    onPressEnter={verify}
                    maxLength={8}
                    status={passwordError ? 'error' : undefined}
                  />
                  <Button type="primary" loading={verifying} onClick={verify}>
                    访问
                  </Button>
                </Space.Compact>
                {passwordError && (
                  <div style={{ marginTop: 8, color: '#dc2626', fontSize: 13 }}>{passwordError}</div>
                )}
                <div className="weak" style={{ marginTop: 12 }}>
                  提取码由分享人提供；即使已登录并属于分享对象，也需输入正确提取码后才能查看内容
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
                    <Space size={8} wrap>
                      <span style={{ fontWeight: 600, fontSize: 15, wordBreak: 'break-all' }}>{info.node.name}</span>
                      {isPersonalShare && <Tag color="purple">个人空间</Tag>}
                    </Space>
                    <div className="weak" style={{ marginTop: 4 }}>
                      {info.node.type === 'folder' ? '文件夹' : formatBytes(info.node.size)} · 下载{' '}
                      {info.downloadCount}
                      {info.maxDownloads ? ` / ${info.maxDownloads}` : ''} 次
                      {info.expireAt ? ` · 有效期至 ${formatTime(info.expireAt)}` : ' · 长期有效'}
                    </div>
                  </div>
                  {info.node.type === 'file' && (
                    <Space direction="vertical">
                      <Tooltip title={canDownload ? '' : '当前用户组未开启下载权限'}>
                        <span>
                          <Button
                            type="primary"
                            icon={<DownloadOutlined />}
                            disabled={!canDownload}
                            onClick={() => download(info.node!)}
                          >
                            下载
                          </Button>
                        </span>
                      </Tooltip>
                      <Button icon={<EyeOutlined />} onClick={() => previewNode(info.node!)}>
                        预览
                      </Button>
                    </Space>
                  )}
                </div>

                {/* 个人空间分享：未携带密钥或密钥解密失败时给出补录入口，避免接收人“打不开”却不知原因 */}
                {isPersonalShare && (!shareKey || keyRejected || staleLink) && (
                  <Alert
                    type={keyRejected || staleLink ? 'error' : 'warning'}
                    showIcon
                    style={{ marginBottom: 16 }}
                    message={
                      staleLink
                        ? '链接已过期：该文件在分享后被更新过'
                        : keyRejected
                          ? '当前密钥无法解开该文件，请重新粘贴分享者提供的完整链接'
                          : '该分享来自个人空间，内容已端到端加密'
                    }
                    description={
                      <div>
                        <div style={{ marginBottom: 8 }}>
                          {staleLink
                            ? '链接中的密钥对应的是该文件的旧内容，请让分享者在「我的分享」中重新点击「复制」获取最新链接。'
                            : '请向分享者索取完整分享链接（含 #key= 片段），或直接粘贴其提供的解密密钥：'}
                        </div>
                        <Space.Compact style={{ width: '100%' }}>
                          <Input
                            placeholder="粘贴完整链接或解密密钥"
                            value={keyInput}
                            onChange={(e) => setKeyInput(e.target.value)}
                            onPressEnter={applyKey}
                          />
                          <Button type="primary" onClick={applyKey}>
                            应用密钥
                          </Button>
                        </Space.Compact>
                      </div>
                    }
                  />
                )}

                {/* 旧版 YPC1 文件共用主密钥：跨浏览器/更换密钥后无法解开，提示重新上传 */}
                {legacyCipher && !staleLink && (
                  <Alert
                    type="warning"
                    showIcon
                    style={{ marginBottom: 16 }}
                    message="该文件为旧版加密格式"
                    description="旧版文件的所有内容共用同一把主密钥，与链接中的密钥不一致时无法解开。若预览/下载失败，请分享者重新上传该文件后再分享。"
                  />
                )}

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
                              <Tooltip key="d" title={canDownload ? '' : '当前用户组未开启下载权限'}>
                                <span>
                                  <Button
                                    type="link"
                                    size="small"
                                    icon={<DownloadOutlined />}
                                    disabled={!canDownload}
                                    onClick={() => download(item)}
                                  >
                                    下载
                                  </Button>
                                </span>
                              </Tooltip>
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
          由企业云盘 YunPan 生成 · 请勿将链接转发给无关人员
        </div>
      </div>

      <Modal
        open={!!preview}
        title={preview?.node.name}
        onCancel={closePreview}
        width={fullscreen ? '100vw' : 860}
        style={fullscreen ? { top: 0, maxWidth: '100vw', margin: 0, paddingBottom: 0 } : undefined}
        styles={fullscreen ? { body: { height: 'calc(100vh - 118px)', overflow: 'auto', paddingTop: 12 } } : undefined}
        footer={
          preview ? (
            <Space>
              <Button
                icon={fullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
                onClick={() => setFullscreen((v) => !v)}
              >
                {fullscreen ? '退出全屏' : '全屏'}
              </Button>
              <Tooltip title={canDownload ? '' : '当前用户组未开启下载权限'}>
                <span>
                  <Button
                    type="primary"
                    icon={<DownloadOutlined />}
                    disabled={!canDownload}
                    onClick={() => download(preview.node)}
                  >
                    下载
                  </Button>
                </span>
              </Tooltip>
            </Space>
          ) : null
        }
      >
        {preview && (
          <div style={{ position: 'relative' }}>
            {preview.mode === 'image' && (
              <div style={{ textAlign: 'center' }}>
                <img
                  src={preview.url}
                  alt={preview.node.name}
                  style={{ maxWidth: '100%', maxHeight: fullscreen ? 'calc(100vh - 216px)' : 520 }}
                />
              </div>
            )}
            {preview.mode === 'pdf' && (
              <iframe
                src={preview.url}
                title={preview.node.name}
                style={{ width: '100%', height: fullscreen ? 'calc(100vh - 208px)' : 540, border: 'none' }}
              />
            )}
            {preview.mode === 'docx' && preview.data && (
              <DocxViewer data={preview.data} maxHeight={fullscreen ? 'calc(100vh - 216px)' : 520} />
            )}
            {preview.mode === 'doc' && preview.data && (
              <OfficeDocViewer
                data={preview.data}
                height={fullscreen ? 'calc(100vh - 216px)' : 520}
                fallbackText={async () =>
                  // 加密文件服务端只有密文，无法提供明文回退
                  preview.node.encrypted
                    ? null
                    : ((
                        await api.get(`${base}/doc-text`, {
                          params: { nodeId: preview.node.id, ...(password ? { password } : {}) },
                        })
                      ).data?.text ?? null)
                }
              />
            )}
            {(preview.mode === 'ppt' || preview.mode === 'pptx') && preview.data && (
              <OfficeSlidesViewer data={preview.data} height={fullscreen ? 'calc(100vh - 216px)' : 520} />
            )}
            {preview.mode === 'vsdx' && preview.data && (
              <VisioViewer data={preview.data} height={fullscreen ? 'calc(100vh - 216px)' : 520} />
            )}
            {preview.mode === 'dwg' && preview.data && (
              <CadViewer data={preview.data} name={preview.node.name} height={fullscreen ? 'calc(100vh - 216px)' : 520} />
            )}
            {preview.mode === 'text' && (
              <pre
                style={{
                  margin: 0,
                  maxHeight: fullscreen ? 'calc(100vh - 216px)' : 520,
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
            {/* 预览水印：显示当前登录人姓名 + 工号，防止截图外泄 */}
            <PreviewWatermark />
          </div>
        )}
      </Modal>
    </div>
  );
}
