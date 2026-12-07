import React, { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Progress,
  Select,
  Space,
  Table,
  Tag,
  App as AntApp,
} from 'antd';
import {
  ApiOutlined,
  CheckCircleOutlined,
  EditOutlined,
  PlusOutlined,
  PoweroffOutlined,
} from '@ant-design/icons';
import { api, errMsg, formatBytes } from '../../api';

const DRIVER_LABEL: Record<string, string> = {
  local: '本地磁盘（开发测试）',
  smb: 'SMB 网络共享',
};

export default function Policies() {
  const { message, modal } = AntApp.useApp();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [updatedAt, setUpdatedAt] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [testing, setTesting] = useState(false);
  const [form] = Form.useForm();
  const driver = Form.useWatch('driver', form) || 'local';
  const isSmb = driver === 'smb';
  // 已有对象的策略不允许修改驱动/存储位置，避免存量对象失联
  const locationLocked = !!editing && Number(editing.objects) > 0;

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.get('/admin/policies');
      setRows(res.data.items);
      setUpdatedAt(new Date().toLocaleTimeString('zh-CN', { hour12: false }));
    } catch (err) {
      if (!silent) message.error(errMsg(err));
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // 容量读取真实磁盘/共享，每 5 秒静默刷新
    const timer = setInterval(() => load(true), 5000);
    return () => clearInterval(timer);
  }, []);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ driver: 'local', capacityGb: 1024 });
    setOpen(true);
  };

  const openEdit = (row: any) => {
    setEditing(row);
    form.resetFields();
    form.setFieldsValue({
      name: row.name,
      driver: row.driver,
      capacityGb: Math.max(1, Math.round(Number(row.capacityBytes || 0) / 1024 ** 3)),
      rootPath: row.driver === 'local' ? row.rootPath : undefined,
      smbHost: row.smbHost,
      smbShare: row.smbShare,
      smbSubPath: row.smbSubPath,
      smbUsername: row.smbUsername,
      smbPassword: '',
    });
    setOpen(true);
  };

  const submit = async () => {
    const values = await form.validateFields();
    try {
      if (editing) {
        await api.put(`/admin/policies/${editing.id}`, values);
        message.success('存储策略已更新');
      } else {
        await api.post('/admin/policies', values);
        message.success('存储策略已创建，可随时设为默认');
      }
      setOpen(false);
      setEditing(null);
      form.resetFields();
      load();
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  const testConnection = async () => {
    const values = await form.validateFields();
    setTesting(true);
    try {
      const res = await api.post('/admin/policies/test', { ...values, id: editing?.id });
      message.success(`连接成功：${res.data.path}`);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setTesting(false);
    }
  };

  const setDefault = (row: any) => {
    modal.confirm({
      title: `将「${row.name}」设为默认策略？`,
      content: '切换后仅影响新上传文件，存量文件仍保留在原策略，不会自动迁移。',
      okText: '确认切换',
      cancelText: '取消',
      onOk: async () => {
        try {
          await api.post(`/admin/policies/${row.id}/default`);
          message.success('默认策略已切换');
          load();
        } catch (err) {
          message.error(errMsg(err));
        }
      },
    });
  };

  const toggleStatus = async (row: any) => {
    try {
      await api.post(`/admin/policies/${row.id}/status`, {
        status: row.status === 'enabled' ? 'disabled' : 'enabled',
      });
      message.success(row.status === 'enabled' ? '策略已停用' : '策略已启用');
      load();
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
        <div>
          <h2 className="page-title">存储策略</h2>
          <p className="page-sub">
            生产环境建议通过 IP 接入 SMB/CIFS 网络共享（NAS、异地服务器）；本地磁盘仅用于开发测试。
            默认策略决定新文件落盘位置，容量优先读取真实磁盘/共享，每 5 秒自动刷新（最后更新 {updatedAt || '--'}）
          </p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          新增策略
        </Button>
      </div>

      <Alert
        type="warning"
        showIcon
        style={{ marginBottom: 14 }}
        message="重要边界"
        description="切换默认策略只影响新文件；非空策略禁止停用，默认策略不可直接停用，需先切换默认。已有文件的策略不能修改存储位置或驱动。所有策略操作均写入审计日志。"
      />

      <div className="panel">
        <Table
          rowKey="id"
          loading={loading}
          dataSource={rows}
          pagination={false}
          columns={[
            {
              title: '策略',
              dataIndex: 'name',
              width: 180,
              render: (v: string, row: any) => (
                <Space size={6}>
                  <b>{v}</b>
                  {row.isDefault && <Tag color="blue">默认</Tag>}
                </Space>
              ),
            },
            {
              title: '驱动',
              dataIndex: 'driver',
              width: 130,
              render: (v: string) => <Tag color={v === 'smb' ? 'purple' : 'default'}>{DRIVER_LABEL[v] || v}</Tag>,
            },
            {
              title: '容量使用（实时）',
              width: 340,
              render: (_: any, row: any) => {
                // 容量按云盘对象占用计算；磁盘已用包含系统与其他文件，不能作为策略用量
                const hasDisk = Number(row.diskTotalBytes) > 0;
                const total = hasDisk ? row.diskTotalBytes : row.capacityBytes;
                const used = row.usedBytes;
                const percent = total ? Math.round((used / total) * 1000) / 10 : 0;
                return (
                  <div>
                    <Progress
                      percent={percent}
                      size="small"
                      status={percent >= 90 ? 'exception' : percent >= 80 ? 'active' : 'normal'}
                    />
                    {hasDisk ? (
                      <>
                        <span className="weak">
                          云盘对象 {formatBytes(used)} / 容量 {formatBytes(total)}
                        </span>
                        <br />
                        <span className="weak">
                          磁盘可用 {formatBytes(row.diskFreeBytes)} · {row.objects} 个对象 · 配置上限{' '}
                          {formatBytes(row.capacityBytes)}
                        </span>
                      </>
                    ) : (
                      <>
                        <Tag color="orange">共享容量未就绪</Tag>
                        <span className="weak">
                          云盘对象 {formatBytes(row.usedBytes)} / 配置容量 {formatBytes(row.capacityBytes)} ·{' '}
                          {row.objects} 个对象
                        </span>
                      </>
                    )}
                  </div>
                );
              },
            },
            {
              title: '存储位置',
              dataIndex: 'rootPath',
              render: (v: string, row: any) => (
                <div>
                  <span className="weak" style={{ fontFamily: 'ui-monospace, monospace', fontSize: 12 }}>
                    {v}
                  </span>
                  {row.driver === 'smb' && (
                    <>
                      <br />
                      <span className="weak">
                        账号：{row.smbUsername || '当前服务账号'} · {row.hasCredentials ? '已保存密码' : '未保存密码'}
                      </span>
                    </>
                  )}
                </div>
              ),
            },
            {
              title: '状态',
              dataIndex: 'status',
              width: 90,
              render: (v: string) => (
                <Tag color={v === 'enabled' ? 'green' : 'default'}>{v === 'enabled' ? '启用' : '停用'}</Tag>
              ),
            },
            {
              title: '',
              width: 250,
              align: 'right',
              render: (_: any, row: any) => (
                <Space size={0}>
                  <Button type="link" size="small" icon={<EditOutlined />} onClick={() => openEdit(row)}>
                    编辑
                  </Button>
                  {!row.isDefault && row.status === 'enabled' && (
                    <Popconfirm
                      title="设为默认策略？"
                      description="仅影响新文件，不迁移存量"
                      okText="切换"
                      cancelText="取消"
                      onConfirm={() => setDefault(row)}
                    >
                      <Button type="link" size="small" icon={<CheckCircleOutlined />}>
                        设为默认
                      </Button>
                    </Popconfirm>
                  )}
                  <Button
                    type="link"
                    size="small"
                    danger={row.status === 'enabled'}
                    icon={<PoweroffOutlined />}
                    disabled={row.isDefault}
                    onClick={() => toggleStatus(row)}
                  >
                    {row.status === 'enabled' ? '停用' : '启用'}
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </div>

      <Modal
        title={editing ? '编辑存储策略' : '新增存储策略'}
        open={open}
        onCancel={() => {
          setOpen(false);
          setEditing(null);
        }}
        footer={
          <Space>
            <Button icon={<ApiOutlined />} loading={testing} onClick={testConnection}>
              测试连接
            </Button>
            <Button
              onClick={() => {
                setOpen(false);
                setEditing(null);
              }}
            >
              取消
            </Button>
            <Button type="primary" onClick={submit}>
              {editing ? '保存' : '创建'}
            </Button>
          </Space>
        }
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }} initialValues={{ driver: 'local', capacityGb: 1024 }}>
          <Form.Item
            name="name"
            label="策略名称"
            rules={[
              { required: true, message: '请输入策略名称' },
              { pattern: /^[a-zA-Z0-9_.-]{2,40}$/, message: '2-40 位字母、数字或 _.-' },
            ]}
          >
            <Input placeholder="如 smb-office-nas" />
          </Form.Item>

          <Form.Item name="driver" label="存储类型" rules={[{ required: true }]}>
            <Select
              disabled={locationLocked}
              options={[
                { value: 'local', label: '本地磁盘（开发测试）' },
                { value: 'smb', label: 'SMB/CIFS 网络共享（需填写 IP）' },
              ]}
            />
          </Form.Item>

          {isSmb ? (
            <>
              <Form.Item
                name="smbHost"
                label="服务器 IP / 主机名"
                rules={[{ required: true, message: '请输入服务器 IP 或主机名' }]}
              >
                <Input disabled={locationLocked} placeholder="如 192.168.1.20 或 nas.company.local" />
              </Form.Item>
              <Space style={{ display: 'flex' }} align="start">
                <Form.Item
                  name="smbShare"
                  label="共享名"
                  style={{ flex: 1 }}
                  rules={[{ required: true, message: '请输入共享名' }]}
                >
                  <Input disabled={locationLocked} placeholder="如 yunpan" />
                </Form.Item>
                <Form.Item name="smbSubPath" label="共享内子目录（可选）" style={{ flex: 1 }}>
                  <Input disabled={locationLocked} placeholder="如 storage/policy-02" />
                </Form.Item>
              </Space>
              <Form.Item name="smbUsername" label="访问账号（可选）" extra="留空则以 guest 访问；Linux 下使用该账号凭据挂载">
                <Input placeholder="如 administrator 或 DOMAIN\\svc-yunpan" autoComplete="off" />
              </Form.Item>
              <Form.Item
                name="smbPassword"
                label="访问密码"
                extra={editing?.hasCredentials ? '留空则保持原密码不变；密码使用 AES-256-GCM 加密存储' : '密码使用 AES-256-GCM 加密存储'}
              >
                <Input.Password placeholder={editing?.hasCredentials ? '留空保持不变' : '共享访问密码'} autoComplete="new-password" />
              </Form.Item>
            </>
          ) : (
            <Form.Item
              name="rootPath"
              label="存储根路径（开发测试用）"
              extra="留空则以策略名创建在 data/storage 下；填写本机绝对路径可挂载新磁盘"
            >
              <Input disabled={locationLocked} placeholder="Linux 如 /data/yunpan-storage · Windows 如 D:\yunpan-storage" />
            </Form.Item>
          )}

          <Form.Item
            name="capacityGb"
            label="配置容量上限（GB，仅作记录）"
            extra="容量展示以真实磁盘/共享为准，此项用于共享不可达时的回退显示"
            rules={[{ required: true, message: '请输入容量' }]}
          >
            <InputNumber min={1} max={1024 * 1024} style={{ width: '100%' }} />
          </Form.Item>

          <Alert
            type="info"
            showIcon
            message={
              isSmb
                ? '创建前建议先点击「测试连接」。系统会建立 SMB 连接（Windows 用 net use，Linux 用 mount.cifs 挂载）并写入探针验证可写。'
                : '本地策略仅用于开发测试；生产环境建议使用 SMB 网络共享。'
            }
          />
        </Form>
      </Modal>
    </div>
  );
}
