import React, { useState } from 'react';
import { Form, Input, Modal, App as AntApp } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { api, errMsg } from '../api';
import { useAuth } from '../auth';

export default function ChangePasswordModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const { message } = AntApp.useApp();
  const { refresh } = useAuth();

  const submit = async () => {
    const values = await form.validateFields();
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
      if (res.data?.token) localStorage.setItem('yunpan_token', res.data.token);
      message.success('密码已更新');
      form.resetFields();
      await refresh();
      onClose();
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="修改密码"
      open={open}
      onCancel={onClose}
      onOk={submit}
      confirmLoading={submitting}
      okText="保存"
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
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
      </Form>
    </Modal>
  );
}
