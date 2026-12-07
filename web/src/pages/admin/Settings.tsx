import React, { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Space,
  Switch,
  Table,
  Tabs,
  Tag,
  Typography,
  App as AntApp,
} from 'antd';
import { PlusOutlined, SaveOutlined } from '@ant-design/icons';
import { api, errMsg, formatBytes, ROLE_COLOR, ROLE_LABEL } from '../../api';

/** 名称型实体（公司/部门）管理：列表 + 新增/重命名/删除，供系统设置集中维护 */
function NamedEntityManager({ endpoint, label, extra }: { endpoint: string; label: string; extra?: string }) {
  const { message } = AntApp.useApp();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/${endpoint}`);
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

  const openAdd = () => {
    setEditing(null);
    setName('');
    setOpen(true);
  };

  const openEdit = (row: any) => {
    setEditing(row);
    setName(row.name);
    setOpen(true);
  };

  const submit = async () => {
    const n = name.trim();
    if (!n) {
      message.warning(`请输入${label}名称`);
      return;
    }
    setSaving(true);
    try {
      if (editing) await api.put(`/admin/${endpoint}/${editing.id}`, { name: n });
      else await api.post(`/admin/${endpoint}`, { name: n });
      message.success('已保存');
      setOpen(false);
      load();
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: any) => {
    try {
      await api.delete(`/admin/${endpoint}/${row.id}`);
      message.success('已删除');
      load();
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
          {extra || `${label}列表`}
        </Typography.Text>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>
          新增{label}
        </Button>
      </div>
      <Table
        rowKey="id"
        size="small"
        loading={loading}
        dataSource={rows}
        pagination={false}
        columns={[
          { title: `${label}名称`, dataIndex: 'name', render: (v: string) => <b>{v}</b> },
          { title: '员工数', dataIndex: 'members', width: 90 },
          {
            title: '',
            width: 130,
            align: 'right',
            render: (_: any, row: any) => (
              <Space size={0}>
                <Button type="link" size="small" onClick={() => openEdit(row)}>
                  重命名
                </Button>
                <Popconfirm
                  title={`删除${label}「${row.name}」？`}
                  description={row.members > 0 ? `仍有员工归属该${label}，无法删除` : '删除后不可恢复'}
                  okText="删除"
                  cancelText="取消"
                  okButtonProps={{ danger: true, disabled: row.members > 0 }}
                  onConfirm={() => remove(row)}
                >
                  <Button type="link" size="small" danger>
                    删除
                  </Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />
      <Modal
        title={editing ? `重命名${label}` : `新增${label}`}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={submit}
        okText="保存"
        confirmLoading={saving}
        destroyOnClose
      >
        <Input
          placeholder={`${label}名称`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onPressEnter={submit}
        />
      </Modal>
    </div>
  );
}

/** 用户组管理：名称、配额、单文件上限、外链与 WebDAV 开关 */
function GroupManager() {
  const { message } = AntApp.useApp();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/groups');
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

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ quotaGb: 15, singleFileMb: 2048, allowExternalShare: true, allowWebdav: true });
    setOpen(true);
  };

  const openEdit = (row: any) => {
    setEditing(row);
    form.setFieldsValue({
      name: row.name,
      quotaGb: Math.round(row.quotaBytes / 1024 ** 3),
      singleFileMb: Math.round(row.singleFileLimitBytes / 1024 ** 2),
      allowExternalShare: row.allowExternalShare,
      allowWebdav: row.allowWebdav,
    });
    setOpen(true);
  };

  const submit = async () => {
    const values = await form.validateFields();
    try {
      if (editing) await api.patch(`/admin/groups/${editing.id}`, values);
      else await api.post('/admin/groups', values);
      message.success('用户组已保存');
      setOpen(false);
      load();
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
          按部门或岗位定义容量上限、单文件大小、外链与 WebDAV 开关
        </Typography.Text>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openCreate}>
          新增用户组
        </Button>
      </div>
      <Table
        rowKey="id"
        size="small"
        loading={loading}
        dataSource={rows}
        pagination={false}
        columns={[
          { title: '用户组', dataIndex: 'name', render: (v: string) => <b>{v}</b> },
          { title: '成员数', dataIndex: 'members', width: 90 },
          { title: '容量配额', dataIndex: 'quotaBytes', width: 120, render: (v: number) => formatBytes(v) },
          { title: '单文件上限', dataIndex: 'singleFileLimitBytes', width: 120, render: (v: number) => formatBytes(v) },
          {
            title: '外链',
            dataIndex: 'allowExternalShare',
            width: 80,
            render: (v: boolean) => <Tag color={v ? 'green' : 'default'}>{v ? '允许' : '禁止'}</Tag>,
          },
          {
            title: 'WebDAV',
            dataIndex: 'allowWebdav',
            width: 80,
            render: (v: boolean) => <Tag color={v ? 'green' : 'default'}>{v ? '允许' : '禁止'}</Tag>,
          },
          {
            title: '',
            width: 80,
            align: 'right',
            render: (_: any, row: any) => (
              <Button type="link" size="small" onClick={() => openEdit(row)}>
                编辑
              </Button>
            ),
          },
        ]}
      />
      <Modal
        title={editing ? `编辑用户组 · ${editing.name}` : '新增用户组'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={submit}
        okText="保存"
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="用户组名称" rules={[{ required: true, message: '请输入名称' }]}>
            <Input placeholder="如 设计部组" />
          </Form.Item>
          <Form.Item name="quotaGb" label="人均容量配额（GB）" rules={[{ required: true }]}>
            <InputNumber min={1} max={10240} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="singleFileMb" label="单文件大小上限（MB）" rules={[{ required: true }]}>
            <InputNumber min={1} max={1024 * 20} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="allowExternalShare" label="允许创建外链" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="allowWebdav" label="允许使用 WebDAV" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

/** 角色：固定权限档位，仅展示说明，不支持增删改 */
function RoleInfo() {
  const roles = [
    { key: 'R1', desc: '系统管理员：全局配置、存储策略、全部账号与审计，拥有最高权限' },
    { key: 'R2', desc: '部门管理员：管理本部门员工、查看本部门员工文件，无法访问存储策略与全局设置' },
    { key: 'R3', desc: '普通员工：管理个人文件、分享与回收站' },
    { key: 'R4', desc: '外部协作者：仅可访问被分享的内容，功能受限' },
  ];
  return (
    <Space direction="vertical" size={10} style={{ width: '100%' }}>
      <Typography.Text type="secondary" style={{ fontSize: 13 }}>
        角色为内置权限档位，不可增删改；新建/编辑用户时仅支持从以下角色中选择
      </Typography.Text>
      {roles.map((r) => (
        <div key={r.key} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <Tag color={ROLE_COLOR[r.key]} style={{ minWidth: 92, textAlign: 'center' }}>
            {ROLE_LABEL[r.key]}
          </Tag>
          <span className="weak" style={{ flex: 1 }}>
            {r.desc}
          </span>
        </div>
      ))}
    </Space>
  );
}

export default function Settings() {
  const { message } = AntApp.useApp();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/settings');
      form.setFieldsValue({
        share_default_expire_days: Number(res.data.share_default_expire_days || 7),
        share_max_expire_days: Number(res.data.share_max_expire_days || 30),
        recycle_retention_days: Number(res.data.recycle_retention_days || 30),
      });
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    const values = await form.validateFields();
    if (values.share_default_expire_days > values.share_max_expire_days) {
      message.error('默认有效期不能超过最长有效期');
      return;
    }
    setSaving(true);
    try {
      await api.put('/admin/settings', values);
      message.success('系统设置已保存');
      load();
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h2 className="page-title">系统设置</h2>
        <p className="page-sub">全局策略、公司与部门、用户组配额的集中配置；用户页面的公司/角色/部门/用户组仅支持选择</p>
      </div>

      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 14 }}
        message="编辑入口说明"
        description="公司、部门、用户组在此集中维护，角色的选项固定不可修改；用户在「用户与权限」页新建/编辑时只能从这些选项中下拉选择。"
      />

      <Tabs
        items={[
          {
            key: 'global',
            label: '全局参数',
            children: (
              <div className="panel" style={{ maxWidth: 720 }}>
                <Space direction="vertical" size={4} style={{ marginBottom: 18 }}>
                  <Typography.Text strong>外链分享策略</Typography.Text>
                  <span className="weak">员工创建外链时可选的最长有效期，以及默认预选值</span>
                </Space>
                <Form form={form} layout="vertical" disabled={loading}>
                  <Form.Item
                    name="share_default_expire_days"
                    label="外链默认有效期（天）"
                    rules={[{ required: true }]}
                    extra="员工创建分享时表单默认选中的天数，1-30 天"
                  >
                    <InputNumber min={1} max={30} style={{ width: '100%' }} />
                  </Form.Item>
                  <Form.Item
                    name="share_max_expire_days"
                    label="外链最长有效期（天）"
                    rules={[{ required: true }]}
                    extra="超过该天数的分享请求会被服务端自动收敛，1-365 天"
                  >
                    <InputNumber min={1} max={365} style={{ width: '100%' }} />
                  </Form.Item>

                  <div style={{ height: 1, background: '#eef2f7', margin: '8px 0 20px' }} />

                  <Space direction="vertical" size={4} style={{ marginBottom: 18 }}>
                    <Typography.Text strong>回收站</Typography.Text>
                    <span className="weak">删除文件在回收站的保留时长，到期后自动清理</span>
                  </Space>
                  <Form.Item
                    name="recycle_retention_days"
                    label="回收站保留天数"
                    rules={[{ required: true }]}
                    extra="建议 30 天；本期无备份盘，过期清理后不可恢复"
                  >
                    <InputNumber min={1} max={180} style={{ width: '100%' }} />
                  </Form.Item>

                  <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={save} disabled={loading}>
                    保存设置
                  </Button>
                </Form>
              </div>
            ),
          },
          {
            key: 'company',
            label: '公司',
            children: (
              <div className="panel" style={{ maxWidth: 720 }}>
                <NamedEntityManager endpoint="companies" label="公司" extra="用户归属的公司主体，新建用户时仅可选" />
              </div>
            ),
          },
          {
            key: 'department',
            label: '部门',
            children: (
              <div className="panel" style={{ maxWidth: 720 }}>
                <NamedEntityManager endpoint="departments" label="部门" extra="员工所属部门，新建用户时仅可选" />
              </div>
            ),
          },
          {
            key: 'group',
            label: '用户组',
            children: (
              <div className="panel" style={{ maxWidth: 820 }}>
                <GroupManager />
              </div>
            ),
          },
          {
            key: 'role',
            label: '角色',
            children: (
              <div className="panel" style={{ maxWidth: 720 }}>
                <RoleInfo />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}