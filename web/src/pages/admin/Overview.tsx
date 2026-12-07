import React, { useEffect, useState } from 'react';
import { Alert, Card, Col, Progress, Row, Space, Table, Tag, Typography, App as AntApp } from 'antd';
import {
  CloudServerOutlined,
  DatabaseOutlined,
  FileTextOutlined,
  LinkOutlined,
  TeamOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { api, AUDIT_LABELS, errMsg, formatBytes, formatTime, ROLE_COLOR, ROLE_LABEL } from '../../api';
import { useAuth } from '../../auth';

export default function Overview() {
  const { session } = useAuth();
  const { message } = AntApp.useApp();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.get('/admin/stats');
      setData(res.data);
    } catch (err) {
      if (!silent) message.error(errMsg(err));
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // 存储容量为真实磁盘数据，每 10 秒静默刷新
    const timer = setInterval(() => load(true), 10000);
    return () => clearInterval(timer);
  }, []);

  if (!data) {
    return (
      <div>
        <h2 className="page-title">管理概览</h2>
        <Card loading bordered={false} />
      </div>
    );
  }

  const disk = data.storage;
  // 仅在至少一个真实磁盘可用时采用物理容量，避免磁盘全不可达时用 0 覆盖配置容量
  const hasDiskSummary = disk && disk.volumes > 0;
  const totalCapacity = hasDiskSummary ? disk.totalBytes : data.policies.reduce((sum: number, p: any) => sum + (p.capacityBytes || 0), 0);
  // 云盘使用率按对象物理占用计算；磁盘已用包含系统与其他文件，不能当作云盘用量
  const totalUsed = data.policies.reduce((sum: number, p: any) => sum + (p.usedBytes || 0), 0);
  const usedPercent = totalCapacity ? Math.round((totalUsed / totalCapacity) * 1000) / 10 : 0;
  const isR1 = session!.user.role === 'R1';

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h2 className="page-title">管理概览</h2>
        <p className="page-sub">数据范围：{data.scope} · 存储、用户与外链的整体运行情况</p>
      </div>

      {session!.user.role === 'R2' && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 14 }}
          message="部门管理员视角：仅可管理本部门账号与查看本部门相关数据，存储策略与全局设置仅系统管理员可操作"
        />
      )}

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={isR1 ? 6 : 8}>
          <div className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div className="label">用户总数</div>
                <div className="value">{data.users.total || 0}</div>
                <div className="weak">
                  正常 {data.users.active || 0} · 冻结 {data.users.frozen || 0}
                </div>
              </div>
              <div className="stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
                <TeamOutlined />
              </div>
            </div>
          </div>
        </Col>
        <Col xs={24} sm={12} xl={isR1 ? 6 : 8}>
          <div className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div className="label">文件总数</div>
                <div className="value">{data.files.files || 0}</div>
                <div className="weak">
                  文件夹 {data.files.folders || 0} · 合计 {data.files.totalItems || 0}
                </div>
                <div className="weak">
                  {isR1 ? `逻辑大小 ${formatBytes(data.files.bytes)} · 不含回收站` : '本部门有效文件 · 不含回收站'}
                </div>
              </div>
              <div className="stat-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
                <FileTextOutlined />
              </div>
            </div>
          </div>
        </Col>
        {/* 存储使用率卡片仅 R1 展示；R2 的部门已用/剩余额度统一由下方“本部门存储额度”面板承载，避免重复 */}
        {isR1 && (
          <Col xs={24} sm={12} xl={6}>
            <div className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div className="label">存储使用率</div>
                  <div className="value">{usedPercent}%</div>
                  <div className="weak">
                    云盘对象 {formatBytes(totalUsed)} / 容器 {formatBytes(totalCapacity)}
                  </div>
                  <div className="weak">
                    {hasDiskSummary
                      ? `磁盘可用 ${formatBytes(disk.freeBytes)}（${disk.volumes} 个卷）`
                      : '磁盘容量暂不可读，使用配置容量'}
                  </div>
                </div>
                <div className="stat-icon" style={{ background: '#fff7ed', color: '#ea580c' }}>
                  <DatabaseOutlined />
                </div>
              </div>
            </div>
          </Col>
        )}
        <Col xs={24} sm={12} xl={isR1 ? 6 : 8}>
          <div className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div className="label">外链总数</div>
                <div className="value">{data.shares}</div>
                <div className="weak">
                  有效 {data.shareStats?.active || 0} · 不可用 {data.shareStats?.inactive || 0}
                </div>
                <div className="weak">默认有效期 {data.settings.shareDefaultExpireDays} 天</div>
              </div>
              <div className="stat-icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
                <LinkOutlined />
              </div>
            </div>
          </div>
        </Col>
      </Row>

      {/* 部门管理员专属：本部门存储额度汇总与成员个人配额使用情况 */}
      {!isR1 && data.deptStorage && (
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24} lg={8}>
            <div className="panel" style={{ height: '100%' }}>
              <Space style={{ marginBottom: 8 }}>
                <DatabaseOutlined style={{ color: '#2563eb' }} />
                <Typography.Text strong>本部门存储额度</Typography.Text>
              </Space>
              <Progress
                percent={Math.round(data.deptStorage.ratio * 1000) / 10}
                status={data.deptStorage.ratio >= 0.95 ? 'exception' : data.deptStorage.ratio >= 0.8 ? 'active' : 'normal'}
              />
              <div className="weak" style={{ marginTop: 4 }}>
                {formatBytes(data.deptStorage.usedBytes)} / {formatBytes(data.deptStorage.quotaBytes)}（
                {Math.round(data.deptStorage.ratio * 1000) / 10}%）
              </div>
              <div style={{ display: 'flex', gap: 24, marginTop: 18 }}>
                <div>
                  <div className="label">总额度</div>
                  <div style={{ fontSize: 18, fontWeight: 600 }}>{formatBytes(data.deptStorage.quotaBytes)}</div>
                </div>
                <div>
                  <div className="label">已使用</div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: '#ea580c' }}>
                    {formatBytes(data.deptStorage.usedBytes)}
                  </div>
                </div>
                <div>
                  <div className="label">剩余额度</div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: '#059669' }}>
                    {formatBytes(data.deptStorage.freeBytes)}
                  </div>
                </div>
              </div>
            </div>
          </Col>
          <Col xs={24} lg={16}>
            <div className="panel">
              <Space style={{ marginBottom: 12 }}>
                <TeamOutlined style={{ color: '#2563eb' }} />
                <Typography.Text strong>本部门成员配额使用</Typography.Text>
              </Space>
              <Table
                rowKey="id"
                size="small"
                dataSource={data.deptStorage.members}
                pagination={false}
                columns={[
                  {
                    title: '成员',
                    width: 180,
                    render: (_: any, row: any) => (
                      <div>
                        <div style={{ fontWeight: 500, fontFamily: 'ui-monospace, monospace' }}>
                          {row.employeeNo || '-'}
                        </div>
                        <span className="weak">{row.displayName}</span>
                      </div>
                    ),
                  },
                  {
                    title: '角色',
                    dataIndex: 'role',
                    width: 110,
                    render: (v: string) => <Tag color={ROLE_COLOR[v]}>{ROLE_LABEL[v] || v}</Tag>,
                  },
                  { title: '用户组', dataIndex: 'groupName', width: 120 },
                  {
                    title: '已用 / 配额',
                    width: 200,
                    render: (_: any, row: any) => {
                      const pct = row.quotaBytes ? Math.round((row.usedBytes / row.quotaBytes) * 1000) / 10 : 0;
                      return (
                        <div>
                          <Progress
                            percent={Math.min(100, pct)}
                            size="small"
                            showInfo={false}
                            status={pct >= 95 ? 'exception' : pct >= 80 ? 'active' : 'normal'}
                            style={{ margin: 0 }}
                          />
                          <span className="weak">
                            {formatBytes(row.usedBytes)} / {formatBytes(row.quotaBytes)}
                          </span>
                        </div>
                      );
                    },
                  },
                ]}
              />
            </div>
          </Col>
        </Row>
      )}

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} xl={14}>
          {isR1 ? (
            <div className="panel">
              <Space style={{ marginBottom: 14 }}>
                <CloudServerOutlined style={{ color: '#2563eb' }} />
                <Typography.Text strong>存储策略用量</Typography.Text>
              </Space>
              {data.policies.map((p: any) => {
                const hasDisk = Number(p.diskTotalBytes) > 0;
                const total = hasDisk ? p.diskTotalBytes : p.capacityBytes;
                // 策略进度按云盘对象占用计算，磁盘已用不能代表该策略的云盘用量
                const used = p.usedBytes;
                const percent = total ? Math.round((used / total) * 1000) / 10 : 0;
                return (
                  <div key={p.id} style={{ marginBottom: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <Space size={8}>
                        <span style={{ fontWeight: 500 }}>{p.name}</span>
                        {p.isDefault && <Tag color="blue">默认</Tag>}
                        <Tag color={p.status === 'enabled' ? 'green' : 'default'}>
                          {p.status === 'enabled' ? '启用' : '停用'}
                        </Tag>
                      </Space>
                      <span className="weak">
                        {hasDisk
                          ? `云盘对象 ${formatBytes(used)} / ${formatBytes(total)}（${percent}%）`
                          : `磁盘不可达 · 云盘对象 ${formatBytes(used)} / 配置 ${formatBytes(total)}（${percent}%）`}
                      </span>
                    </div>
                    <Progress
                      percent={percent}
                      showInfo={false}
                      status={percent >= 90 ? 'exception' : percent >= 80 ? 'active' : 'normal'}
                    />
                    <div className="weak">
                      {p.objects} 个对象{hasDisk ? ` · 磁盘可用 ${formatBytes(p.diskFreeBytes)}` : ''}
                    </div>
                    <div className="weak" style={{ fontFamily: 'ui-monospace, monospace' }}>
                      {p.rootPath}
                    </div>
                  </div>
                );
              })}
              {data.policies.length === 0 && <div className="weak">暂无存储策略</div>}
              <Alert
                style={{ marginTop: 6 }}
                type="warning"
                showIcon
                icon={<WarningOutlined />}
                message="切换默认策略只影响新上传文件，存量文件不会自动迁移"
              />
            </div>
          ) : (
            <div className="panel" style={{ height: '100%' }}>
              <Space style={{ marginBottom: 14 }}>
                <TeamOutlined style={{ color: '#2563eb' }} />
                <Typography.Text strong>部门管理员权限边界</Typography.Text>
              </Space>
              <ul style={{ color: '#475569', fontSize: 13, lineHeight: 2.1, paddingLeft: 18, margin: 0 }}>
                <li>可创建、冻结、解冻、重置本部门员工账号</li>
                <li>仅可查看本部门成员的操作日志与容量使用</li>
                <li>不可创建部门管理员或系统管理员</li>
                <li>不可访问存储策略、系统设置与全局容量配置</li>
                <li>所有账号与权限变更均写入审计日志</li>
              </ul>
              <Alert
                style={{ marginTop: 18 }}
                type="info"
                showIcon
                message="存储策略与系统设置由系统管理员统一维护"
              />
            </div>
          )}
        </Col>

        <Col xs={24} xl={10}>
          <div className="panel">
            <Space style={{ marginBottom: 14 }}>
              <FileTextOutlined style={{ color: '#2563eb' }} />
              <Typography.Text strong>最近操作</Typography.Text>
            </Space>
            <Table
              rowKey="id"
              size="small"
              loading={loading}
              pagination={false}
              dataSource={data.recent}
              columns={[
                {
                  title: '时间',
                  dataIndex: 'createdAt',
                  width: 130,
                  render: (v: string) => <span className="weak">{formatTime(v)}</span>,
                },
                {
                  title: '操作人',
                  dataIndex: 'actorName',
                  width: 110,
                  // 与【用户与权限】一致：工号在上（加粗等宽），姓名在下（灰色）
                  render: (v: string, row: any) => (
                    <div>
                      <div style={{ fontWeight: 500, fontFamily: 'ui-monospace, monospace' }}>
                        {row.actorEmployeeNo || '-'}
                      </div>
                      <span className="weak">{v || 'system'}</span>
                    </div>
                  ),
                },
                {
                  title: '动作',
                  dataIndex: 'action',
                  render: (v: string) => <Tag>{AUDIT_LABELS[v] || v}</Tag>,
                },
              ]}
            />
          </div>
        </Col>
      </Row>
    </div>
  );
}
