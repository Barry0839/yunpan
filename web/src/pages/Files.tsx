import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Breadcrumb,
  Button,
  Descriptions,
  Dropdown,
  Empty,
  Input,
  Modal,
  Progress,
  Space,
  Spin,
  Table,
  Tag,
  Tooltip,
  Tree,
  Typography,
  App as AntApp,
} from 'antd';
import {
  CloudUploadOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  EyeOutlined,
  FolderAddOutlined,
  InfoCircleOutlined,
  LinkOutlined,
  MoreOutlined,
  ReloadOutlined,
  SearchOutlined,
  StopOutlined,
  SwapOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  CloseOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import { useAuth } from '../auth';
import {
  api,
  downloadMyFile,
  errMsg,
  FileNode,
  formatBytes,
  formatTime,
} from '../api';
import { NodeIcon } from '../components/NodeIcon';
import PreviewModal from '../components/PreviewModal';
import ShareDialog from '../components/ShareDialog';

interface UploadTask {
  key: string;
  name: string;
  progress: number;
  status: 'uploading' | 'done' | 'error';
  error?: string;
}

export default function Files() {
  const { session, refresh } = useAuth();
  const { message, modal } = AntApp.useApp();
  const [parentId, setParentId] = useState<number | null>(null);
  const [items, setItems] = useState<FileNode[]>([]);
  const [crumbs, setCrumbs] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [searchResults, setSearchResults] = useState<FileNode[]>([]);
  const [folderOpen, setFolderOpen] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [renaming, setRenaming] = useState<FileNode | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [shareNode, setShareNode] = useState<FileNode | null>(null);
  const [previewNode, setPreviewNode] = useState<FileNode | null>(null);
  const [moving, setMoving] = useState<FileNode | null>(null);
  const [moveFolders, setMoveFolders] = useState<{ id: number; parentId: number | null; name: string; path: string }[]>([]);
  const [moveTarget, setMoveTarget] = useState<number | 'root' | null>('root');
  const [moveLoading, setMoveLoading] = useState(false);
  const [moveSaving, setMoveSaving] = useState(false);
  const [pathNode, setPathNode] = useState<FileNode | null>(null);
  const [pathInfo, setPathInfo] = useState<any>(null);
  const [pathLoading, setPathLoading] = useState(false);
  const [tasks, setTasks] = useState<UploadTask[]>([]);
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const load = async (pid: number | null) => {
    // 同时刷新当前目录列表与面包屑，保证路径与内容一致
    setLoading(true);
    try {
      const res = await api.get('/files', { params: pid === null ? {} : { parentId: pid } });
      setItems(res.data.items);
      const crumbRes = await api.get('/files/breadcrumb', { params: pid === null ? {} : { parentId: pid } });
      setCrumbs(crumbRes.data.items);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(parentId);
  }, [parentId]);

  const openFolder = (node: FileNode) => {
    setSearching(false);
    setKeyword('');
    setParentId(node.id);
  };

  const goRoot = () => {
    setSearching(false);
    setKeyword('');
    setParentId(null);
  };

  const updateTask = (key: string, patch: Partial<UploadTask>) => {
    setTasks((prev) => prev.map((t) => (t.key === key ? { ...t, ...patch } : t)));
  };

  const uploadFiles = async (fileList: FileList | File[]) => {
    // 逐个串行上传：避免并发占满带宽，也能准确维护每个任务的上传进度
    const files = Array.from(fileList);
    if (!files.length) return;
    const limit = session!.group.singleFileLimitBytes;
    const batch = files.map((f, i) => ({
      key: `${Date.now()}-${i}`,
      name: f.name,
      progress: 0,
      status: 'uploading' as const,
    }));
    setTasks((prev) => [...prev, ...batch]);
    let success = 0;
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      const task = batch[i];
      if (file.size > limit) {
        updateTask(task.key, { status: 'error', error: `超过单文件上限 ${formatBytes(limit)}` });
        continue;
      }
      const form = new FormData();
      form.append('file', file);
      if (parentId !== null) form.append('parentId', String(parentId));
      try {
        // 后端按内容哈希去重，命中已有对象时返回 instant=true（秒传）
        const res = await api.post('/files/upload', form, {
          onUploadProgress: (event) => {
            const percent = event.total ? Math.round((event.loaded / event.total) * 100) : 0;
            updateTask(task.key, { progress: percent });
          },
        });
        updateTask(task.key, { status: 'done', progress: 100 });
        success += 1;
        if (res.data?.instant) message.success(`${file.name} 已秒传`);
      } catch (err) {
        updateTask(task.key, { status: 'error', error: errMsg(err) });
      }
    }
    if (success) {
      message.success(`已上传 ${success} 个文件`);
      // 重新拉取列表与配额（上传会改变已用空间）
      await load(parentId);
      refresh();
    }
  };

  const onDrop = (e: React.DragEvent) => {
    // 拖拽进入子元素会触发 dragleave，用 depth 计数避免遮罩闪烁
    e.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    const files = e.dataTransfer.files;
    if (files?.length) uploadFiles(files);
  };

  const createFolder = async () => {
    if (!folderName.trim()) {
      message.warning('请输入文件夹名称');
      return;
    }
    try {
      await api.post('/files/folders', { parentId, name: folderName.trim() });
      message.success('文件夹已创建');
      setFolderOpen(false);
      setFolderName('');
      load(parentId);
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  const rename = async () => {
    if (!renaming) return;
    try {
      await api.patch(`/files/${renaming.id}`, { name: renameValue });
      message.success('重命名成功');
      setRenaming(null);
      load(parentId);
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  const remove = (node: FileNode) => {
    modal.confirm({
      title: `删除「${node.name}」？`,
      content: '文件将进入回收站，保留 30 天，可随时还原。',
      okText: '移入回收站',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        try {
          await api.delete(`/files/${node.id}`);
          message.success('已移入回收站');
          load(parentId);
          refresh();
        } catch (err) {
          message.error(errMsg(err));
        }
      },
    });
  };

  const toggleShareable = async (node: FileNode) => {
    try {
      await api.patch(`/files/${node.id}`, { shareable: !node.shareable });
      message.success(node.shareable ? '已禁止该目录外链' : '已允许外链');
      load(parentId);
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  const doDownload = async (node: FileNode) => {
    try {
      await downloadMyFile(node.id, node.name);
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  const openMove = async (node: FileNode) => {
    setMoving(node);
    setMoveTarget(node.parentId === null ? 'root' : node.parentId);
    setMoveLoading(true);
    try {
      const res = await api.get('/files/folders');
      setMoveFolders(res.data.items);
    } catch (err) {
      message.error(errMsg(err));
      setMoving(null);
    } finally {
      setMoveLoading(false);
    }
  };

  const moveTreeData = () => {
    // 把扁平目录列表组装成树；根节点用 'root' 作为哨兵 key
    const map = new Map<number, any>();
    moveFolders.forEach((folder) => map.set(folder.id, { key: folder.id, title: folder.name, children: [] }));
    const roots: any[] = [];
    moveFolders.forEach((folder) => {
      const item = map.get(folder.id);
      if (folder.parentId && map.has(folder.parentId)) map.get(folder.parentId).children.push(item);
      else roots.push(item);
    });
    const disabled = new Set<number>();
    if (moving?.type === 'folder') {
      // 收集自身及全部后代目录并禁用，前端先阻止非法移动（后端仍会二次校验）
      const ids = new Set<number>([moving.id]);
      let changed = true;
      while (changed) {
        changed = false;
        moveFolders.forEach((folder) => {
          if (folder.parentId !== null && ids.has(folder.parentId) && !ids.has(folder.id)) {
            ids.add(folder.id);
            changed = true;
          }
        });
      }
      ids.forEach((id) => disabled.add(id));
    }
    const mark = (item: any) => {
      if (disabled.has(item.key)) item.disabled = true;
      item.children.forEach(mark);
      return item;
    };
    return [
      { key: 'root', title: '全部文件（根目录）', children: roots.map(mark) },
    ];
  };

  const submitMove = async () => {
    if (!moving) return;
    // 'root' 哨兵转换为 null（根目录）
    const target = moveTarget === 'root' || moveTarget === null ? null : Number(moveTarget);
    if (target === moving.parentId) {
      message.info('文件已在该目录中');
      return;
    }
    setMoveSaving(true);
    try {
      await api.post(`/files/${moving.id}/move`, { targetParentId: target });
      message.success('移动成功');
      setMoving(null);
      if (searching) doSearch(keyword);
      else load(parentId);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setMoveSaving(false);
    }
  };

  const openPath = async (node: FileNode) => {
    // 路径接口会惰性补建镜像，并返回存储介质中的真实绝对路径
    setPathNode(node);
    setPathInfo(null);
    setPathLoading(true);
    try {
      const res = await api.get(`/files/${node.id}/path`);
      setPathInfo(res.data);
    } catch (err) {
      message.error(errMsg(err));
      setPathNode(null);
    } finally {
      setPathLoading(false);
    }
  };

  const doSearch = async (value: string) => {
    // 仅按文件名搜索当前用户的文件；空关键词恢复目录浏览
    const q = value.trim();
    if (!q) {
      setSearching(false);
      setKeyword('');
      return;
    }
    setKeyword(q);
    setSearching(true);
    setLoading(true);
    try {
      const res = await api.get('/files/search', { params: { q } });
      setSearchResults(res.data.items);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  const columns: any[] = [
    {
      title: '名称',
      dataIndex: 'name',
      // 文件夹单击进入，文件单击打开预览；禁链目录显示标签
      render: (_: string, node: FileNode) => (
        <div
          className="file-name"
          onClick={() => (node.type === 'folder' ? openFolder(node) : setPreviewNode(node))}
        >
          <NodeIcon node={node} />
          <span className="label">{node.name}</span>
          {node.type === 'folder' && !node.shareable && (
            <Tooltip title="该目录已禁止外链分享">
              <Tag icon={<StopOutlined />} color="default" style={{ marginLeft: 2 }}>
                禁链
              </Tag>
            </Tooltip>
          )}
        </div>
      ),
    },
    {
      title: '大小',
      dataIndex: 'size',
      width: 120,
      render: (size: number, node: FileNode) =>
        node.type === 'folder' ? (
          '—'
        ) : (
          <Tooltip title={`${size.toLocaleString()} 字节`}>{formatBytes(size)}</Tooltip>
        ),
    },
    {
      title: '修改时间',
      dataIndex: 'updatedAt',
      width: 180,
      render: (value: string) => formatTime(value),
    },
    {
      title: '',
      width: 220,
      align: 'right' as const,
      render: (_: any, node: FileNode) => (
        <div className="row-actions">
          <Space size={2}>
            {node.type === 'file' && (
              <>
                <Button type="text" size="small" icon={<EyeOutlined />} onClick={() => setPreviewNode(node)}>
                  预览
                </Button>
                <Button type="text" size="small" icon={<DownloadOutlined />} onClick={() => doDownload(node)}>
                  下载
                </Button>
              </>
            )}
            <Button type="text" size="small" icon={<LinkOutlined />} onClick={() => setShareNode(node)}>
              分享
            </Button>
            <Dropdown
              trigger={['click']}
              menu={{
                items: [
                  {
                    key: 'move',
                    icon: <SwapOutlined />,
                    label: '移动到…',
                    onClick: () => openMove(node),
                  },
                  {
                    key: 'path',
                    icon: <InfoCircleOutlined />,
                    label: '存储路径',
                    onClick: () => openPath(node),
                  },
                  { type: 'divider' },
                  {
                    key: 'rename',
                    icon: <EditOutlined />,
                    label: '重命名',
                    onClick: () => {
                      setRenaming(node);
                      setRenameValue(node.name);
                    },
                  },
                  {
                    key: 'shareable',
                    icon: <StopOutlined />,
                    label: node.shareable ? (node.type === 'folder' ? '禁止目录外链' : '禁止外链') : '允许外链',
                    onClick: () => toggleShareable(node),
                  },
                  { type: 'divider' },
                  { key: 'delete', icon: <DeleteOutlined />, label: '删除', danger: true, onClick: () => remove(node) },
                ],
              }}
            >
              <Button type="text" size="small" icon={<MoreOutlined />} />
            </Dropdown>
          </Space>
        </div>
      ),
    },
  ];

  const showTable = searching ? searchResults : items;
  const usage = session!.usage;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
        <div>
          <h2 className="page-title">{searching ? '搜索结果' : '我的文件'}</h2>
          <p className="page-sub">
            {searching ? `关键词「${keyword}」，共 ${searchResults.length} 个文件` : '个人空间 · 支持拖拽上传与秒传'}
          </p>
        </div>
        <Tag color="blue" style={{ marginTop: 6 }}>
          {session!.user.groupName} · 配额 {formatBytes(usage.quota)}
        </Tag>
      </div>

      {usage.warning && (
        <Alert
          type={usage.limit ? 'error' : 'warning'}
          showIcon
          style={{ marginBottom: 14 }}
          message={
            usage.limit
              ? '存储空间使用已超过 95%，上传已被限制，请联系管理员扩容'
              : `存储空间使用已达 ${Math.round(usage.ratio * 100)}%，请及时清理或联系管理员扩容`
          }
        />
      )}

      {!searching && (
        <Breadcrumb
          style={{ marginBottom: 14 }}
          items={[
            {
              title: (
                <a onClick={goRoot} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <HomeOutlined /> 全部文件
                </a>
              ),
            },
            ...crumbs.map((c, index) => ({
              title:
                index === crumbs.length - 1 ? (
                  <span>{c.name}</span>
                ) : (
                  <a onClick={() => setParentId(c.id)}>{c.name}</a>
                ),
            })),
          ]}
        />
      )}

      <div className="panel">
        <div className="toolbar">
          <Button type="primary" icon={<CloudUploadOutlined />} onClick={() => inputRef.current?.click()}>
            上传文件
          </Button>
          <Button icon={<FolderAddOutlined />} onClick={() => setFolderOpen(true)}>
            新建文件夹
          </Button>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => (searching ? doSearch(keyword) : load(parentId))}
            loading={loading}
          >
            刷新
          </Button>
          <span className="spacer" />
          <Input
            allowClear
            prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
            placeholder="按文件名搜索"
            style={{ width: 260 }}
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              if (!e.target.value) {
                setSearching(false);
                setSearchResults([]);
              }
            }}
            onPressEnter={(e) => doSearch((e.target as HTMLInputElement).value)}
          />
        </div>

        <div
          className="drop-zone"
          onDragEnter={(e) => {
            // 进入/离开子节点都会触发，用 depth 抵消，只有真正离开区域才隐藏遮罩
            e.preventDefault();
            dragDepth.current += 1;
            setDragging(true);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={(e) => {
            e.preventDefault();
            dragDepth.current -= 1;
            if (dragDepth.current <= 0) setDragging(false);
          }}
          onDrop={onDrop}
        >
          {dragging && <div className="drop-mask">松开鼠标上传到当前目录</div>}
          <Table
            rowKey="id"
            size="middle"
            loading={loading}
            columns={columns}
            dataSource={showTable}
            pagination={false}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={searching ? '没有找到匹配的文件' : '暂无文件，点击「上传文件」或拖拽文件到此处'}
                />
              ),
            }}
          />
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files) uploadFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      <Modal
        title="新建文件夹"
        open={folderOpen}
        onCancel={() => setFolderOpen(false)}
        onOk={createFolder}
        okText="创建"
        destroyOnClose
      >
        <Input
          placeholder="文件夹名称"
          value={folderName}
          onChange={(e) => setFolderName(e.target.value)}
          onPressEnter={createFolder}
          autoFocus
          maxLength={100}
        />
      </Modal>

      <Modal
        title="重命名"
        open={!!renaming}
        onCancel={() => setRenaming(null)}
        onOk={rename}
        okText="保存"
        destroyOnClose
      >
        <Input value={renameValue} onChange={(e) => setRenameValue(e.target.value)} onPressEnter={rename} autoFocus />
      </Modal>

      <Modal
        title={moving ? `移动「${moving.name}」` : '移动'}
        open={!!moving}
        onCancel={() => setMoving(null)}
        onOk={submitMove}
        okText="移动到此处"
        confirmLoading={moveSaving}
        destroyOnClose
        width={520}
      >
        {moveLoading ? (
          <div style={{ textAlign: 'center', padding: 32 }}>
            <Spin />
          </div>
        ) : (
          <>
            <p className="weak" style={{ marginTop: 0 }}>
              选择目标目录（文件夹不能移动到自身或其子目录）：
            </p>
            <div
              style={{
                maxHeight: 320,
                overflow: 'auto',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                padding: 8,
              }}
            >
              <Tree
                blockNode
                showLine
                defaultExpandAll
                treeData={moveTreeData()}
                selectedKeys={[moveTarget ?? 'root']}
                onSelect={(keys) => {
                  if (!keys.length) return;
                  const key = keys[0];
                  setMoveTarget(key === 'root' ? 'root' : Number(key));
                }}
              />
            </div>
          </>
        )}
      </Modal>

      <Modal
        title="文件存储路径"
        open={!!pathNode}
        onCancel={() => {
          setPathNode(null);
          setPathInfo(null);
        }}
        footer={<Button onClick={() => { setPathNode(null); setPathInfo(null); }}>关闭</Button>}
        width={640}
        destroyOnClose
      >
        {pathLoading ? (
          <div style={{ textAlign: 'center', padding: 32 }}>
            <Spin />
          </div>
        ) : (
          pathInfo && (
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="名称">{pathInfo.node.name}</Descriptions.Item>
              <Descriptions.Item label="类型">
                {pathInfo.node.type === 'folder' ? '文件夹' : '文件'}
              </Descriptions.Item>
              <Descriptions.Item label="大小">
                {pathInfo.node.type === 'folder'
                  ? '—'
                  : `${formatBytes(pathInfo.node.size)}（${pathInfo.node.size.toLocaleString()} 字节）`}
              </Descriptions.Item>
              <Descriptions.Item label="逻辑路径">
                <Typography.Text copyable style={{ wordBreak: 'break-all' }}>
                  {pathInfo.logicalPath}
                </Typography.Text>
              </Descriptions.Item>
              {pathInfo.storage ? (
                <>
                  <Descriptions.Item label="存储路径">
                    {/* 展示的是存储介质中的真实绝对路径，与云盘目录/文件名保持一致 */}
                    <Typography.Text code copyable style={{ wordBreak: 'break-all' }}>
                      {pathInfo.storage.storagePath}
                    </Typography.Text>
                    <div className="weak" style={{ marginTop: 4 }}>
                      存储介质中的实际路径，与云空间目录、文件名保持一致；相同内容通过硬链接去重
                    </div>
                  </Descriptions.Item>
                  <Descriptions.Item label="存储策略">
                    {pathInfo.storage.policyName}（{pathInfo.storage.driver}）
                  </Descriptions.Item>
                  <Descriptions.Item label="数据状态">
                    {pathInfo.storage.exists ? (
                      <Tag color="green">已落盘</Tag>
                    ) : (
                      <Tag color="red">存储文件缺失</Tag>
                    )}
                  </Descriptions.Item>
                </>
              ) : (
                <Descriptions.Item label="物理存储">
                  文件夹为逻辑目录，无独立物理文件；其中文件按各自存储策略落盘
                </Descriptions.Item>
              )}
            </Descriptions>
          )
        )}
      </Modal>

      <ShareDialog
        node={shareNode}
        onClose={() => setShareNode(null)}
        onCreated={() => refresh()}
      />
      <PreviewModal node={previewNode} onClose={() => setPreviewNode(null)} />

      {tasks.length > 0 && (
        <div className="upload-panel">
          <div className="upload-panel-head">
            {/* 上传队列：关闭按钮只移除已完成/失败项，进行中的任务继续上传 */}
            <span>上传队列（{tasks.filter((t) => t.status === 'uploading').length} 个进行中）</span>
            <Button
              type="text"
              size="small"
              icon={<CloseOutlined />}
              onClick={() => setTasks((prev) => prev.filter((t) => t.status === 'uploading'))}
            />
          </div>
          <div className="upload-list">
            {tasks.map((task) => (
              <div className="upload-item" key={task.key}>
                <div className="row">
                  <span className="name" title={task.name}>
                    {task.name}
                  </span>
                  <span style={{ flex: 'none' }}>
                    {task.status === 'done' && <CheckCircleOutlined style={{ color: '#16a34a' }} />}
                    {task.status === 'error' && <CloseCircleOutlined style={{ color: '#dc2626' }} />}
                    {task.status === 'uploading' && `${task.progress}%`}
                  </span>
                </div>
                {task.status === 'error' ? (
                  <Typography.Text type="danger" style={{ fontSize: 11 }}>
                    {task.error}
                  </Typography.Text>
                ) : (
                  <Progress
                    percent={task.progress}
                    size="small"
                    showInfo={false}
                    status={task.status === 'done' ? 'success' : 'active'}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
