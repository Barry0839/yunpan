import React, { createContext, useContext, useEffect, useState } from 'react';
import { Button, Card, Form, Input, Result, Spin, Typography, App as AntApp } from 'antd';
import { LockOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { Navigate } from 'react-router-dom';
import { api, errMsg, Session } from './api';

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<{ session: Session; loginAlert?: string | null }>;
  refresh: () => Promise<void>;
  logout: () => void;
  setSession: (s: Session | null) => void;
}

const AuthContext = createContext<AuthContextValue>(null as any);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 刷新页面后用本地令牌换取最新会话；失败说明令牌已失效，直接清除
    const token = localStorage.getItem('yunpan_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => setSession(res.data))
      .catch(() => localStorage.removeItem('yunpan_token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (username: string, password: string) => {
    const res = await api.post('/auth/login', { username, password });
    localStorage.setItem('yunpan_token', res.data.token);
    const next: Session = { user: res.data.user, usage: res.data.usage, group: res.data.group };
    setSession(next);
    return { session: next, loginAlert: res.data?.loginAlert || null };
  };

  const refresh = async () => {
    const res = await api.get('/auth/me');
    setSession(res.data);
  };

  const logout = () => {
    // 先请求服务端吊销令牌（递增 token_version），即使请求失败也要清理本地状态
    api.post('/auth/logout').catch(() => undefined);
    localStorage.removeItem('yunpan_token');
    setSession(null);
  };

  return (
    <AuthContext.Provider value={{ session, loading, login, refresh, logout, setSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export function ForcePasswordPage() {
  const { refresh, logout, session } = useAuth();
  const { message } = AntApp.useApp();
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (values: any) => {
    if (values.newPassword !== values.confirm) {
      message.error('两次输入的新密码不一致');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/auth/change-password', {
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      });
      // 改密后服务端会吊销旧令牌，必须保存新令牌再刷新会话
      if (res.data?.token) localStorage.setItem('yunpan_token', res.data.token);
      message.success('密码已修改');
      await refresh();
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="public-wrap">
      <Card className="public-card" bordered={false}>
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div className="stat-icon" style={{ margin: '0 auto 12px', background: '#eff6ff', color: '#2563eb' }}>
            <SafetyCertificateOutlined />
          </div>
          <Typography.Title level={4} style={{ marginBottom: 4 }}>
            首次登录需要修改密码
          </Typography.Title>
          <Typography.Text type="secondary">
            {session?.user.displayName}，为保障账号安全，请设置新密码后继续使用
          </Typography.Text>
        </div>
        <Form layout="vertical" onFinish={onSubmit} requiredMark={false}>
          <Form.Item name="oldPassword" label="当前密码" rules={[{ required: true, message: '请输入当前密码' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="当前密码" />
          </Form.Item>
          <Form.Item
            name="newPassword"
            label="新密码"
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 8, message: '至少 8 位' },
              { pattern: /^(?=.*[A-Za-z])(?=.*\d).+$/, message: '需同时包含字母和数字' },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="至少 8 位，含字母和数字" />
          </Form.Item>
          <Form.Item name="confirm" label="确认新密码" rules={[{ required: true, message: '请再次输入新密码' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="再次输入新密码" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={submitting}>
            保存并进入云盘
          </Button>
          <Button type="link" block style={{ marginTop: 10 }} onClick={logout}>
            退出登录
          </Button>
        </Form>
      </Card>
    </div>
  );
}

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'grid', placeItems: 'center' }}>
        <Spin size="large" tip="加载中..." />
      </div>
    );
  }
  if (!session) return <Navigate to="/login" replace />;
  // 初始密码未修改时，任何业务页面都先强制跳转到改密页（与后端拦截一致）
  if (session.user.mustChangePassword) return <ForcePasswordPage />;
  return <>{children}</>;
}

export function RequireRole({ roles, children }: { roles: string[]; children: React.ReactNode }) {
  // 前端隐藏无权页面只是体验优化，真正的权限校验仍在后端接口
  const { session } = useAuth();
  if (!session || !roles.includes(session.user.role)) {
    return (
      <Result
        status="403"
        title="403"
        subTitle="当前账号无权访问该页面"
        extra={
          <Button type="primary" href="/">
            返回我的文件
          </Button>
        }
      />
    );
  }
  return <>{children}</>;
}
