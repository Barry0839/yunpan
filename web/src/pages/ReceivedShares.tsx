import React, { useEffect, useState } from 'react';
import { Alert, Button, Space, Table, Tag, Tooltip, Typography, App as AntApp } from 'antd';
import { DownloadOutlined, InboxOutlined, LinkOutlined } from '@ant-design/icons';
import { api, errMsg, formatBytes, formatTime, saveBlobAs } from '../api';
import { NodeIcon } from '../components/NodeIcon';
import { useAuth } from '../auth';

interface ReceivedShare {
  id: number;
  token: string;
  url: string;
  nodeId: number;
  name: string;
  nodeType: 'file' | 'folder';
  size: number;
  mime: string | null;
  // 个人空间内容为端到端加密，需分享者提供的完整链接（含 #key 密钥）才能解密
  space: 'normal' | 'personal';
  encrypted: boolean;
  creatorName: string;
  creatorEmployeeNo: string | null;
  creatorDepartment: string;
  targetType: 'user' | 'department';
  targetLabel: string;
  expireAt: string | null;
  createdAt: string;
}

export default function ReceivedShares() {
  const { message } = AntApp.useApp();
  const { session } = useAuth();
  // 用户组关闭下载权限时，只允许在线预览分享内容
  const canDownload = session?.group.allowDownload !== false;
  const [rows, setRows] = useState<ReceivedShare[]>([]);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/received-shares');
      setRows(res.data.items);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // 打开分享：进入只读访问页，可浏览子目录、在线预览与下载
  const open = (row: ReceivedShare) => {
    window.open(row.url, '_blank', 'noopener');
  };

  const download = async (row: ReceivedShare) => {
    // 个人空间内容为密文，列表页没有解密密钥，需到分享页粘贴密钥后再下载
    if (row.encrypted) {
      message.warning('该文件来自个人空间并已加密，请先「打开」分享页粘贴解密密钥后再下载');
      window.open(row.url, '_blank', 'noopener');
      return;
    }
    setDownloading(row.id);
    try {
      const res = await api.get(`/public/shares/${row.token}/download`, {
        params: { nodeId: row.nodeId },
        responseType: 'blob',
      });
      await saveBlobAs(res.data as Blob, row.name);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h2 className="page-title">分享给我的</h2>
        <p className="page-sub">他人分享给你的文件与文件夹，可直接打开浏览、在线预览或下载（只读）</p>
      </div>

      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 14 }}
        message="分享为只读权限：你可以查看内容与下载，但不能修改或删除他人文件；分享过期或被取消后自动失效"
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
              render: (_: any, row: ReceivedShare) => (
                <div className="file-name" style={{ cursor: 'default' }}>
                  <NodeIcon node={{ type: row.nodeType, mime: row.mime, name: row.name }} />
                  <div>
                    <div style={{ fontWeight: 500 }}>{row.name}</div>
                    <Space size={6} wrap>
                      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                        {row.nodeType === 'folder' ? '文件夹' : formatBytes(row.size)}
                      </Typography.Text>
                      {/* 个人空间分享内容为密文，接收人需要分享者的解密密钥才能查看 */}
                      {row.space === 'personal' && (
                        <Tooltip title="内容来自分享者的个人空间，端到端加密；请向分享者索取完整链接（含解密密钥）">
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
              title: '分享人',
              dataIndex: 'creatorName',
              width: 200,
              render: (_: any, row: ReceivedShare) => (
                <div>
                  <div>{row.creatorName}</div>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {row.creatorDepartment || '未分配部门'}
                    {row.creatorEmployeeNo ? ` · ${row.creatorEmployeeNo}` : ''}
                  </Typography.Text>
                </div>
              ),
            },
            {
              title: '分享方式',
              dataIndex: 'targetType',
              width: 130,
              render: (type: string) =>
                type === 'department' ? <Tag color="geekblue">部门分享</Tag> : <Tag color="blue">指定给你</Tag>,
            },
            {
              title: '有效期',
              dataIndex: 'expireAt',
              width: 190,
              render: (value: string | null) => (
                <div>
                  <div>{formatTime(value)}</div>
                  <span className="weak">{expiresIn(value)}</span>
                </div>
              ),
            },
            {
              title: '',
              width: 180,
              align: 'right',
              render: (_: any, row: ReceivedShare) => (
                <Space>
                  <Tooltip
                    title={
                      row.space === 'personal'
                        ? '个人空间加密分享：打开后需粘贴分享者提供的解密密钥或完整链接'
                        : ''
                    }
                  >
                    <Button type="link" size="small" icon={<LinkOutlined />} onClick={() => open(row)}>
                      打开
                    </Button>
                  </Tooltip>
                  {row.nodeType === 'file' && (
                    <Tooltip
                      title={
                        row.encrypted
                          ? '个人空间加密文件：需在分享页粘贴解密密钥后下载'
                          : canDownload
                            ? ''
                            : '当前用户组未开启下载权限'
                      }
                    >
                      <span>
                        <Button
                          type="link"
                          size="small"
                          icon={<DownloadOutlined />}
                          disabled={!canDownload}
                          loading={downloading === row.id}
                          onClick={() => download(row)}
                        >
                          下载
                        </Button>
                      </span>
                    </Tooltip>
                  )}
                </Space>
              ),
            },
          ]}
          locale={{
            emptyText: (
              <div style={{ padding: '40px 0', color: '#94a3b8' }}>
                <InboxOutlined style={{ fontSize: 28, display: 'block', marginBottom: 10 }} />
                暂无他人分享给你的文件
              </div>
            ),
          }}
        />
      </div>
    </div>
  );
}

function expiresIn(value: string | null) {
  // 后端过滤已过期/次数用尽的分享，这里仅展示剩余有效期
  if (!value) return '长期有效';
  const diff = new Date(value).getTime() - Date.now();
  if (diff <= 0) return '已到期';
  return `剩余 ${Math.ceil(diff / 86400000)} 天`;
}
