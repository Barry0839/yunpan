import { useEffect, useState } from 'react';
import { Alert, Button, Input, Modal, Space, Table, Tabs, Tag, Typography, App as AntApp } from 'antd';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { api, errMsg, formatTime } from '../../api';

interface ApprovalRow {
  id: number;
  token: string;
  name: string;
  nodeType: 'file' | 'folder';
  creatorName: string;
  creatorEmployeeNo: string | null;
  creatorDepartment: string | null;
  targetType: 'user' | 'department';
  targetLabel: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  rejectReason: string | null;
  approvedAt: string | null;
  expireAt: string | null;
  createdAt: string;
  status: string;
}

const APPROVAL_STATUS: Record<string, { color: string; text: string }> = {
  pending: { color: 'gold', text: '待审批' },
  approved: { color: 'green', text: '已通过' },
  rejected: { color: 'red', text: '已驳回' },
};

export default function ShareApprovals() {
  const { message } = AntApp.useApp();
  const [tab, setTab] = useState<'pending' | 'handled'>('pending');
  const [rows, setRows] = useState<ApprovalRow[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [rejecting, setRejecting] = useState<ApprovalRow | null>(null);
  const [reason, setReason] = useState('');
  const [acting, setActing] = useState(false);

  const load = async (which: 'pending' | 'handled' = tab) => {
    setLoading(true);
    try {
      const res = await api.get('/approvals', { params: { status: which } });
      setRows(res.data.items || []);
      setPendingCount(res.data.pendingCount || 0);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const approve = async (row: ApprovalRow) => {
    setActing(true);
    try {
      await api.post(`/approvals/${row.id}/approve`);
      message.success('已通过该分享');
      load();
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setActing(false);
    }
  };

  const reject = async () => {
    if (!rejecting) return;
    setActing(true);
    try {
      await api.post(`/approvals/${rejecting.id}/reject`, { reason: reason.trim() || undefined });
      message.success('已驳回该分享');
      setRejecting(null);
      setReason('');
      load();
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setActing(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h2 className="page-title">分享审批</h2>
        <p className="page-sub">审批本部门成员发起的跨部门分享，通过后接收人方可访问</p>
      </div>

      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 14 }}
        message="仅跨部门分享需要审批；同部门分享与部门管理员本人发起的分享直接生效。"
      />

      <div className="panel">
        <Tabs
          activeKey={tab}
          onChange={(key) => setTab(key as 'pending' | 'handled')}
          items={[
            { key: 'pending', label: `待审批（${pendingCount}）` },
            { key: 'handled', label: '已处理' },
          ]}
        />
        <Table
          rowKey="id"
          loading={loading}
          dataSource={rows}
          pagination={false}
          columns={[
            {
              title: '分享内容',
              dataIndex: 'name',
              render: (name: string, row: ApprovalRow) => (
                <div>
                  <div style={{ fontWeight: 500 }}>{name}</div>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {row.nodeType === 'folder' ? '文件夹' : '文件'}
                  </Typography.Text>
                </div>
              ),
            },
            {
              title: '分享人',
              width: 180,
              render: (_: any, row: ApprovalRow) => (
                <div>
                  <div>{row.creatorName}</div>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {row.creatorEmployeeNo || '-'} · {row.creatorDepartment || '未分配部门'}
                  </Typography.Text>
                </div>
              ),
            },
            {
              title: '分享对象',
              dataIndex: 'targetLabel',
              width: 230,
            },
            {
              title: '创建时间',
              dataIndex: 'createdAt',
              width: 170,
              render: (value: string) => formatTime(value),
            },
            {
              title: tab === 'pending' ? '有效期至' : '处理时间',
              width: 170,
              render: (_: any, row: ApprovalRow) =>
                formatTime(tab === 'pending' ? row.expireAt : row.approvedAt),
            },
            {
              title: '状态',
              dataIndex: 'approvalStatus',
              width: 110,
              render: (status: string, row: ApprovalRow) => {
                const info = APPROVAL_STATUS[status] || APPROVAL_STATUS.pending;
                const tag = <Tag color={info.color}>{info.text}</Tag>;
                return status === 'rejected' && row.rejectReason ? (
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {tag}
                    <div style={{ marginTop: 4 }}>原因：{row.rejectReason}</div>
                  </Typography.Text>
                ) : (
                  tag
                );
              },
            },
            {
              title: '操作',
              width: 170,
              align: 'right',
              render: (_: any, row: ApprovalRow) =>
                row.approvalStatus === 'pending' ? (
                  <Space>
                    <Button
                      type="link"
                      size="small"
                      icon={<CheckOutlined />}
                      loading={acting}
                      onClick={() => approve(row)}
                    >
                      通过
                    </Button>
                    <Button
                      type="link"
                      size="small"
                      danger
                      icon={<CloseOutlined />}
                      onClick={() => {
                        setRejecting(row);
                        setReason('');
                      }}
                    >
                      驳回
                    </Button>
                  </Space>
                ) : (
                  <span className="weak">已处理</span>
                ),
            },
          ]}
          locale={{ emptyText: <div style={{ padding: '40px 0', color: '#94a3b8' }}>暂无记录</div> }}
        />
      </div>

      <Modal
        open={!!rejecting}
        title="驳回分享"
        okText="确认驳回"
        okButtonProps={{ danger: true, loading: acting }}
        onOk={reject}
        onCancel={() => setRejecting(null)}
      >
        <p className="weak" style={{ marginTop: 0 }}>
          {rejecting ? `${rejecting.creatorName} 分享的「${rejecting.name}」→ ${rejecting.targetLabel}` : ''}
        </p>
        <Input.TextArea
          rows={3}
          maxLength={200}
          placeholder="请填写驳回原因（选填，将展示给分享人）"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </Modal>
    </div>
  );
}
