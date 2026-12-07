import React, { useEffect, useState } from 'react';
import { Alert, Button, Popconfirm, Space, Table, Tag, Tooltip, Typography, App as AntApp } from 'antd';
import { CopyOutlined, DisconnectOutlined, LinkOutlined } from '@ant-design/icons';
import { api, errMsg, formatBytes, formatTime } from '../api';
import { NodeIcon } from '../components/NodeIcon';

interface ShareRow {
  id: number;
  token: string;
  nodeId: number;
  name: string;
  nodeType: 'file' | 'folder';
  size: number;
  mime: string | null;
  hasPassword: boolean;
  expireAt: string | null;
  maxDownloads: number | null;
  downloadCount: number;
  status: 'active' | 'expired' | 'exhausted' | 'disabled';
  createdAt: string;
  url: string;
}

const STATUS_MAP: Record<string, { color: string; text: string }> = {
  active: { color: 'green', text: '有效' },
  expired: { color: 'default', text: '已过期' },
  exhausted: { color: 'orange', text: '次数用尽' },
  disabled: { color: 'red', text: '已取消' },
};

export default function Shares() {
  const { message } = AntApp.useApp();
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

  const copy = async (row: ShareRow) => {
    // row.url 是相对路径，复制时拼接当前站点域名，得到可直接访问的完整外链
    const url = `${location.origin}${row.url}`;
    try {
      await navigator.clipboard.writeText(url);
      message.success('链接已复制');
    } catch {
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
        <p className="page-sub">管理已创建的外链，可复制链接或随时取消</p>
      </div>

      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 14 }}
        message={`外链策略：默认有效期 ${limits.defaultExpireDays} 天，最长 ${limits.maxExpireDays} 天；外链访问为只读`}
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
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      {row.nodeType === 'folder' ? '文件夹' : formatBytes(row.size)}
                    </Typography.Text>
                  </div>
                </div>
              ),
            },
            {
              title: '提取码',
              dataIndex: 'hasPassword',
              width: 100,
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
              render: (status: string) => {
                const info = STATUS_MAP[status] || STATUS_MAP.disabled;
                return <Tag color={info.color}>{info.text}</Tag>;
              },
            },
            {
              title: '',
              width: 180,
              align: 'right',
              render: (_: any, row: ShareRow) => (
                <Space>
                  <Tooltip title="复制外链">
                    <Button
                      type="text"
                      size="small"
                      icon={<CopyOutlined />}
                      onClick={() => copy(row)}
                      disabled={row.status !== 'active'}
                    >
                      复制
                    </Button>
                  </Tooltip>
                  {row.status === 'active' && (
                    <Popconfirm title="取消该外链？" description="访问者将无法继续通过该链接访问" onConfirm={() => disable(row)}>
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
                还没有创建任何外链，可在「我的文件」中选择文件后点击「分享」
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
