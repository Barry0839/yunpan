import React, { useEffect, useMemo, useState } from 'react';
import { Layout, Menu, Dropdown, Avatar, Progress, Badge, Tag, Tooltip, App as AntApp } from 'antd';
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
  SafetyCertificateOutlined,
  InboxOutlined,
  MessageOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { api, formatBytes, ROLE_COLOR, ROLE_LABEL } from '../api';
import { useAuth } from '../auth';
import ChangePasswordModal from './ChangePasswordModal';

const { Sider, Header, Content } = Layout;

export default function AppLayout() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { modal, notification } = AntApp.useApp();
  const [pwdOpen, setPwdOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [feedbackCount, setFeedbackCount] = useState(0);

  const role = session!.user.role;
  // 普通用户的「已读」时间戳按账号隔离，用于计算意见反馈的新回复红点
  const feedbackSeenKey = `feedback_seen_${session!.user.id}`;
  // 部门管理员（R2）只开放概览、用户与日志；用户组/策略/设置仅系统管理员（R1）可见
  const isAdmin = role === 'R1' || role === 'R2';

  const menuItems = useMemo<any[]>(() => {
    const base: any[] = [];
    // 系统管理员无文件内容访问；R2/R3 拥有个人文件能力；R4 仅可查看他人分享
    if (role === 'R2' || role === 'R3' || role === 'R4') {
      if (role !== 'R4') {
        base.push({ key: '/', icon: <FolderOpenOutlined />, label: '我的文件' });
      }
      base.push({ key: '/received', icon: <InboxOutlined />, label: '分享给我的' });
      if (role !== 'R4') {
        base.push(
          { key: '/shares', icon: <LinkOutlined />, label: '我的分享' },
          { key: '/recycle', icon: <DeleteOutlined />, label: '回收站' }
        );
      }
    }
    if (role !== 'R1') {
      base.push({
        key: '/feedback',
        icon: <MessageOutlined />,
        label: (
          <Tooltip title="提交使用中遇到的问题或改进建议，内容与附件仅您本人和系统管理员可见" placement="right">
            {/* 撑满菜单项标签区，悬浮整行都能触发提示；右侧问号作为可见的提示入口 */}
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%' }}>
              意见反馈
              <QuestionCircleOutlined aria-label="提示" style={{ fontSize: 12, opacity: 0.65 }} />
              {feedbackCount > 0 && (
                <Badge count={feedbackCount} size="small" style={{ marginLeft: 'auto' }} />
              )}
            </span>
          </Tooltip>
        ),
      });
    }
    if (isAdmin) {
      const adminChildren: any[] = [
        { key: '/admin', icon: <DashboardOutlined />, label: '管理概览' },
        { key: '/admin/users', icon: <TeamOutlined />, label: '用户与权限' },
      ];
      // 部门文件：仅部门管理员（R2）可查看本部门员工文件，只读查看与下载
      if (role === 'R2') {
        adminChildren.push({ key: '/admin/dept-files', icon: <ApartmentOutlined />, label: '部门文件' });
        adminChildren.push({
          key: '/admin/share-approvals',
          icon: <SafetyCertificateOutlined />,
          label: (
            <span>
              分享审批
              {pendingCount > 0 && <Badge count={pendingCount} size="small" style={{ marginLeft: 8 }} />}
            </span>
          ),
        });
      }
      if (role === 'R1') {
        adminChildren.push({
          key: '/admin/feedback',
          icon: <MessageOutlined />,
          label: (
            <Tooltip title="汇总全体用户提交的反馈，查看内容与附件并回复提交人" placement="right">
              {/* 撑满菜单项标签区，悬浮整行都能触发提示；右侧问号作为可见的提示入口 */}
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%' }}>
                意见反馈
                <QuestionCircleOutlined aria-label="提示" style={{ fontSize: 12, opacity: 0.65 }} />
                {feedbackCount > 0 && (
                  <Badge count={feedbackCount} size="small" style={{ marginLeft: 'auto' }} />
                )}
              </span>
            </Tooltip>
          ),
        });
        adminChildren.push({ key: '/admin/policies', icon: <DatabaseOutlined />, label: '存储策略' });
      }
      adminChildren.push({ key: '/admin/audit', icon: <AuditOutlined />, label: '操作日志' });
      if (role === 'R1') {
        adminChildren.push({ key: '/admin/settings', icon: <SettingOutlined />, label: '系统设置' });
      }
      base.push({ type: 'group', label: '管理', children: adminChildren });
    }
    return base;
  }, [role, isAdmin, pendingCount, feedbackCount]);

  // 部门管理员的分享审批提醒：定时轮询待审批数量，Badge 实时提示，每会话弹一次全局通知
  useEffect(() => {
    if (role !== 'R2') return;
    let cancelled = false;
    const poll = async () => {
      try {
        const res = await api.get('/approvals', { params: { status: 'pending' } });
        if (cancelled) return;
        const count = Number(res.data.pendingCount) || 0;
        setPendingCount(count);
        const notifiedKey = 'share_approval_notified';
        if (count > 0 && !sessionStorage.getItem(notifiedKey)) {
          sessionStorage.setItem(notifiedKey, '1');
          notification.info({
            key: 'share-approval-tip',
            message: '有新的分享审批请求',
            description: `您有 ${count} 条跨部门分享待审批，请及时处理。`,
            onClick: () => navigate('/admin/share-approvals'),
          });
        }
      } catch {
        /* 审批接口不可用时静默，不打扰用户 */
      }
    };
    poll();
    const timer = setInterval(poll, 60000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [role, notification, navigate]);

  // 意见反馈红点：管理员显示「待处理」数量，普通用户显示「未读回复」数量，与分享审批的 Badge 保持一致
  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      try {
        if (role === 'R1') {
          const res = await api.get('/feedback', { params: { status: 'pending', page: 1, pageSize: 1 } });
          if (!cancelled) setFeedbackCount(Number(res.data.pendingCount) || 0);
          return;
        }
        const res = await api.get('/feedback/mine');
        if (cancelled) return;
        const seen = Date.parse(localStorage.getItem(feedbackSeenKey) || '') || 0;
        const items: { status: string; repliedAt: string | null }[] = res.data.items || [];
        setFeedbackCount(
          items.filter((row) => row.status === 'replied' && row.repliedAt && Date.parse(row.repliedAt) > seen).length
        );
      } catch {
        /* 反馈接口不可用时静默，不打扰用户 */
      }
    };
    poll();
    const timer = setInterval(poll, 60000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [role, feedbackSeenKey, location.pathname]);

  // 进入意见反馈页即视为已读，清空普通用户的新回复红点
  useEffect(() => {
    if (role === 'R1' || location.pathname !== '/feedback') return;
    localStorage.setItem(feedbackSeenKey, new Date().toISOString());
    setFeedbackCount(0);
  }, [location.pathname, role, feedbackSeenKey]);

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
          YunPan 1.0 · 500 人试点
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
              {session!.user.companyName || '未分配公司'} · {session!.user.department || '未分配部门'} ·{' '}
              {session!.user.groupName}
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
