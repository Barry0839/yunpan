import React, { useEffect, useState } from 'react';
import { Button, DatePicker, Input, Select, Space, Table, Tag, Tooltip, App as AntApp } from 'antd';
import { DownloadOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { api, AUDIT_LABELS, errMsg, formatTime, saveBlob } from '../../api';

const { RangePicker } = DatePicker;

export default function Audit() {
  const { message } = AntApp.useApp();
  const [rows, setRows] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [loading, setLoading] = useState(false);
  const [range, setRange] = useState<[Dayjs, Dayjs] | null>(null);
  const [action, setAction] = useState<string>();
  const [actor, setActor] = useState('');

  const params = () => ({
    // 起止日期分别取当天 00:00 与 23:59:59，避免漏掉结束当天的记录
    from: range?.[0]?.startOf('day').toISOString(),
    to: range?.[1]?.endOf('day').toISOString(),
    action,
    actor: actor || undefined,
  });

  const load = async (nextPage = page, nextSize = pageSize) => {
    setLoading(true);
    try {
      const res = await api.get('/admin/audit', {
        params: { ...params(), page: nextPage, pageSize: nextSize },
      });
      setRows(res.data.items);
      setTotal(res.data.total);
      setPage(res.data.page);
      setPageSize(res.data.pageSize);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // 日期/操作类型变化时回到第一页重新查询；操作人需点击查询或回车触发
    load(1, pageSize);
  }, [range, action]);

  const exportCsv = async () => {
    try {
      // 以 Blob 接收，保留后端写入的 UTF-8 BOM，Excel 打开中文不乱码
      const res = await api.get('/admin/audit/export', { params: params(), responseType: 'blob' });
      saveBlob(res.data as Blob, `audit-${dayjs().format('YYYYMMDD-HHmm')}.csv`);
      message.success('审计日志已导出');
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
        <div>
          <h2 className="page-title">操作日志</h2>
          <p className="page-sub">登录、文件、外链、账号、策略等关键操作全程留痕，支持筛选与导出</p>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={() => load(page, pageSize)}>
            刷新
          </Button>
          <Button icon={<DownloadOutlined />} onClick={exportCsv}>
            导出 CSV
          </Button>
        </Space>
      </div>

      <div className="panel">
        <div className="toolbar">
          <RangePicker
            value={range}
            onChange={(value) => setRange(value as [Dayjs, Dayjs] | null)}
            allowClear
            style={{ width: 260 }}
          />
          <Select
            allowClear
            placeholder="操作类型"
            style={{ width: 180 }}
            value={action}
            onChange={setAction}
            options={Object.entries(AUDIT_LABELS).map(([value, label]) => ({ value, label }))}
            showSearch
            optionFilterProp="label"
          />
          <Input
            allowClear
            prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
            placeholder="操作人"
            style={{ width: 180 }}
            value={actor}
            onChange={(e) => setActor(e.target.value)}
            onPressEnter={() => load(1, pageSize)}
          />
          <Button type="primary" onClick={() => load(1, pageSize)}>
            查询
          </Button>
          <span className="spacer" />
          <span className="weak">共 {total} 条记录</span>
        </div>

        <Table
          rowKey="id"
          loading={loading}
          dataSource={rows}
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            pageSizeOptions: [20, 50, 100],
            showTotal: (t) => `共 ${t} 条`,
            onChange: (p, size) => load(p, size),
          }}
          columns={[
            {
              title: '时间',
              dataIndex: 'createdAt',
              width: 170,
              render: (v: string) => <span className="weak">{formatTime(v)}</span>,
            },
            {
              title: '操作人',
              dataIndex: 'actorName',
              width: 140,
              // 与【用户与权限】一致：工号在上（加粗等宽），姓名在下（灰色）
              render: (v: string, row: any) => (
                <Tooltip title={`ID ${row.actorId ?? '-'}`}>
                  <div>
                    <div style={{ fontWeight: 500, fontFamily: 'ui-monospace, monospace' }}>
                      {row.actorEmployeeNo || '-'}
                    </div>
                    <span className="weak">{v || 'system'}</span>
                  </div>
                </Tooltip>
              ),
            },
            {
              title: '动作',
              dataIndex: 'action',
              width: 150,
              render: (v: string) => <Tag color="blue">{AUDIT_LABELS[v] || v}</Tag>,
            },
            {
              title: '对象',
              width: 180,
              render: (_: any, row: any) => (
                <span className="weak">
                  {row.targetType || '-'}
                  {row.targetId ? ` #${row.targetId}` : ''}
                </span>
              ),
            },
            {
              title: '详情',
              dataIndex: 'detail',
              render: (detail: any) => {
                const text = JSON.stringify(detail);
                return (
                  <Tooltip title={text} placement="topLeft">
                    <span
                      style={{
                        display: 'inline-block',
                        maxWidth: 420,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontSize: 12,
                        color: '#475569',
                        fontFamily: 'ui-monospace, monospace',
                      }}
                    >
                      {text}
                    </span>
                  </Tooltip>
                );
              },
            },
            {
              title: 'IP',
              dataIndex: 'ip',
              width: 140,
              render: (v: string) => <span className="weak">{v || '-'}</span>,
            },
          ]}
        />
      </div>
    </div>
  );
}
