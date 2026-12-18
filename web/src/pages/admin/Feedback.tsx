import { useEffect, useState } from 'react';
import {
  Button,
  Drawer,
  Input,
  Space,
  Table,
  Tabs,
  Tag,
  Typography,
  App as AntApp,
} from 'antd';
import { DownloadOutlined, EyeOutlined, ReloadOutlined, SendOutlined } from '@ant-design/icons';
import { api, errMsg, formatBytes, formatTime, saveBlobAs } from '../../api';
import FeedbackPreview from '../../components/FeedbackPreview';
import HelpTip from '../../components/HelpTip';

interface FeedbackAttachment {
  id: number;
  name: string;
  size: number;
  mime: string | null;
}

interface FeedbackRow {
  id: number;
  content: string;
  status: 'pending' | 'replied';
  reply: string | null;
  repliedByName: string | null;
  repliedAt: string | null;
  submitter: {
    id: number;
    displayName: string;
    employeeNo: string | null;
    department: string | null;
    companyName: string | null;
  };
  attachments: FeedbackAttachment[];
  createdAt: string;
  updatedAt: string;
}

const STATUS_MAP: Record<string, { color: string; text: string }> = {
  pending: { color: 'gold', text: '待处理' },
  replied: { color: 'green', text: '已回复' },
};

export default function FeedbackAdmin() {
  const { message } = AntApp.useApp();
  const [tab, setTab] = useState<'pending' | 'replied' | 'all'>('pending');
  const [rows, setRows] = useState<FeedbackRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState<FeedbackRow | null>(null);
  const [reply, setReply] = useState('');
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState<FeedbackAttachment | null>(null);

  const load = async (which = tab, nextPage = page, nextSize = pageSize) => {
    setLoading(true);
    try {
      const res = await api.get('/feedback', {
        params: { status: which, page: nextPage, pageSize: nextSize },
      });
      setRows(res.data.items || []);
      setTotal(res.data.total || 0);
      setPendingCount(res.data.pendingCount || 0);
      setPage(res.data.page);
      setPageSize(res.data.pageSize);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(tab, 1, pageSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const openDetail = (row: FeedbackRow) => {
    setCurrent(row);
    setReply(row.reply || '');
  };

  const saveReply = async () => {
    if (!current) return;
    const text = reply.trim();
    if (!text) {
      message.warning('请填写回复内容');
      return;
    }
    setSaving(true);
    try {
      await api.post(`/feedback/${current.id}/reply`, { reply: text });
      message.success('回复已保存，提交人可在「意见反馈」中查看');
      setCurrent(null);
      load();
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const downloadAttachment = async (att: FeedbackAttachment) => {
    try {
      const res = await api.get(`/feedback/attachments/${att.id}/download`, { responseType: 'blob' });
      await saveBlobAs(res.data as Blob, att.name);
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
        <div>
          <h2 className="page-title">
            意见反馈处理
            <HelpTip title="全部普通用户（R2/R3/R4）提交的反馈汇总于此；「待处理」为尚未回复的反馈，回复后自动转为「已回复」" />
          </h2>
          <p className="page-sub">汇总全体用户提交的意见与建议，处理后可回复提交人</p>
        </div>
        <Button icon={<ReloadOutlined />} onClick={() => load(tab, page, pageSize)}>
          刷新
        </Button>
      </div>

      <div className="panel">
        <Tabs
          activeKey={tab}
          onChange={(key) => setTab(key as 'pending' | 'replied' | 'all')}
          items={[
            { key: 'pending', label: `待处理（${pendingCount}）` },
            { key: 'replied', label: '已回复' },
            { key: 'all', label: '全部' },
          ]}
        />
        <Table<FeedbackRow>
          rowKey="id"
          loading={loading}
          dataSource={rows}
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            showTotal: (n) => `共 ${n} 条`,
            onChange: (nextPage, nextSize) => load(tab, nextPage, nextSize),
          }}
          columns={[
            {
              title: '提交人',
              width: 200,
              render: (_: any, row: FeedbackRow) => (
                <div>
                  <div style={{ fontWeight: 500 }}>
                    {row.submitter.displayName}
                    <span className="weak" style={{ marginLeft: 6 }}>{row.submitter.employeeNo || '-'}</span>
                  </div>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {row.submitter.companyName || '未分配公司'} · {row.submitter.department || '未分配部门'}
                  </Typography.Text>
                </div>
              ),
            },
            {
              title: '反馈内容',
              render: (_: any, row: FeedbackRow) => (
                <Button type="link" style={{ padding: 0, textAlign: 'left', whiteSpace: 'normal' }} onClick={() => openDetail(row)}>
                  <span
                    style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {row.content}
                  </span>
                </Button>
              ),
            },
            {
              title: '附件',
              width: 90,
              align: 'center',
              render: (_: any, row: FeedbackRow) =>
                row.attachments.length ? <Tag color="blue">{row.attachments.length} 个</Tag> : <span className="weak">-</span>,
            },
            {
              title: '提交时间',
              dataIndex: 'createdAt',
              width: 160,
              render: (value: string) => formatTime(value),
            },
            {
              title: '状态',
              dataIndex: 'status',
              width: 100,
              render: (status: string) => {
                const info = STATUS_MAP[status] || STATUS_MAP.pending;
                return <Tag color={info.color}>{info.text}</Tag>;
              },
            },
            {
              title: '操作',
              width: 110,
              align: 'right',
              render: (_: any, row: FeedbackRow) => (
                <Button type="link" size="small" onClick={() => openDetail(row)}>
                  {row.status === 'replied' ? '查看/修改回复' : '处理回复'}
                </Button>
              ),
            },
          ]}
          locale={{ emptyText: <div style={{ padding: '40px 0', color: '#94a3b8' }}>暂无反馈</div> }}
        />
      </div>

      <Drawer
        open={!!current}
        width={560}
        title={current ? `反馈 #${current.id}` : '反馈详情'}
        onClose={() => setCurrent(null)}
        extra={
          <Button type="primary" icon={<SendOutlined />} loading={saving} onClick={saveReply}>
            保存回复
          </Button>
        }
      >
        {current && (
          <div>
            <Space direction="vertical" size={4} style={{ marginBottom: 16 }}>
              <Typography.Text strong>{current.submitter.displayName}</Typography.Text>
              <Typography.Text type="secondary">
                {current.submitter.companyName || '未分配公司'} · {current.submitter.department || '未分配部门'} · 工号{' '}
                {current.submitter.employeeNo || '-'}
              </Typography.Text>
              <Typography.Text type="secondary">提交于 {formatTime(current.createdAt)}</Typography.Text>
            </Space>

            <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, marginBottom: 16 }}>{current.content}</div>

            {current.attachments.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <Typography.Text strong style={{ display: 'block', marginBottom: 6 }}>
                  附件
                  <HelpTip title="点击附件名可在线预览图片、PDF、文本与 .docx，预览弹窗内可切换全屏；右侧图标下载原件" />
                </Typography.Text>
                <div className="weak" style={{ marginBottom: 6 }}>
                  提示：点击附件名可在线预览，右侧图标下载原件
                </div>
                <Space direction="vertical" size={2}>
                  {current.attachments.map((att) => (
                    <Space key={att.id} size={4}>
                      <Button
                        type="link"
                        size="small"
                        style={{ padding: 0 }}
                        icon={<EyeOutlined />}
                        onClick={() => setPreview(att)}
                      >
                        {att.name}（{formatBytes(att.size)}）
                      </Button>
                      <Button
                        type="text"
                        size="small"
                        icon={<DownloadOutlined />}
                        onClick={() => downloadAttachment(att)}
                      />
                    </Space>
                  ))}
                </Space>
              </div>
            )}

            <Typography.Text strong style={{ display: 'block', marginBottom: 6 }}>
              回复提交人
              <HelpTip title="回复内容会直接展示给提交人，请勿包含内部敏感信息；保存后该反馈标记为「已回复」，可再次回复覆盖" />
            </Typography.Text>
            <Input.TextArea
              rows={6}
              maxLength={2000}
              showCount
              placeholder="请填写处理意见或答复，提交人可在「意见反馈」中查看"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
            />
            <div className="weak" style={{ marginTop: 8 }}>
              回复内容会直接展示给提交人，请勿包含内部敏感信息
            </div>
            {current.repliedAt && (
              <div className="weak" style={{ marginTop: 8 }}>
                上次回复：{current.repliedByName || '系统管理员'} · {formatTime(current.repliedAt)}
              </div>
            )}
          </div>
        )}
      </Drawer>

      <FeedbackPreview attachment={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
