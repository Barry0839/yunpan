import React, { useEffect, useState } from 'react';
import { Alert, Button, Form, Input, InputNumber, Modal, Select, Space, Switch, Typography, App as AntApp } from 'antd';
import { CheckOutlined, CopyOutlined, LinkOutlined } from '@ant-design/icons';
import { api, errMsg, FileNode } from '../api';
import { useAuth } from '../auth';

interface CreatedShare {
  url: string;
  expireAt: string;
  hasPassword: boolean;
  maxDownloads: number | null;
}

export default function ShareDialog({
  node,
  onClose,
  onCreated,
}: {
  node: FileNode | null;
  onClose: () => void;
  onCreated?: () => void;
}) {
  const { message } = AntApp.useApp();
  const { session } = useAuth();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<CreatedShare | null>(null);
  const [withPassword, setWithPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const maxDays = session?.sharePolicy?.maxExpireDays ?? 30;
  // 可选有效期不能超过管理员配置的上限；默认值与 7 天取较小值作为预选项
  const defaultDays = Math.min(session?.sharePolicy?.defaultExpireDays ?? 7, maxDays);
  const dayOptions = Array.from(new Set([1, defaultDays, 7, 15, 30].filter((d) => d <= maxDays))).sort(
    (a, b) => a - b
  );

  useEffect(() => {
    if (node) {
      form.resetFields();
      setCreated(null);
      setWithPassword(false);
      setCopied(false);
      form.setFieldsValue({ expireDays: defaultDays });
    }
  }, [node?.id, defaultDays]);

  const submit = async () => {
    if (!node) return;
    const values = await form.validateFields();
    setSubmitting(true);
    try {
      const res = await api.post('/shares', {
        nodeId: node.id,
        expireDays: values.expireDays,
        password: withPassword ? values.password : undefined,
        maxDownloads: values.maxDownloads || undefined,
      });
      setCreated(res.data);
      form.resetFields();
      onCreated?.();
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setSubmitting(false);
    }
  };

  const fullUrl = created ? `${location.origin}${created.url}` : '';
  // 提取码开关关闭时不提交 password，由后端生成无提取码的外链

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      message.success('链接已复制');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      message.warning('复制失败，请手动选择链接复制');
    }
  };

  return (
    <Modal
      open={!!node}
      title={
        <Space>
          <LinkOutlined />
          创建外链分享
        </Space>
      }
      onCancel={onClose}
      footer={
        created
          ? [
              <Button key="done" type="primary" onClick={onClose}>
                完成
              </Button>,
            ]
          : undefined
      }
      onOk={created ? onClose : submit}
      okText="创建分享"
      confirmLoading={submitting}
      width={520}
      destroyOnClose
    >
      {created ? (
        <div style={{ marginTop: 12 }}>
          <Alert
            type="success"
            showIcon
            message="外链创建成功"
            description="外链为只读访问，可随时在「我的分享」中取消。"
            style={{ marginBottom: 16 }}
          />
          <Typography.Text type="secondary">分享链接</Typography.Text>
          <Input
            value={fullUrl}
            readOnly
            style={{ marginTop: 6 }}
            suffix={
              <Button type="text" size="small" icon={copied ? <CheckOutlined /> : <CopyOutlined />} onClick={copy}>
                {copied ? '已复制' : '复制'}
              </Button>
            }
          />
          <div style={{ marginTop: 14, display: 'flex', gap: 24, fontSize: 12, color: '#64748b' }}>
            <span>有效期至：{new Date(created.expireAt).toLocaleString()}</span>
            <span>提取码：{created.hasPassword ? '已设置' : '无'}</span>
            <span>下载上限：{created.maxDownloads ?? '不限'}</span>
          </div>
        </div>
      ) : (
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Alert
            type="info"
            showIcon
            message={`分享对象：${node?.name || ''}`}
            description="默认有效期 7 天，外链访问者仅可预览与下载。"
            style={{ marginBottom: 16 }}
          />
          <Form.Item name="expireDays" label="有效期" rules={[{ required: true }]}>
            <Select
              options={dayOptions.map((d) => ({
                value: d,
                label: d === defaultDays ? `${d} 天（默认）` : `${d} 天`,
              }))}
            />
          </Form.Item>
          <Form.Item label="提取码">
            <Space>
              <Switch checked={withPassword} onChange={setWithPassword} />
              <span className="weak">开启后访问者需输入提取码</span>
            </Space>
          </Form.Item>
          {withPassword && (
            <Form.Item
              name="password"
              rules={[
                { required: true, message: '请输入提取码' },
                { min: 4, message: '至少 4 位' },
              ]}
              style={{ marginTop: -8 }}
            >
              <Input placeholder="4-8 位提取码，如 1234" maxLength={8} />
            </Form.Item>
          )}
          <Form.Item name="maxDownloads" label="下载次数上限" extra="留空表示不限制">
            <InputNumber min={1} max={100000} style={{ width: '100%' }} placeholder="如 100" />
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
}
