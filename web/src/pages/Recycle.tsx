import React, { useEffect, useState } from 'react';
import { Alert, Button, Popconfirm, Space, Table, Tag, Typography, App as AntApp } from 'antd';
import { DeleteOutlined, UndoOutlined, ClearOutlined } from '@ant-design/icons';
import { api, errMsg, formatBytes, formatTime } from '../api';
import { NodeIcon } from '../components/NodeIcon';
import { useAuth } from '../auth';

interface RecycleRow {
  id: number;
  name: string;
  type: 'file' | 'folder';
  size: number;
  mime: string | null;
  deletedAt: string;
  expireAt: string;
}

export default function Recycle() {
  const { message, modal } = AntApp.useApp();
  const { refresh } = useAuth();
  const [rows, setRows] = useState<RecycleRow[]>([]);
  const [retention, setRetention] = useState(30);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/recycle');
      setRows(res.data.items);
      setRetention(res.data.retentionDays);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const restore = async (row: RecycleRow) => {
    try {
      // 还原会重新占用配额，后端可能因配额不足拒绝；成功后需刷新全局容量
      await api.post(`/recycle/${row.id}/restore`);
      message.success('已还原到原目录');
      load();
      refresh();
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  const purge = async (row: RecycleRow) => {
    try {
      await api.delete(`/recycle/${row.id}`);
      message.success('已彻底删除');
      load();
      refresh();
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  const clearAll = () => {
    modal.confirm({
      title: '清空回收站',
      content: '清空后所有文件将不可恢复（本期无备份盘），确认继续？',
      okText: '彻底删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        try {
          await api.delete('/recycle');
          message.success('回收站已清空');
          load();
          refresh();
        } catch (err) {
          message.error(errMsg(err));
        }
      },
    });
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
        <div>
          <h2 className="page-title">回收站</h2>
          <p className="page-sub">删除的文件保留 {retention} 天，到期自动清理</p>
        </div>
        <Button danger icon={<ClearOutlined />} onClick={clearAll} disabled={!rows.length}>
          清空回收站
        </Button>
      </div>

      <Alert
        type="warning"
        showIcon
        style={{ marginBottom: 14 }}
        message="本期未配置备份盘：彻底删除后不可恢复，回收站是唯一的短周期兜底"
      />

      <div className="panel">
        <Table
          rowKey="id"
          loading={loading}
          dataSource={rows}
          pagination={false}
          columns={[
            {
              title: '名称',
              dataIndex: 'name',
              render: (_: any, row: RecycleRow) => (
                <div className="file-name" style={{ cursor: 'default' }}>
                  <NodeIcon node={{ type: row.type, mime: row.mime, name: row.name }} />
                  <span className="label">{row.name}</span>
                </div>
              ),
            },
            {
              title: '大小',
              dataIndex: 'size',
              width: 110,
              render: (size: number, row: RecycleRow) => (row.type === 'folder' ? '—' : formatBytes(size)),
            },
            {
              title: '删除时间',
              dataIndex: 'deletedAt',
              width: 170,
              render: (v: string) => formatTime(v),
            },
            {
              title: '剩余保留',
              dataIndex: 'expireAt',
              width: 130,
              render: (v: string) => {
                // 向上取整计算剩余天数；<=3 天标红提醒即将自动清理
                const days = Math.max(0, Math.ceil((new Date(v).getTime() - Date.now()) / 86400000));
                return <Tag color={days <= 3 ? 'red' : 'default'}>{days} 天</Tag>;
              },
            },
            {
              title: '',
              width: 200,
              align: 'right',
              render: (_: any, row: RecycleRow) => (
                <Space>
                  <Button type="text" size="small" icon={<UndoOutlined />} onClick={() => restore(row)}>
                    还原
                  </Button>
                  <Popconfirm
                    title="彻底删除？"
                    description="删除后不可恢复"
                    okText="删除"
                    okButtonProps={{ danger: true }}
                    onConfirm={() => purge(row)}
                  >
                    <Button type="text" size="small" danger icon={<DeleteOutlined />}>
                      彻底删除
                    </Button>
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
          locale={{
            emptyText: (
              <div style={{ padding: '40px 0', color: '#94a3b8' }}>
                <DeleteOutlined style={{ fontSize: 28, display: 'block', marginBottom: 10 }} />
                回收站是空的
              </div>
            ),
          }}
        />
      </div>
    </div>
  );
}
