import React, { useEffect, useState } from 'react';
import {
  Avatar,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Progress,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  App as AntApp,
} from 'antd';
import { KeyOutlined, LockOutlined, PlusOutlined, ReloadOutlined, UnlockOutlined } from '@ant-design/icons';
import { api, errMsg, formatBytes, formatTime, ROLE_COLOR, ROLE_LABEL } from '../../api';
import { useAuth } from '../../auth';

const { Search } = Input;

export default function Users() {
  const { session } = useAuth();
  const { message, modal } = AntApp.useApp();
  const isR1 = session!.user.role === 'R1';
  // R2 可在本部门内分配普通员工/外部协作者，管理员角色仅 R1 可分配
  const assignableRoles = isR1 ? Object.keys(ROLE_LABEL) : ['R3', 'R4'];
  const roleOptions = assignableRoles.map((value) => ({ value, label: ROLE_LABEL[value] || value }));
  // R2 部门管理员只展示本部门账号；用户组、部门等字段仅 R1 可编辑
  const [rows, setRows] = useState<any[]>([]);
  const [departments, setDepartments] = useState<{ name: string; companyId: number | null }[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  // R1 可选择公司列表（下拉仅支持选择，不允许手工录入）
  const [companies, setCompanies] = useState<any[]>([]);
  // 新建用户时预览的下一个工号（保存时由后端原子生成，避免并发重复）
  const [nextEmployeeNo, setNextEmployeeNo] = useState('');
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<{ keyword?: string; department?: string; role?: string; status?: string }>({});
  const [createOpen, setCreateOpen] = useState(false);
  // 新建用户时个人空间的默认容量（由系统设置下发）
  const [defaultPersonalGb, setDefaultPersonalGb] = useState(5);
  const [editing, setEditing] = useState<any | null>(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  // 监听角色选择：系统管理员（R1）没有「我的文件」入口，不提供个人空间分配
  const createRole = Form.useWatch('role', form);
  const editRole = Form.useWatch('role', editForm);
  // 公司与部门联动：部门选项按所选公司过滤，切换公司时清空已选部门
  const createCompanyId = Form.useWatch('companyId', form);
  const editCompanyId = Form.useWatch('companyId', editForm);
  const deptNames = [...new Set(departments.map((d) => d.name))];
  const deptOptions = (companyId?: number) =>
    departments
      .filter((d) => (companyId ? d.companyId === companyId : true))
      .map((d) => ({ value: d.name, label: d.name }));

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users', { params: filters });
      setRows(res.data.items);
      setDepartments(res.data.departments);
      setCompanies(res.data.companies);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  const loadGroups = async () => {
    try {
      const res = await api.get('/admin/groups');
      setGroups(res.data.items);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    load();
  }, [filters]);

  useEffect(() => {
    loadGroups();
  }, []);

  // 个人空间默认容量由「系统设置 → 全局参数」配置；仅 R1 可读取，读取失败沿用 5GB
  const fetchDefaultPersonalGb = async () => {
    if (!isR1) return 5;
    try {
      const res = await api.get('/admin/settings');
      const v = Number(res.data.personal_default_quota_gb ?? 5);
      if (Number.isFinite(v) && v >= 0) return v;
    } catch {
      /* 读取失败不影响新建用户 */
    }
    return 5;
  };

  // 打开新建弹窗前拉取下一个工号预览，并重置表单（工号只读展示，最终以后端为准）
  const openCreate = async () => {
    form.resetFields();
    const defaultPersonalGb = await fetchDefaultPersonalGb();
    setDefaultPersonalGb(defaultPersonalGb);
    form.setFieldsValue({
      role: 'R3',
      department: isR1 ? undefined : session!.user.department,
      // R2 只能在本公司下建号，锁定为本人所属公司
      companyId: isR1 ? undefined : session!.user.companyId,
      groupId: isR1 ? undefined : session!.user.groupId,
      personalQuotaGb: defaultPersonalGb,
    });
    setCreateOpen(true);
    try {
      const res = await api.get('/admin/users/next-employee-no');
      setNextEmployeeNo(res.data.employeeNo);
    } catch {
      /* 预览失败时仍可创建，实际工号由后端生成 */
    }
  };

  const create = async () => {
    const values = await form.validateFields();
    try {
      // 工号由后端原子生成（5 位全局递增），前端仅做预览展示
      const res = await api.post('/admin/users', values);
      message.success(`${res.data.displayName} 已创建，登录账号（工号） ${res.data.employeeNo}，初始密码 User@123`);
      setCreateOpen(false);
      form.resetFields();
      load();
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  const saveEdit = async () => {
    const values = await editForm.validateFields();
    try {
      // 个人空间追加容量单独走追加接口（累加而非覆盖），其余字段走通用更新
      const { addPersonalQuotaGb, ...payload } = values;
      await api.patch(`/admin/users/${editing.id}`, payload);
      const addGb = Number(addPersonalQuotaGb || 0);
      if (addGb > 0) {
        await api.post(`/admin/users/${editing.id}/personal-quota`, { addGb });
      }
      message.success(addGb > 0 ? `已保存，个人空间已追加 ${addGb}GB` : '已保存');
      setEditing(null);
      load();
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  // 与后端 canTouch 一致：R1 可管理全部用户；R2 仅可管理本部门的普通员工/外部协作者
  const canManageUser = (row: any) =>
    isR1 || (['R3', 'R4'].includes(row.role) && row.department === session!.user.department);

  const toggleFreeze = (row: any) => {
    const next = row.status === 'frozen' ? 'active' : 'frozen';
    const title = next === 'frozen' ? `冻结账号「${row.displayName}」？` : `解冻账号「${row.displayName}」？`;
    modal.confirm({
      title,
      content:
        next === 'frozen'
          ? '冻结后该账号无法登录与下载，但文件仍保留，可随时解冻。'
          : '解冻后账号可正常登录使用。',
      okText: next === 'frozen' ? '冻结' : '解冻',
      okButtonProps: { danger: next === 'frozen' },
      cancelText: '取消',
      onOk: async () => {
        try {
          await api.patch(`/admin/users/${row.id}`, { status: next });
          message.success(next === 'frozen' ? '已冻结' : '已解冻');
          load();
        } catch (err) {
          message.error(errMsg(err));
        }
      },
    });
  };

  const resetPassword = (row: any) => {
    modal.confirm({
      title: `重置「${row.displayName}」的密码？`,
      content: '重置后临时密码为 User@123，用户下次登录需修改密码。',
      okText: '重置',
      cancelText: '取消',
      onOk: async () => {
        try {
          const res = await api.post(`/admin/users/${row.id}/reset-password`);
          modal.success({
            title: '密码已重置',
            content: `临时密码：${res.data.tempPassword}（请通过安全渠道告知用户）`,
          });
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
          <h2 className="page-title">用户与权限</h2>
          <p className="page-sub">
            {isR1
              ? '管理全部账号、角色、部门与用户组'
              : '仅可管理本部门员工账号，可为员工设置普通员工/外部协作者角色，用户组与部门由系统管理员配置'}
          </p>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={load}>
            刷新
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            新建用户
          </Button>
        </Space>
      </div>

      <div className="panel">
        <div className="toolbar">
          <Search
            allowClear
            placeholder="搜索工号 / 姓名"
            style={{ width: 240 }}
            onSearch={(value) => setFilters((prev) => ({ ...prev, keyword: value || undefined }))}
          />
          <Select
            allowClear
            placeholder="部门"
            style={{ width: 160 }}
            options={deptNames.map((d) => ({ value: d, label: d }))}
            onChange={(value) => setFilters((prev) => ({ ...prev, department: value }))}
          />
          {isR1 && (
            <Select
              allowClear
              placeholder="角色"
              style={{ width: 150 }}
              options={Object.entries(ROLE_LABEL).map(([value, label]) => ({ value, label }))}
              onChange={(value) => setFilters((prev) => ({ ...prev, role: value }))}
            />
          )}
          <Select
            allowClear
            placeholder="状态"
            style={{ width: 130 }}
            options={[
              { value: 'active', label: '正常' },
              { value: 'frozen', label: '已冻结' },
            ]}
            onChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
          />
          <span className="spacer" />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            共 {rows.length} 个账号
          </Typography.Text>
        </div>

        <Table
          rowKey="id"
          loading={loading}
          dataSource={rows}
          pagination={{ pageSize: 10, showSizeChanger: false }}
          columns={[
            {
              title: '用户名',
              width: 220,
              render: (_: any, row: any) => (
                <Space>
                  <Avatar style={{ background: row.status === 'frozen' ? '#cbd5e1' : '#2563eb' }}>
                    {row.displayName.slice(0, 1)}
                  </Avatar>
                  <div>
                    {/* 对外展示账号使用工号，不再展示中文拼音用户名 */}
                    <div style={{ fontWeight: 500, fontFamily: 'ui-monospace, monospace' }}>
                      {row.employeeNo || '-'}
                    </div>
                    <span className="weak">{row.displayName}</span>
                  </div>
                </Space>
              ),
            },
            {
              title: '角色',
              dataIndex: 'role',
              width: 120,
              render: (role: string) => <Tag color={ROLE_COLOR[role]}>{ROLE_LABEL[role] || role}</Tag>,
            },
            { title: '部门', dataIndex: 'department', width: 120, render: (v: string) => v || '-' },
            { title: '公司', dataIndex: 'companyName', width: 130, render: (v: string) => v || '-' },
            { title: '用户组', dataIndex: 'groupName', width: 130 },
            {
              title: '个人空间',
              width: 140,
              render: (_: any, row: any) =>
                // 系统管理员不使用个人空间
                row.role === 'R1' ? (
                  <span className="weak">不适用</span>
                ) : row.personalQuotaBytes > 0 ? (
                  <Tooltip title={`仅本人可见，管理员不可查看；已用 ${formatBytes(row.personalUsedBytes || 0)}。追加容量请在「编辑」中操作`}>
                    <Tag color="purple" icon={<LockOutlined />}>
                      {formatBytes(row.personalQuotaBytes)}
                    </Tag>
                  </Tooltip>
                ) : (
                  <span className="weak">未分配</span>
                ),
            },
            {
              title: '容量使用',
              width: 190,
              render: (_: any, row: any) => {
                // 80% 进入告警色，95% 标红（与后端限制上传的阈值一致）
                const percent = row.quotaBytes ? Math.min(100, Math.round((row.usedBytes / row.quotaBytes) * 100)) : 0;
                return (
                  <Tooltip title={`${formatBytes(row.usedBytes)} / ${formatBytes(row.quotaBytes)}`}>
                    <div>
                      <Progress
                        percent={percent}
                        size="small"
                        showInfo={false}
                        status={percent >= 95 ? 'exception' : percent >= 80 ? 'active' : 'normal'}
                        style={{ margin: 0 }}
                      />
                      <span className="weak">
                        {formatBytes(row.usedBytes)} / {formatBytes(row.quotaBytes)}
                      </span>
                    </div>
                  </Tooltip>
                );
              },
            },
            {
              title: '状态',
              dataIndex: 'status',
              width: 90,
              render: (v: string) => (
                <Tag color={v === 'active' ? 'green' : 'red'}>{v === 'active' ? '正常' : '已冻结'}</Tag>
              ),
            },
            {
              title: '最近登录',
              dataIndex: 'lastLoginAt',
              width: 160,
              render: (v: string) => <span className="weak">{formatTime(v)}</span>,
            },
            {
              title: '',
              width: 230,
              align: 'right',
              render: (_: any, row: any) => (
                <Space size={0}>
                  <Button
                    type="link"
                    size="small"
                    onClick={() => {
                      setEditing(row);
                      editForm.setFieldsValue({
                        displayName: row.displayName,
                        role: row.role,
                        groupId: row.groupId,
                        department: row.department,
                        companyId: row.companyId,
                        addPersonalQuotaGb: 0,
                      });
                    }}
                  >
                    编辑
                  </Button>
                  <Button
                    type="link"
                    size="small"
                    danger={row.status !== 'frozen'}
                    icon={row.status === 'frozen' ? <UnlockOutlined /> : <LockOutlined />}
                    onClick={() => toggleFreeze(row)}
                    // 禁止冻结自己，避免管理员把自己锁在系统外（后端同样有校验）
                    disabled={row.id === session!.user.id}
                  >
                    {row.status === 'frozen' ? '解冻' : '冻结'}
                  </Button>
                  <Button type="link" size="small" icon={<KeyOutlined />} onClick={() => resetPassword(row)}>
                    重置
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </div>

      <Modal
        title="新建用户"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={create}
        okText="创建"
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }} initialValues={{ role: 'R3' }}>
          <Form.Item name="displayName" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
            <Input placeholder="如 张三" />
          </Form.Item>
          <Form.Item label="登录账号（工号）" extra="工号即登录账号：5 位数字，创建后自动递增且不可修改">
            <Input value={nextEmployeeNo} disabled style={{ fontFamily: 'ui-monospace, monospace' }} />
          </Form.Item>
          <Form.Item
            name="companyId"
            label="公司"
            rules={[{ required: true, message: '请选择公司' }]}
          >
            <Select
              placeholder="选择公司"
              options={companies.map((c) => ({ value: c.id, label: c.name }))}
              disabled={!isR1}
              onChange={() => form.setFieldValue('department', undefined)}
            />
          </Form.Item>
          <Form.Item name="department" label="部门" rules={isR1 ? [{ required: true, message: '请选择部门' }] : []}>
            <Select
              placeholder={createCompanyId ? '选择部门' : '请先选择公司'}
              options={deptOptions(createCompanyId)}
              disabled={!isR1}
              allowClear={isR1}
            />
          </Form.Item>
          <Form.Item
            name="role"
            label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
            extra={isR1 ? undefined : '部门管理员仅可分配普通员工或外部协作者'}
          >
            <Select options={roleOptions} />
          </Form.Item>
          <Form.Item name="groupId" label="用户组" rules={[{ required: true, message: '请选择用户组' }]}>
            <Select options={groups.map((g) => ({ value: g.id, label: g.name }))} placeholder="选择用户组" />
          </Form.Item>
          {createRole !== 'R1' && (
            <Form.Item
              name="personalQuotaGb"
              label="个人空间"
              initialValue={defaultPersonalGb}
              extra={`默认分配 ${defaultPersonalGb}GB（可在「系统设置 → 全局参数」调整）；仅本人可见，其他员工与管理员均无法查看；文件可临时分享（最长 7 天）。填 0 表示不分配；系统管理员无需个人空间`}
            >
              <InputNumber min={0} max={1024} precision={0} addonAfter="GB" style={{ width: '100%' }} />
            </Form.Item>
          )}
          <div className="weak">初始密码为 User@123，用户首次登录需修改密码。</div>
        </Form>
      </Modal>

      <Modal
        title={`编辑用户 · ${editing?.displayName || ''}`}
        open={!!editing}
        onCancel={() => setEditing(null)}
        onOk={saveEdit}
        okText="保存"
        destroyOnClose
      >
        <Form form={editForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="displayName"
            label="姓名"
            extra={`工号：${editing?.employeeNo || '-'}（不可修改）`}
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input />
          </Form.Item>
          {isR1 && (
            <>
              <Form.Item name="companyId" label="公司">
                <Select
                  options={companies.map((c) => ({ value: c.id, label: c.name }))}
                  placeholder="选择公司"
                  onChange={() => editForm.setFieldValue('department', undefined)}
                />
              </Form.Item>
              <Form.Item name="role" label="角色">
                <Select options={Object.entries(ROLE_LABEL).map(([value, label]) => ({ value, label }))} />
              </Form.Item>
              <Form.Item name="department" label="部门">
                <Select
                  placeholder={editCompanyId ? '选择部门' : '请先选择公司'}
                  options={deptOptions(editCompanyId)}
                  allowClear
                />
              </Form.Item>
              <Form.Item name="groupId" label="用户组">
                <Select options={groups.map((g) => ({ value: g.id, label: g.name }))} />
              </Form.Item>
            </>
          )}
          {!isR1 && editing && (
            <Form.Item
              name="role"
              label="角色"
              extra={
                canManageUser(editing)
                  ? '部门管理员仅可分配普通员工或外部协作者'
                  : '管理员账号的角色仅系统管理员可修改'
              }
            >
              <Select options={roleOptions} disabled={!canManageUser(editing)} />
            </Form.Item>
          )}
          {editing && editRole !== 'R1' && (
            <Form.Item
              name="addPersonalQuotaGb"
              label="个人空间追加容量"
              extra={`当前个人空间：${
                editing.personalQuotaBytes > 0 ? formatBytes(editing.personalQuotaBytes) : '未分配'
              }。填写追加容量（GB），保存后立即生效、可多次追加，总配额不超过 1024GB；未分配的用户会自动创建个人空间。填 0 表示不追加${
                canManageUser(editing) ? '' : '；当前身份无权修改该账号'
              }`}
            >
              <InputNumber
                min={0}
                max={1024}
                precision={0}
                addonAfter="GB"
                style={{ width: '100%' }}
                disabled={!canManageUser(editing)}
              />
            </Form.Item>
          )}
          {!isR1 && (
            <div className="weak">
              部门管理员仅可维护本部门员工的基本信息、角色（普通员工/外部协作者）与账号状态。
            </div>
          )}
        </Form>
      </Modal>
    </div>
  );
}