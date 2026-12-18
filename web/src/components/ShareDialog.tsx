import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Segmented,
  Select,
  Space,
  App as AntApp,
} from 'antd';
import { CheckOutlined, CopyOutlined, LinkOutlined } from '@ant-design/icons';
import { api, copyText, errMsg, fetchFileShareKey, FileNode, shareCopyText, shareKeyFragment } from '../api';
import { useAuth } from '../auth';
import { getPersonalKeyRaw, keyToFragment } from '../crypto';

interface CreatedShare {
  url: string;
  expireAt: string;
  hasPassword: boolean;
  maxDownloads: number | null;
  targetLabel: string;
  approvalStatus: 'approved' | 'pending' | 'rejected';
}

interface TargetUser {
  id: number;
  displayName: string;
  employeeNo: string | null;
  department: string | null;
}

interface TargetDepartment {
  name: string;
  companyName: string;
  memberCount: number;
}

/** 只读信息行：链接 / 提取码 / 有效期统一展示，复制由下方“一键复制”完成 */
function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
      <span className="weak" style={{ width: 72, flex: 'none', lineHeight: '22px' }}>
        {label}
      </span>
      <span
        style={{
          flex: 1,
          minWidth: 0,
          wordBreak: 'break-all',
          lineHeight: '22px',
          fontFamily: mono ? 'ui-monospace, monospace' : undefined,
        }}
      >
        {value}
      </span>
    </div>
  );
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
  const [createdPassword, setCreatedPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [targetType, setTargetType] = useState<'user' | 'department'>('user');
  const [users, setUsers] = useState<TargetUser[]>([]);
  const [departments, setDepartments] = useState<TargetDepartment[]>([]);
  const [targetsLoading, setTargetsLoading] = useState(false);

  const targetUserId = Form.useWatch('targetUserId', form);
  const targetDepartment = Form.useWatch('targetDepartment', form);

  // 自动生成 4 位提取码：排除 0/O/1/I/l 等易混淆字符，便于口头或手抄传递
  const randomCode = () => {
    const chars = '23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ';
    const values = new Uint32Array(4);
    crypto.getRandomValues(values);
    return Array.from(values, (n) => chars[n % chars.length]).join('');
  };

  // 可选有效期不能超过管理员配置的上限；个人空间文件仅支持临时分享，上限收紧为 7 天
  const policyMaxDays = session?.sharePolicy?.maxExpireDays ?? 30;
  const maxDays = node?.space === 'personal' ? Math.min(policyMaxDays, 7) : policyMaxDays;
  const defaultDays = Math.min(session?.sharePolicy?.defaultExpireDays ?? 7, maxDays);
  const dayOptions = Array.from(new Set([1, defaultDays, 7, 15, 30].filter((d) => d <= maxDays))).sort(
    (a, b) => a - b
  );

  useEffect(() => {
    if (node) {
      form.resetFields();
      setCreated(null);
      setCreatedPassword('');
      setCopied(false);
      setTargetType('user');
      // 分享管控：提取码强制开启，默认填入随机码
      form.setFieldsValue({ expireDays: defaultDays, password: randomCode() });
    }
  }, [node?.id, defaultDays]);

  // 分享对象候选：可接收分享的成员与全部部门，仅在弹窗打开时加载一次
  useEffect(() => {
    if (!node) return;
    let cancelled = false;
    setTargetsLoading(true);
    api
      .get('/shares/targets')
      .then((res) => {
        if (cancelled) return;
        setUsers(res.data.users || []);
        setDepartments(res.data.departments || []);
      })
      .catch(() => {
        if (!cancelled) message.error('分享对象加载失败');
      })
      .finally(() => {
        if (!cancelled) setTargetsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [node?.id]);

  // 跨部门判定：目标所属部门与当前用户所属部门不同即需本部门管理员审批
  const myDept = session?.user.department || '';
  const selectedDept = useMemo(() => {
    if (targetType === 'user') {
      const hit = users.find((u) => u.id === targetUserId);
      // 未分配部门的成员按跨部门处理，与后端审批判定保持一致
      return hit ? hit.department || '__未分配部门__' : null;
    }
    return targetDepartment || null;
  }, [targetType, targetUserId, targetDepartment, users]);
  const crossDepartment = !!selectedDept && selectedDept !== myDept;
  const needApproval = crossDepartment && session?.user.role === 'R3';

  // 成员按部门分组展示，跨部门分组直接标注，便于指定其他部门的具体人员
  const userGroups = useMemo(() => {
    const map = new Map<string, TargetUser[]>();
    for (const u of users) {
      const key = u.department || '__未分配部门__';
      const list = map.get(key);
      if (list) list.push(u);
      else map.set(key, [u]);
    }
    return Array.from(map.entries()).map(([dept, list]) => ({
      label:
        dept === '__未分配部门__' ? '未分配部门（跨部门）' : dept === myDept ? `${dept}（本部门）` : `${dept}（跨部门）`,
      options: list.map((u) => ({ value: u.id, label: `${u.displayName}（${u.employeeNo || '-'}）` })),
    }));
  }, [users, myDept]);

  const submit = async () => {
    if (!node) return;
    const values = await form.validateFields();
    setSubmitting(true);
    try {
      const res = await api.post('/shares', {
        nodeId: node.id,
        expireDays: values.expireDays,
        password: values.password,
        maxDownloads: values.maxDownloads || undefined,
        targetType,
        targetUserId: targetType === 'user' ? values.targetUserId : undefined,
        targetDepartment: targetType === 'department' ? values.targetDepartment : undefined,
      });
      setCreated(res.data);
      // 提取码只保存在创建时的表单里，成功后需展示给创建者，否则无法告知访问者
      setCreatedPassword(values.password);
      form.resetFields();
      onCreated?.();
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setSubmitting(false);
    }
  };

  // 加密内容：把本机解密密钥放到链接 # 片段中，# 之后的内容不会随请求发送到服务器，接收方凭完整链接解密；
  // 文件分享只用「该文件专属密钥」（不同文件互不相同），目录分享用主密钥（用于逐个解包子文件）；
  // 文件链接额外带内容版本号 v，接收端据此识别「文件在分享后被更新」导致的旧链接失效
  const inPersonalSpace = !!(node && (node.encrypted || node.space === 'personal'));
  const [linkFragment, setLinkFragment] = useState('');
  const [keyError, setKeyError] = useState('');
  const [keyLoading, setKeyLoading] = useState(false);
  // 旧版 YPC1 文件共用主密钥，无法做到一文件一密钥，需要提示重新上传
  const [legacyFile, setLegacyFile] = useState(false);

  useEffect(() => {
    if (!created || !node || !inPersonalSpace || !session) {
      setLinkFragment('');
      setKeyError('');
      setLegacyFile(false);
      return;
    }
    let cancelled = false;
    const resolveKey = async () => {
      const master = getPersonalKeyRaw(session.user.id);
      if (!master) {
        setKeyError('本机未找到解密密钥，请先在「我的文件 → 加密密钥」中导入后重新复制');
        return;
      }
      if (node.type === 'folder') {
        setLinkFragment(`key=${keyToFragment(master)}`);
        return;
      }
      setKeyLoading(true);
      try {
        const res = await fetchFileShareKey(node.id, master);
        if (cancelled) return;
        setLinkFragment(res.key ? shareKeyFragment(res.key, res.contentTag) : '');
        setLegacyFile(res.legacy);
        setKeyError('');
      } catch (err) {
        if (!cancelled) {
          setLinkFragment('');
          setKeyError(errMsg(err));
        }
      } finally {
        if (!cancelled) setKeyLoading(false);
      }
    };
    resolveKey();
    return () => {
      cancelled = true;
    };
  }, [created?.url, node?.id]);

  const fullUrl = created
    ? `${location.origin}${created.url}${linkFragment ? `#${linkFragment}` : ''}`
    : '';

  // 一键复制：分享对象、链接、提取码、有效期合并成一段可直接转发的文本
  const copyAll = async () => {
    if (!created) return;
    if (keyError) {
      message.error(keyError);
      return;
    }
    const text = shareCopyText({
      url: fullUrl,
      hasPassword: created.hasPassword,
      password: createdPassword,
      expireAt: created.expireAt,
      fileName: node?.name,
      recipient: created.targetLabel,
      personal: inPersonalSpace && !!linkFragment,
      keyAttached: !!linkFragment,
    });
    if (await copyText(text)) {
      setCopied(true);
      message.success('分享信息已复制');
      setTimeout(() => setCopied(false), 2000);
    } else {
      message.warning('复制失败，请手动选择复制');
    }
  };

  const pending = created?.approvalStatus === 'pending';

  return (
    <Modal
      open={!!node}
      title={
        <Space>
          <LinkOutlined />
          创建定向分享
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
      width={560}
      destroyOnClose
    >
      {created ? (
        <div style={{ marginTop: 12 }}>
          {pending ? (
            <Alert
              type="warning"
              showIcon
              message="跨部门分享已提交审批"
              description="需您所在部门的部门管理员审批通过后，接收人方可访问；可在「我的分享」中查看审批状态。"
              style={{ marginBottom: 16 }}
            />
          ) : (
            <Alert
              type="success"
              showIcon
              message="分享创建成功"
              description="定向分享为只读访问，仅指定对象登录后可查看与下载。"
              style={{ marginBottom: 16 }}
            />
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <InfoRow label="分享对象" value={created.targetLabel} />
            <InfoRow label="分享链接" value={fullUrl} />
            {created.hasPassword && <InfoRow label="提取码" value={createdPassword || '已设置'} mono />}
            <InfoRow label="有效期至" value={new Date(created.expireAt).toLocaleString()} />
          </div>
          {keyLoading && (
            <div className="weak" style={{ marginTop: 8, fontSize: 12 }}>
              正在生成该文件专属的解密密钥…
            </div>
          )}
          {keyError && (
            <Alert
              type="error"
              showIcon
              style={{ marginTop: 12 }}
              message="无法生成带密钥的分享链接"
              description={keyError}
            />
          )}
          {!keyError && legacyFile && (
            <Alert
              type="warning"
              showIcon
              style={{ marginTop: 12 }}
              message="该文件为旧版加密格式"
              description="旧格式文件与同一空间内的其他文件共用主密钥。建议重新上传该文件后再分享，即可获得仅对该文件有效的独立密钥。"
            />
          )}
          <Button
            type="primary"
            block
            icon={copied ? <CheckOutlined /> : <CopyOutlined />}
            onClick={copyAll}
            style={{ marginTop: 16 }}
          >
            {copied ? '已复制' : '一键复制分享信息'}
          </Button>
          <div className="weak" style={{ marginTop: 12, fontSize: 12 }}>
            下载上限：{created.maxDownloads ?? '不限'}
          </div>
        </div>
      ) : (
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Alert
            type="info"
            showIcon
            message={`文件：${node?.name || ''}`}
            description="分享必须指定接收对象，接收人登录后仅可预览与下载。"
            style={{ marginBottom: 16 }}
          />

          {node?.space === 'personal' && (
            <Alert
              type="warning"
              showIcon
              message="个人空间文件仅支持临时分享"
              description="有效期最长 7 天，到期后链接自动失效；分享只共享链接，不会复制源文件。"
              style={{ marginBottom: 16 }}
            />
          )}
          {!!node?.encrypted && (
            <Alert
              type="info"
              showIcon
              message="加密文件分享"
              description="生成的链接会附带该文件的专属解密密钥（位于 # 之后，不经过服务器），每个文件互不相同。接收方打开完整链接即可在本机解密查看，请通过可信渠道转发完整链接与提取码。"
              style={{ marginBottom: 16 }}
            />
          )}

          <Form.Item label="分享给" required>
            <Segmented
              block
              value={targetType}
              onChange={(v) => {
                setTargetType(v as 'user' | 'department');
                form.setFieldValue('targetUserId', undefined);
                form.setFieldValue('targetDepartment', undefined);
              }}
              options={[
                { label: '指定成员', value: 'user' },
                { label: '整个部门', value: 'department' },
              ]}
            />
          </Form.Item>

          {targetType === 'user' ? (
            <Form.Item
              name="targetUserId"
              label="接收成员"
              rules={[{ required: true, message: '请选择接收成员' }]}
              style={{ marginTop: -8 }}
            >
              <Select
                showSearch
                loading={targetsLoading}
                optionFilterProp="label"
                placeholder="搜索姓名 / 工号，可选其他部门人员"
                options={userGroups}
              />
            </Form.Item>
          ) : (
            <Form.Item
              name="targetDepartment"
              label="接收部门"
              rules={[{ required: true, message: '请选择接收部门' }]}
              style={{ marginTop: -8 }}
            >
              <Select
                showSearch
                loading={targetsLoading}
                optionFilterProp="label"
                placeholder="搜索部门"
                options={departments.map((d) => ({
                  value: d.name,
                  label: `${d.name}（${d.companyName || '未归属公司'} · ${d.memberCount} 人）`,
                }))}
              />
            </Form.Item>
          )}

          {crossDepartment && (
            <Alert
              type="warning"
              showIcon
              style={{ marginBottom: 16, marginTop: -8 }}
              message={
                needApproval
                  ? `跨部门分享：需「${session?.user.department}」部门管理员审批`
                  : '跨部门分享：您是本部门管理员，提交后直接生效'
              }
              description={
                needApproval
                  ? '审批通过前链接不可访问，可在「我的分享」查看审批进度。'
                  : '请确保分享对象确有接收该文件的工作需要。'
              }
            />
          )}

          <Form.Item name="expireDays" label="有效期" rules={[{ required: true }]}>
            <Select
              options={dayOptions.map((d) => ({
                value: d,
                label: d === defaultDays ? `${d} 天（默认）` : `${d} 天`,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="password"
            label="提取码"
            rules={[
              { required: true, message: '请输入提取码' },
              { min: 4, message: '至少 4 位' },
            ]}
            extra="外链必须设置提取码；默认自动生成 4 位，可手动修改或点击「换一个」"
          >
            <Input
              placeholder="4-8 位提取码"
              maxLength={8}
              suffix={
                <Button
                  type="link"
                  size="small"
                  style={{ padding: 0 }}
                  onClick={() => form.setFieldValue('password', randomCode())}
                >
                  换一个
                </Button>
              }
            />
          </Form.Item>
          <Form.Item name="maxDownloads" label="下载次数上限" extra="留空表示不限制">
            <InputNumber min={1} max={100000} style={{ width: '100%' }} placeholder="如 100" />
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
}
