import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Input,
  List,
  Space,
  Tag,
  Tooltip,
  Typography,
  Upload,
  App as AntApp,
} from 'antd';
import { CloudUploadOutlined, DownloadOutlined, EyeOutlined, PaperClipOutlined } from '@ant-design/icons';
import type { UploadFile } from 'antd/es/upload/interface';
import { api, errMsg, formatBytes, formatTime, saveBlobAs } from '../api';
import { useAuth } from '../auth';
import FeedbackPreview from '../components/FeedbackPreview';
import HelpTip from '../components/HelpTip';

type FeedbackAttachment = {
  id: number;
  name: string;
  size: number;
  mime: string | null;
};

interface FeedbackRow {
  id: number;
  content: string;
  status: 'pending' | 'replied';
  reply: string | null;
  repliedByName: string | null;
  repliedAt: string | null;
  attachments: FeedbackAttachment[];
  createdAt: string;
  updatedAt: string;
}

const STATUS_MAP: Record<string, { color: string; text: string }> = {
  pending: { color: 'gold', text: '待处理' },
  replied: { color: 'green', text: '已回复' },
};

export default function Feedback() {
  const { message } = AntApp.useApp();
  const { session } = useAuth();
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [rows, setRows] = useState<FeedbackRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<FeedbackAttachment | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/feedback/mine');
      setRows(res.data.items || []);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async () => {
    const text = content.trim();
    if (!text) {
      message.warning('请填写反馈内容');
      return;
    }
    if (files.some((f) => f.status === 'uploading')) {
      message.warning('附件仍在上传，请稍候再提交');
      return;
    }
    if (files.some((f) => f.status === 'error')) {
      message.warning('存在上传失败的附件，请移除后重新上传');
      return;
    }
    const attachmentIds = files
      .map((f) => (f.response as { id?: number } | undefined)?.id)
      .filter((id): id is number => typeof id === 'number');
    setSubmitting(true);
    try {
      await api.post('/feedback', { content: text, attachmentIds });
      message.success('反馈已提交，管理员回复后可在本页查看');
      setContent('');
      setFiles([]);
      load();
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setSubmitting(false);
    }
  };

  const downloadAttachment = async (att: FeedbackAttachment) => {
    try {
      const res = await api.get(`/feedback/attachments/${att.id}/download`, { responseType: 'blob' });
      await saveBlobAs(res.data as Blob, att.name);
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  const user = session!.user;

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h2 className="page-title">
          意见反馈
          <HelpTip title="反馈仅汇总给系统管理员，部门管理员与其他同事不可见；处理结果会显示在下方「我的反馈」" />
        </h2>
        <p className="page-sub">使用中遇到问题或有改进建议，可在此提交，反馈将直接送达系统管理员</p>
      </div>

      <div className="panel" style={{ marginBottom: 16 }}>
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message="提交时自动附带您的账号信息"
          description={
            <span className="weak">
              公司：{user.companyName || '未分配公司'} · 部门：{user.department || '未分配部门'} · 姓名：
              {user.displayName} · 工号：{user.employeeNo || '-'}
            </span>
          }
        />
        <Input.TextArea
          rows={5}
          maxLength={2000}
          showCount
          placeholder="请描述遇到的问题或改进建议（必填）"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <div className="weak" style={{ marginTop: 8 }}>
          提示：请说明具体操作步骤、出现时间与期望结果；涉及报错的，可附上截图或日志，便于管理员快速定位
          <HelpTip title="写得越具体，处理越快：例如「在哪个页面、点击了什么、期望结果与实际结果、是否可以稳定复现」" />
        </div>
        <div style={{ marginTop: 14 }}>
          <Upload
            multiple
            fileList={files}
            maxCount={5}
            beforeUpload={(file: File) => {
              if (file.size > 20 * 1024 * 1024) {
                message.error(`${file.name} 超过 20MB 限制`);
                return Upload.LIST_IGNORE;
              }
              return true;
            }}
            customRequest={({ file, onSuccess, onError }) => {
              const raw = file as File;
              api
                .post('/feedback/attachments', raw, {
                  params: { name: raw.name },
                  headers: { 'Content-Type': 'application/octet-stream' },
                  // 内网慢速链路上传 20MB 附件可能超过默认超时，交给浏览器自身超时处理
                  timeout: 0,
                })
                .then((res) => onSuccess?.(res.data))
                .catch((err) => {
                  message.error(errMsg(err));
                  onError?.(err as Error);
                });
            }}
            onChange={({ fileList }) => setFiles(fileList)}
            onRemove={(file) => {
              // 已上传成功的附件在服务端撤销，避免未提交附件长期占用存储
              const id = (file.response as { id?: number } | undefined)?.id;
              if (typeof id === 'number') {
                api.delete(`/feedback/attachments/${id}`).catch(() => {});
              }
              return true;
            }}
          >
            <Button icon={<CloudUploadOutlined />}>上传附件</Button>
          </Upload>
          <div className="weak" style={{ marginTop: 6 }}>
            支持任意格式，单个附件不超过 20MB，最多 5 个（选填）；提交后图片、PDF、文本等附件可直接在线预览
            <HelpTip title="上传后可点击附件右侧的删除图标撤销；未提交的附件不会出现在反馈中" />
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <Button type="primary" loading={submitting} onClick={submit}>
            提交反馈
          </Button>
        </div>
      </div>

      <div className="panel">
        <Typography.Title level={5} style={{ marginTop: 0 }}>
          我的反馈
          <HelpTip title="仅展示您本人提交的反馈；管理员回复后会显示「已回复」与回复内容，点击附件名可在线预览" />
        </Typography.Title>
        <List
          loading={loading}
          dataSource={rows}
          locale={{ emptyText: <div style={{ padding: '32px 0', color: '#94a3b8' }}>暂无反馈记录</div> }}
          renderItem={(row) => {
            const status = STATUS_MAP[row.status] || STATUS_MAP.pending;
            return (
              <List.Item key={row.id}>
                <div style={{ width: '100%' }}>
                  <Space size={8} style={{ marginBottom: 6 }}>
                    <Tag color={status.color}>{status.text}</Tag>
                    <span className="weak">提交于 {formatTime(row.createdAt)}</span>
                  </Space>
                  <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{row.content}</div>
                  {row.attachments.length > 0 && (
                    <Space size={10} wrap style={{ marginTop: 8 }}>
                      {row.attachments.map((att) => (
                        <Space key={att.id} size={0}>
                          <Tooltip title={`${att.name} · ${formatBytes(att.size)}`}>
                            <Button
                              type="link"
                              size="small"
                              icon={<EyeOutlined />}
                              onClick={() => setPreview(att)}
                            >
                              {att.name}
                            </Button>
                          </Tooltip>
                          <Tooltip title="下载">
                            <Button
                              type="text"
                              size="small"
                              icon={<DownloadOutlined />}
                              onClick={() => downloadAttachment(att)}
                            />
                          </Tooltip>
                        </Space>
                      ))}
                    </Space>
                  )}
                  {row.reply ? (
                    <div
                      style={{
                        marginTop: 10,
                        padding: '10px 12px',
                        background: '#f6f9ff',
                        border: '1px solid #e3edff',
                        borderRadius: 10,
                      }}
                    >
                      <div className="weak" style={{ marginBottom: 4 }}>
                        管理员回复 · {row.repliedByName || '系统管理员'} · {formatTime(row.repliedAt)}
                      </div>
                      <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{row.reply}</div>
                    </div>
                  ) : (
                    <div className="weak" style={{ marginTop: 8 }}>
                      <PaperClipOutlined style={{ marginRight: 4 }} />
                      已提交，等待管理员处理
                    </div>
                  )}
                </div>
              </List.Item>
            );
          }}
        />
      </div>

      <FeedbackPreview attachment={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
