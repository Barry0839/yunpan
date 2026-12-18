import React, { useEffect, useState } from 'react';
import {
  Alert,
  AutoComplete,
  Button,
  Col,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Switch,
  Table,
  Tabs,
  Tag,
  Typography,
  App as AntApp,
} from 'antd';
import { PlusOutlined, ReloadOutlined, SaveOutlined } from '@ant-design/icons';
import { api, errMsg, formatBytes, ROLE_COLOR, ROLE_LABEL } from '../../api';

/** 名称型实体（公司/部门）管理：列表 + 新增/重命名/删除，供系统设置集中维护；部门需归属公司 */
function NamedEntityManager({
  endpoint,
  label,
  extra,
  withCompany,
}: {
  endpoint: string;
  label: string;
  extra?: string;
  withCompany?: boolean;
}) {
  const { message } = AntApp.useApp();
  const [rows, setRows] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [name, setName] = useState('');
  const [companyId, setCompanyId] = useState<number | undefined>(undefined);
  const [filterCompanyId, setFilterCompanyId] = useState<number | undefined>(undefined);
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

  // 公司列表显式加载并提示失败原因，避免下拉为空却无任何反馈
  const loadCompanies = async () => {
    if (!withCompany) return;
    try {
      const res = await api.get('/admin/companies');
      setCompanies(res.data.items || []);
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  useEffect(() => {
    load();
    loadCompanies();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setCompanyId(filterCompanyId);
    // 打开弹窗时刷新公司列表，确保新增的公司能立即被选择
    loadCompanies();
    setOpen(true);
  };

  const openEdit = (row: any) => {
    setEditing(row);
    setName(row.name);
    setCompanyId(row.companyId || undefined);
    setOpen(true);
  };

  const submit = async () => {
    const n = name.trim();
    if (!n) {
      message.warning(`请输入${label}名称`);
      return;
    }
    if (withCompany && !companyId) {
      message.warning('请选择所属公司');
      return;
    }
    setSaving(true);
    try {
      const body: any = { name: n };
      if (withCompany) body.companyId = companyId;
      if (editing) await api.put(`/admin/${endpoint}/${editing.id}`, body);
      else await api.post(`/admin/${endpoint}`, body);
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
        <Space size={8}>
          {withCompany && (
            <Select
              size="small"
              allowClear
              placeholder="按公司筛选"
              style={{ width: 160 }}
              value={filterCompanyId}
              onChange={(v) => setFilterCompanyId(v)}
              options={companies.map((c) => ({ value: c.id, label: c.name }))}
            />
          )}
          <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>
            新增{label}
          </Button>
        </Space>
      </div>
      <Table
        rowKey="id"
        size="small"
        loading={loading}
        dataSource={
          withCompany && filterCompanyId ? rows.filter((r) => r.companyId === filterCompanyId) : rows
        }
        pagination={false}
        columns={[
          ...(withCompany
            ? [
                {
                  title: '所属公司',
                  dataIndex: 'companyName',
                  width: 160,
                  render: (v: string) => v || <span className="weak">未归属</span>,
                },
              ]
            : []),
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
        title={editing ? `编辑${label}` : `新增${label}`}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={submit}
        okText="保存"
        confirmLoading={saving}
        destroyOnClose
      >
        {withCompany && companies.length === 0 && (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 12 }}
            message="暂无公司，请先在「公司」页签新增公司后再添加部门"
          />
        )}
        {withCompany && (
          <Select
            placeholder="选择所属公司"
            style={{ width: '100%', marginBottom: 12 }}
            value={companyId}
            onChange={(v) => setCompanyId(v)}
            options={companies.map((c) => ({ value: c.id, label: c.name }))}
          />
        )}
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
    form.setFieldsValue({ quotaGb: 15, singleFileMb: 2048, allowShare: true, allowDownload: true });
    setOpen(true);
  };

  const openEdit = (row: any) => {
    setEditing(row);
    form.setFieldsValue({
      name: row.name,
      quotaGb: Math.round(row.quotaBytes / 1024 ** 3),
      singleFileMb: Math.round(row.singleFileLimitBytes / 1024 ** 2),
      allowShare: row.allowShare,
      allowDownload: row.allowDownload,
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
          按部门或岗位定义容量上限、单文件大小，以及是否允许分享与下载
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
            title: '分享',
            dataIndex: 'allowShare',
            width: 80,
            render: (v: boolean) => <Tag color={v ? 'green' : 'default'}>{v ? '允许' : '禁止'}</Tag>,
          },
          {
            title: '下载',
            dataIndex: 'allowDownload',
            width: 80,
            render: (v: boolean) => <Tag color={v ? 'green' : 'default'}>{v ? '允许' : '仅预览'}</Tag>,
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
            <Input placeholder="如 研发组" />
          </Form.Item>
          <Form.Item name="quotaGb" label="人均容量配额（GB）" rules={[{ required: true }]}>
            <InputNumber min={1} max={10240} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="singleFileMb" label="单文件大小上限（MB）" rules={[{ required: true }]}>
            <InputNumber min={1} max={1024 * 20} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="allowShare" label="允许创建分享" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item
            name="allowDownload"
            label="允许下载文件（关闭后仅可在线预览）"
            valuePropName="checked"
          >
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

/** 数据库配置：读写项目根目录 config.json，保存后需重启服务生效 */
function DbConfigPanel() {
  const { message, modal } = AntApp.useApp();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [envOverrides, setEnvOverrides] = useState<string[]>([]);
  const [configFile, setConfigFile] = useState('');
  const [hasPassword, setHasPassword] = useState(false);
  // 达梦模式（Schema）候选：可下拉选择，也可直接输入，留空表示用账号默认模式
  const [schemas, setSchemas] = useState<string[]>([]);
  const [schemaLoading, setSchemaLoading] = useState(false);
  const [schemaError, setSchemaError] = useState('');
  const driver = Form.useWatch('driver', form);

  // 用当前表单里的连接参数向达梦读取模式列表；密码留空时后端沿用已保存的密码
  const loadSchemas = async () => {
    const v = form.getFieldsValue();
    setSchemaLoading(true);
    setSchemaError('');
    try {
      const res = await api.get('/admin/db-schemas', {
        params: { host: v.host, port: v.port, user: v.user, password: v.password },
      });
      setSchemas(res.data.schemas || []);
      if (res.data.error) setSchemaError(String(res.data.error));
    } catch (err) {
      setSchemaError(errMsg(err));
    } finally {
      setSchemaLoading(false);
    }
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/db-config');
      setDrivers(res.data.drivers || []);
      setEnvOverrides(res.data.envOverrides || []);
      setConfigFile(res.data.configFile || '');
      setHasPassword(!!res.data.hasPassword);
      form.setFieldsValue({
        driver: res.data.driver,
        sqliteFile: res.data.sqliteFile,
        host: res.data.host,
        port: res.data.port,
        user: res.data.user,
        password: '',
        database: res.data.database,
        poolSize: res.data.poolSize,
        ssl: res.data.ssl,
      });
      if (res.data.driver === 'dm') loadSchemas();
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // 切换数据库类型时带出该库的默认端口/账号/库名，减少手填
  const onDriverChange = (value: string) => {
    const preset = drivers.find((d) => d.value === value);
    if (!preset) return;
    form.setFieldsValue({ port: preset.port, user: preset.user, database: preset.database });
    if (value === 'dm') {
      setSchemas([]);
      loadSchemas();
    }
  };

  const save = async () => {
    const values = await form.validateFields();
    setSaving(true);
    try {
      const res = await api.put('/admin/db-config', values);
      message.success('数据库配置已保存');
      if (res.data.restartRequired) {
        modal.info({
          title: '需要重启服务生效',
          content: (
            <div style={{ lineHeight: 1.9 }}>
              <div>
                配置已写入 <code>{configFile}</code>，重启服务后生效：
              </div>
              <div>
                <code>systemctl restart yunpan</code>
              </div>
              <div className="weak">
                若已通过环境变量 YUNPAN_DB_* 指定数据库，环境变量优先级更高，界面配置不会生效。
              </div>
            </div>
          ),
        });
      }
      load();
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="panel" style={{ maxWidth: 1080 }}>
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 14 }}
        message="数据库连接配置"
        description={`当前生效驱动与下列配置一致；修改后需重启服务（systemctl restart yunpan）。配置文件：${configFile}`}
      />
      {envOverrides.length > 0 && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 14 }}
          message="检测到环境变量覆盖"
          description={`以下环境变量优先于配置文件，保存后仍以环境变量为准：${envOverrides.join('、')}`}
        />
      )}
      <Form form={form} layout="vertical" disabled={loading}>
        <Row gutter={32}>
          <Col xs={24} md={12}>
            <Form.Item name="driver" label="数据库类型" rules={[{ required: true }]}>
              <Select options={drivers.map((d) => ({ value: d.value, label: d.label }))} onChange={onDriverChange} />
            </Form.Item>
            {driver === 'sqlite' || !driver ? (
              <Form.Item
                name="sqliteFile"
                label="SQLite 文件路径"
                extra="留空使用数据目录下的默认库 data/yunpan.db；相对路径按项目根目录解析"
              >
                <Input placeholder="留空使用默认路径" />
              </Form.Item>
            ) : (
              <>
                <Form.Item name="host" label="主机地址" rules={[{ required: true, message: '请填写数据库地址' }]}>
                  <Input placeholder="127.0.0.1" />
                </Form.Item>
                <Row gutter={16}>
                  <Col span={14}>
                    <Form.Item name="port" label="端口" rules={[{ required: true, message: '请填写端口' }]}>
                      <InputNumber min={1} max={65535} precision={0} style={{ width: '100%' }} />
                    </Form.Item>
                  </Col>
                  <Col span={10}>
                    <Form.Item name="poolSize" label="连接池大小" extra="建议 10">
                      <InputNumber min={1} max={200} precision={0} style={{ width: '100%' }} />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item name="user" label="账号" rules={[{ required: true, message: '请填写数据库账号' }]}>
                  <Input />
                </Form.Item>
              </>
            )}
          </Col>
          {(driver === 'sqlite' || !driver) ? null : (
            <Col xs={24} md={12}>
              <Form.Item name="password" label="密码" extra="留空表示沿用已保存的密码">
                <Input.Password
                  autoComplete="new-password"
                  placeholder={hasPassword ? '已保存，留空表示不修改' : '请输入密码'}
                />
              </Form.Item>
              {driver === 'dm' ? (
                <Form.Item
                  label="模式（Schema）"
                  extra={
                    <>
                      <div>可选：留空使用账号默认模式；点右侧按钮可从达梦读取现有模式</div>
                      {schemaError && <div style={{ color: '#d4380d' }}>读取模式列表失败：{schemaError}</div>}
                    </>
                  }
                >
                  <Space.Compact style={{ width: '100%' }}>
                    <Form.Item name="database" noStyle>
                      <AutoComplete
                        allowClear
                        options={schemas.map((s) => ({ value: s, label: s }))}
                        placeholder="留空使用账号默认模式"
                        filterOption={(input, option) =>
                          String(option?.value || '').toLowerCase().includes(input.toLowerCase())
                        }
                      />
                    </Form.Item>
                    <Button
                      icon={<ReloadOutlined />}
                      loading={schemaLoading}
                      onClick={loadSchemas}
                      title="从达梦读取模式列表"
                    />
                  </Space.Compact>
                </Form.Item>
              ) : (
                <Form.Item name="database" label="数据库名">
                  <Input />
                </Form.Item>
              )}
              <Form.Item name="ssl" label="启用 SSL" valuePropName="checked">
                <Switch />
              </Form.Item>
            </Col>
          )}
        </Row>
        <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={save} disabled={loading}>
          保存数据库配置
        </Button>
      </Form>
    </div>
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
        // 新建用户的默认个人空间容量，未配置时按 5GB
        personal_default_quota_gb: Number(res.data.personal_default_quota_gb ?? 5),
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
              <div className="panel" style={{ maxWidth: 1080 }}>
                <Form form={form} layout="vertical" disabled={loading}>
                  <Row gutter={32}>
                    <Col xs={24} lg={9}>
                      <Space direction="vertical" size={4} style={{ marginBottom: 18 }}>
                        <Typography.Text strong>外链分享策略</Typography.Text>
                        <span className="weak">员工创建外链时可选的最长有效期，以及默认预选值</span>
                      </Space>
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
                    </Col>
                    <Col xs={24} lg={7}>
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
                    </Col>
                    <Col xs={24} lg={8}>
                      <Space direction="vertical" size={4} style={{ marginBottom: 18 }}>
                        <Typography.Text strong>个人空间</Typography.Text>
                        <span className="weak">新建用户时「个人空间」的默认分配容量，新建时仍可单独调整</span>
                      </Space>
                      <Form.Item
                        name="personal_default_quota_gb"
                        label="默认个人空间容量（GB）"
                        rules={[{ required: true }]}
                        extra="默认 5GB，填 0 表示默认不分配；仅影响新建用户，已有用户不受影响"
                      >
                        <InputNumber min={0} max={1024} precision={0} style={{ width: '100%' }} />
                      </Form.Item>
                    </Col>
                  </Row>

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
                <NamedEntityManager
                  endpoint="departments"
                  label="部门"
                  withCompany
                  extra="部门隶属于公司，新增时需先选择所属公司；新建用户时仅可选，并按公司联动筛选"
                />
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
          {
            key: 'database',
            label: '数据库',
            children: <DbConfigPanel />,
          },
        ]}
      />
    </div>
  );
}