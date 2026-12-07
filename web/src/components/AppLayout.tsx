import React, { useMemo, useState } from 'react';
import { Layout, Menu, Dropdown, Avatar, Progress, Tag, Tooltip, App as AntApp } from 'antd';
import {
  CloudServerOutlined,
  DeleteOutlined,
  FolderOpenOutlined,
  LinkOutlined,
  LogoutOutlined,
  SettingOutlined,
  TeamOutlined,
  DashboardOutlined,
  AuditOutlined,
  DatabaseOutlined,
  LockOutlined,
  DownOutlined,
  ApartmentOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { formatBytes, ROLE_COLOR, ROLE_LABEL } from '../api';
import { useAuth } from '../auth';
import ChangePasswordModal from './ChangePasswordModal';

const { Sider, Header, Content } = Layout;

export default function AppLayout() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { modal } = AntApp.useApp();
  const [pwdOpen, setPwdOpen] = useState(false);

  const role = session!.user.role;
  // 部门管理员（R2）只开放概览、用户与日志；用户组/策略/设置仅系统管理员（R1）可见
  const isAdmin = role === 'R1' || role === 'R2';

  const menuItems = useMemo<any[]>(() => {
    const base: any[] = [
      { key: '/', icon: <FolderOpenOutlined />, label: '我的文件' },
      { key: '/shares', icon: <LinkOutlined />, label: '我的分享' },
      { key: '/recycle', icon: <DeleteOutlined />, label: '回收站' },
    ];
    if (isAdmin) {
      const adminChildren: any[] = [
        { key: '/admin', icon: <DashboardOutlined />, label: '管理概览' },
        { key: '/admin/users', icon: <TeamOutlined />, label: '用户与权限' },
        // 部门文件：R2 看本部门员工、R1 看全部用户，只读查看与下载
        { key: '/admin/dept-files', icon: <ApartmentOutlined />, label: '部门文件' },
      ];
      if (role === 'R1') {
        adminChildren.push({ key: '/admin/policies', icon: <DatabaseOutlined />, label: '存储策略' });
      }
      adminChildren.push({ key: '/admin/audit', icon: <AuditOutlined />, label: '操作日志' });
      if (role === 'R1') {
        adminChildren.push({ key: '/admin/settings', icon: <SettingOutlined />, label: '系统设置' });
      }
      base.push({ type: 'group', label: '管理', children: adminChildren });
    }
    return base;
  }, [role, isAdmin]);

  const selectedKey = location.pathname === '/' ? '/' : location.pathname;
  const usage = session!.usage;
  // 百分比保留 1 位小数并夹在 100 以内，防止超配额时进度条溢出
  const percent = Math.min(100, Math.round((usage.ratio || 0) * 1000) / 10);

  const logoutConfirm = () => {
    modal.confirm({
      title: '退出登录',
      content: '确认退出当前账号吗？',
      okText: '退出',
      cancelText: '取消',
      onOk: () => {
        logout();
        navigate('/login', { replace: true });
      },
    });
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={236} className="app-sider" theme="dark">
        <div className="app-logo">
          <span className="mark">
            <CloudServerOutlined />
          </span>
          <span>企业云盘</span>
        </div>
        <Menu
          className="app-menu"
          theme="dark"
          mode="inline"
          items={menuItems}
          selectedKeys={[selectedKey]}
          onClick={({ key }) => navigate(key)}
        />
        <div className="sider-footer">
          CloudVault 1.0 · 500 人试点
          <br />
          本地存储 · SQLite 元数据
        </div>
      </Sider>

      <Layout>
        <Header className="app-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Tooltip title="当前登录身份">
              <Tag color={ROLE_COLOR[role]} style={{ marginRight: 0 }}>
                {ROLE_LABEL[role]}
              </Tag>
            </Tooltip>
            <span className="weak">
              {session!.user.department || '未分配部门'} · {session!.user.groupName}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            {/* 存储空间：标题行放“存储空间 + 百分比”，数值单独一行，避免长数值被挤压截断 */}
            <div style={{ width: 220, flexShrink: 0 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 2,
                  fontSize: 12,
                  color: '#64748b',
                }}
              >
                <span>存储空间</span>
                <span style={{ fontWeight: 500, color: '#334155', whiteSpace: 'nowrap' }}>{percent}%</span>
              </div>
              <Progress
                percent={percent}
                size="small"
                showInfo={false}
                status={percent >= 95 ? 'exception' : percent >= 80 ? 'active' : 'normal'}
                style={{ margin: 0 }}
              />
              <Tooltip title={`已用 ${formatBytes(usage.used)} / 总额 ${formatBytes(usage.quota)}`}>
                <div
                  style={{
                    fontSize: 11,
                    color: '#94a3b8',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    marginTop: 2,
                  }}
                >
                  {formatBytes(usage.used)} / {formatBytes(usage.quota)}
                </div>
              </Tooltip>
            </div>

            <Dropdown
              menu={{
                items: [
                  {
                    key: 'info',
                    label: (
                      <div style={{ padding: '4px 2px' }}>
                        <div style={{ fontWeight: 600 }}>{session!.user.displayName}</div>
                        <div style={{ fontSize: 12, color: '#94a3b8' }}>
                          {/* 展示工号而非中文拼音用户名 */}
                          工号 {session!.user.employeeNo || '-'} · {ROLE_LABEL[role]}
                        </div>
                      </div>
                    ),
                    disabled: true,
                  },
                  { type: 'divider' },
                  { key: 'pwd', icon: <LockOutlined />, label: '修改密码' },
                  { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
                ],
                onClick: ({ key }) => {
                  if (key === 'pwd') setPwdOpen(true);
                  if (key === 'logout') logoutConfirm();
                },
              }}
              trigger={['click']}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <Avatar style={{ background: 'linear-gradient(135deg,#2563eb,#38bdf8)' }}>
                  {session!.user.displayName.slice(0, 1)}
                </Avatar>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{session!.user.displayName}</span>
                <DownOutlined style={{ fontSize: 10, color: '#94a3b8' }} />
              </div>
            </Dropdown>
          </div>
        </Header>

        <Content className="app-content">
          <Outlet />
        </Content>
      </Layout>

      <ChangePasswordModal open={pwdOpen} onClose={() => setPwdOpen(false)} />
    </Layout>
  );
}
