import React, { useEffect, useState } from 'react';
import { Alert, Button, Popconfirm, Space, Table, Tag, Tooltip, Typography, App as AntApp } from 'antd';
import { CopyOutlined, DisconnectOutlined, LinkOutlined } from '@ant-design/icons';
import { api, copyText, errMsg, fetchFileShareKey, formatBytes, formatTime, shareCopyText, shareKeyFragment } from '../api';
import { NodeIcon } from '../components/NodeIcon';
import { useAuth } from '../auth';
import { getPersonalKeyRaw, keyToFragment } from '../crypto';

interface ShareRow {
  id: number;
  token: string;
  nodeId: number;
  name: string;
  nodeType: 'file' | 'folder';
  size: number;
  mime: string | null;
  // 个人空间分享：内容端到端加密，复制链接时需追加本机密钥片段
  space: 'normal' | 'personal';
  encrypted: boolean;
  hasPassword: boolean;
  password?: string;
  targetType: 'user' | 'department';
  targetLabel: string;
  approvalStatus: 'approved' | 'pending' | 'rejected';
  rejectReason: string | null;
  expireAt: string | null;
  maxDownloads: number | null;
  downloadCount: number;
  status: 'active' | 'expired' | 'exhausted' | 'disabled' | 'pending' | 'rejected';
  createdAt: string;
  url: string;
}

const STATUS_MAP: Record<string, { color: string; text: string }> = {
  active: { color: 'green', text: '有效' },
  pending: { color: 'gold', text: '待审批' },
  rejected: { color: 'red', text: '已驳回' },
  expired: { color: 'default', text: '已过期' },
  exhausted: { color: 'orange', text: '次数用尽' },
  disabled: { color: 'red', text: '已取消' },
};

export default function Shares() {
  const { message } = AntApp.useApp();
  const { session } = useAuth();
  const [rows, setRows] = useState<ShareRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [limits, setLimits] = useState({ defaultExpireDays: 7, maxExpireDays: 30 });

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/shares');
      setRows(res.data.items);
      setLimits(res.data.limits);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // 生成可直接访问的分享地址：个人空间内容自动附带解密密钥片段，否则打开后无法解密。
  // 文件分享携带「该文件专属密钥」+ 内容版本号 v（文件被更新后旧链接会被识别为失效）；
  // 目录分享携带本机主密钥（用于逐个解包子文件）。
  const buildUrl = async (row: ShareRow) => {
    const inPersonalSpace = row.space === 'personal' || row.encrypted;
    let fragment = '';
    let warn = '';
    let legacy = false;
    if (inPersonalSpace && session) {
      const master = getPersonalKeyRaw(session.user.id);
      if (!master) {
        warn = '本机未找到解密密钥，请先在「我的文件 → 加密密钥」中导入后重试';
      } else if (row.nodeType === 'file') {
        try {
          const res = await fetchFileShareKey(row.nodeId, master);
          if (res.key) fragment = shareKeyFragment(res.key, res.contentTag);
          legacy = res.legacy;
        } catch (err) {
          warn = errMsg(err);
        }
      } else {
        fragment = `key=${keyToFragment(master)}`;
      }
    }
    return {
      url: `${location.origin}${row.url}${fragment ? `#${fragment}` : ''}`,
      inPersonalSpace,
      fragment,
      warn,
      legacy,
    };
  };

  // 一键复制：文件名、链接、提取码、有效期合并为一段文本；
  // 个人空间分享需把解密密钥拼成 #key= 片段，否则接收方无法解密
  const copy = async (row: ShareRow) => {
    const { url, inPersonalSpace, fragment, warn, legacy } = await buildUrl(row);
    if (warn) {
      message.error(warn);
      return;
    }
    const text = shareCopyText({
      url,
      hasPassword: row.hasPassword,
      password: row.password,
      expireAt: row.expireAt,
      fileName: row.name,
      recipient: row.targetLabel,
      personal: inPersonalSpace && !!fragment,
      keyAttached: !!fragment,
    });
    if (await copyText(text)) {
      if (legacy) {
        message.warning('已复制，但该文件是旧版加密格式（所有文件共用主密钥），建议重新上传后再分享', 6);
      } else {
        message.success('分享信息已复制');
      }
    } else {
      message.warning('复制失败，请手动复制');
    }
  };

  const disable = async (row: ShareRow) => {
    try {
      await api.delete(`/shares/${row.id}`);
      message.success('已取消该分享');
      load();
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h2 className="page-title">我的分享</h2>
        <p className="page-sub">管理已创建的定向分享，可复制信息或随时取消</p>
      </div>

      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 14 }}
        message={`分享策略：默认有效期 ${limits.defaultExpireDays} 天，最长 ${limits.maxExpireDays} 天；仅指定对象登录后可只读访问，跨部门分享需部门管理员审批`}
      />

      <div className="panel">
        <Table
          rowKey="id"
          loading={loading}
          dataSource={rows}
          pagination={false}
          columns={[
            {
              title: '分享内容',
              dataIndex: 'name',
              render: (_: any, row: ShareRow) => (
                <div className="file-name" style={{ cursor: 'default' }}>
                  <NodeIcon node={{ type: row.nodeType, mime: row.mime, name: row.name }} />
                  <div>
                    <div style={{ fontWeight: 500 }}>{row.name}</div>
                    <Space size={6} wrap>
                      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                        {row.nodeType === 'folder' ? '文件夹' : formatBytes(row.size)}
                      </Typography.Text>
                      {/* 个人空间分享需明确标注，避免误把加密内容当普通文件转发 */}
                      {row.space === 'personal' && (
                        <Tooltip title="个人空间内容为端到端加密，复制链接会自动附带解密密钥">
                          <Tag color="purple" style={{ marginInlineEnd: 0 }}>
                            个人空间
                          </Tag>
                        </Tooltip>
                      )}
                    </Space>
                  </div>
                </div>
              ),
            },
            {
              title: '分享对象',
              dataIndex: 'targetLabel',
              width: 220,
              render: (value: string) => (
                <Typography.Text ellipsis={{ tooltip: value }} style={{ maxWidth: 200 }}>
                  {value}
                </Typography.Text>
              ),
            },
            {
              title: '提取码',
              dataIndex: 'hasPassword',
              width: 100,
              // 安全考虑：列表中不回显真实提取码，仅标注是否已设置；真实提取码通过「复制」一键带出
              render: (has: boolean) => (has ? <Tag color="blue">已设置</Tag> : <span className="weak">无</span>),
            },
            {
              title: '有效期',
              dataIndex: 'expireAt',
              width: 180,
              render: (value: string) => (
                <div>
                  <div>{formatTime(value)}</div>
                  <span className="weak">{expiresIn(value)}</span>
                </div>
              ),
            },
            {
              title: '下载',
              width: 120,
              render: (_: any, row: ShareRow) => (
                <span>
                  {row.downloadCount}
                  {row.maxDownloads ? ` / ${row.maxDownloads}` : ' 次'}
                </span>
              ),
            },
            {
              title: '状态',
              dataIndex: 'status',
              width: 100,
              render: (status: string, row: ShareRow) => {
                const info = STATUS_MAP[status] || STATUS_MAP.disabled;
                const tag = <Tag color={info.color}>{info.text}</Tag>;
                // 驳回原因对分享人可见，便于调整对象后重新发起
                return status === 'rejected' && row.rejectReason ? (
                  <Tooltip title={`驳回原因：${row.rejectReason}`}>{tag}</Tooltip>
                ) : (
                  tag
                );
              },
            },
            {
              title: '',
              width: 180,
              align: 'right',
              render: (_: any, row: ShareRow) => (
                <Space>
                  <Tooltip title="一键复制分享信息">
                    <Button
                      type="text"
                      size="small"
                      icon={<CopyOutlined />}
                      onClick={() => copy(row)}
                      disabled={row.status !== 'active' && row.status !== 'pending'}
                    >
                      复制
                    </Button>
                  </Tooltip>
                  {(row.status === 'active' || row.status === 'pending') && (
                    <Popconfirm title="取消该分享？" description="接收人将无法继续通过该链接访问" onConfirm={() => disable(row)}>
                      <Button type="text" size="small" danger icon={<DisconnectOutlined />}>
                        取消
                      </Button>
                    </Popconfirm>
                  )}
                </Space>
              ),
            },
          ]}
          locale={{
            emptyText: (
              <div style={{ padding: '40px 0', color: '#94a3b8' }}>
                <LinkOutlined style={{ fontSize: 28, display: 'block', marginBottom: 10 }} />
                还没有创建任何分享，可在「我的文件」中选择文件后点击「分享」
              </div>
            ),
          }}
        />
      </div>
    </div>
  );
}

function expiresIn(value: string | null) {
  // 外链状态由后端按有效期实时计算；这里仅用于展示剩余天数
  if (!value) return '长期有效';
  const diff = new Date(value).getTime() - Date.now();
  if (diff <= 0) return '已到期';
  const days = Math.ceil(diff / 86400000);
  return `剩余 ${days} 天`;
}
