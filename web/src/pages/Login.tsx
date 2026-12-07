import React, { useEffect, useState } from 'react';
import { Button, Form, Input, Typography, App as AntApp } from 'antd';
import { CloudServerOutlined, LockOutlined, SafetyCertificateOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { errMsg } from '../api';

export default function Login() {
  const { login, session } = useAuth();
  const navigate = useNavigate();
  const { message } = AntApp.useApp();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session && !session.user.mustChangePassword) {
      navigate('/', { replace: true });
    }
  }, [session, navigate]);

  const onSubmit = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      await login(values.username.trim(), values.password);
      message.success('登录成功');
      navigate('/', { replace: true });
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-brand">
        <div className="login-logo">
          <span className="mark">
            <CloudServerOutlined />
          </span>
          CloudVault · 企业云盘
        </div>
        <div className="login-headline">
          <h1>一个账号，安全存放团队的全部文件</h1>
          <p>
            覆盖存、取、共享、找回、审计五个闭环。文件统一落盘、容量配额可控、外链策略可管，
            管理操作全程留痕。
          </p>
        </div>
        <div className="login-points">
          <div className="point">
            <SafetyCertificateOutlined style={{ fontSize: 18, marginTop: 2 }} />
            角色隔离：员工看不到管理入口，部门管理员仅管本部门
          </div>
          <div className="point">
            <LockOutlined style={{ fontSize: 18, marginTop: 2 }} />
            外链默认 7 天有效，支持提取码与下载次数限制
          </div>
          <div className="point">
            <CloudServerOutlined style={{ fontSize: 18, marginTop: 2 }} />
            多存储策略：新增磁盘零停机扩容，切换默认只影响新文件
          </div>
        </div>
        <div style={{ zIndex: 1, fontSize: 12, color: 'rgba(255,255,255,0.55)' }}>
          © 2026 Enterprise Cloud Drive · 500 人试点版本
        </div>
      </div>

      <div className="login-panel">
        <div className="login-card">
          <Typography.Title level={2} style={{ marginBottom: 6 }}>
            登录企业云盘
          </Typography.Title>
          <Typography.Text type="secondary">
            使用公司分配的账号登录，首次登录需修改初始密码
          </Typography.Text>
          <div style={{ marginTop: 26 }}>
            <Form layout="vertical" onFinish={onSubmit} requiredMark={false} size="large">
              <Form.Item name="username" rules={[{ required: true, message: '请输入用户名或工号' }]}>
                <Input
                  prefix={<UserOutlined style={{ color: '#94a3b8' }} />}
                  placeholder="用户名 / 工号"
                  autoComplete="username"
                />
              </Form.Item>
              <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
                <Input.Password
                  prefix={<LockOutlined style={{ color: '#94a3b8' }} />}
                  placeholder="密码"
                  autoComplete="current-password"
                />
              </Form.Item>
              <Button type="primary" htmlType="submit" block size="large" loading={loading} style={{ marginTop: 4 }}>
                登录
              </Button>
              <Typography.Paragraph type="secondary" style={{ fontSize: 12, marginTop: 14, marginBottom: 0 }}>
                忘记密码？请联系管理员在【用户与权限】中重置；若系统管理员本人忘记密码，可在服务器执行{' '}
                <Typography.Text code style={{ fontSize: 12 }}>
                  node scripts/reset-password.js 工号
                </Typography.Text>{' '}
                进行重置。
              </Typography.Paragraph>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
