import React, { useEffect, useState } from 'react';
import { Alert, Breadcrumb, Button, Select, Space, Table, Tooltip, App as AntApp } from 'antd';
import { DownloadOutlined, FolderOpenOutlined, ReloadOutlined, TeamOutlined } from '@ant-design/icons';
import { api, errMsg, formatBytes, formatTime, saveBlobAs } from '../../api';
import { useAuth } from '../../auth';
import { NodeIcon } from '../../components/NodeIcon';

interface Member {
  id: number;
  username: string;
  employeeNo: string | null;
  displayName: string;
  department: string | null;
}

interface DeptNode {
  id: number;
  parentId: number | null;
  name: string;
  type: 'file' | 'folder';
  size: number;
  mime: string | null;
  updatedAt: string;
}

/** 部门文件：R2 查看本部门员工文件，R1 查看全部用户文件（只读 + 下载） */
export default function DepartmentFiles() {
  const { session } = useAuth();
  const { message } = AntApp.useApp();
  const isR1 = session!.user.role === 'R1';
  // 用户组关闭下载权限时，只能浏览文件列表
  const canDownload = session?.group.allowDownload !== false;

  const [members, setMembers] = useState<Member[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | undefined>(undefined);
  const [items, setItems] = useState<DeptNode[]>([]);
  const [parentId, setParentId] = useState<number | null>(null);
  const [trail, setTrail] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [membersLoading, setMembersLoading] = useState(false);

  // 加载可查看的用户列表；R1 全部、R2 本部门员工，默认选中第一个
  const loadMembers = async () => {
    setMembersLoading(true);
    try {
      const res = await api.get('/dept-files/members');
      const list: Member[] = res.data.items;
      setMembers(list);
      setSelectedUserId((prev) => prev ?? list[0]?.id);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setMembersLoading(false);
    }
  };

  const loadItems = async (userId: number, pid: number | null) => {
    setLoading(true);
    try {
      const res = await api.get(`/dept-files/users/${userId}/items`, {
        params: { parentId: pid === null ? 'null' : pid },
      });
      setItems(res.data.items);
      setParentId(pid);
    } catch (err) {
      message.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  const loadTrail = async (userId: number, pid: number | null) => {
    if (pid === null) {
      setTrail([]);
      return;
    }
    try {
      const res = await api.get(`/dept-files/users/${userId}/breadcrumb`, { params: { parentId: pid } });
      setTrail(res.data.items);
    } catch {
      /* 面包屑失败不阻断浏览 */
    }
  };

  useEffect(() => {
    loadMembers();
  }, []);

  // 切换用户时回到其根目录
  useEffect(() => {
    if (selectedUserId === undefined) return;
    setParentId(null);
    setTrail([]);
    loadItems(selectedUserId, null);
  }, [selectedUserId]);

  const openFolder = (node: DeptNode) => {
    if (selectedUserId === undefined) return;
    loadItems(selectedUserId, node.id);
    loadTrail(selectedUserId, node.id);
  };

  const goRoot = () => {
    if (selectedUserId === undefined) return;
    loadItems(selectedUserId, null);
    setTrail([]);
  };

  const download = async (node: DeptNode) => {
    if (selectedUserId === undefined) return;
    try {
      const res = await api.get(`/dept-files/users/${selectedUserId}/files/${node.id}/download`, {
        responseType: 'blob',
      });
      await saveBlobAs(res.data as Blob, node.name);
    } catch (err) {
      message.error(errMsg(err));
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h2 className="page-title">部门文件</h2>
        <p className="page-sub">
          {isR1
            ? '查看全部用户的文件（只读），支持进入目录与下载'
            : '查看本部门员工的文件（只读），支持进入目录与下载'}
        </p>
      </div>

      {members.length === 0 && !membersLoading ? (
        <Alert
          type="warning"
          showIcon
          message="暂无可查看的员工文件"
          description={isR1 ? '系统中暂无在职账号。' : '当前部门暂无普通员工，或员工尚未上传文件。'}
        />
      ) : (
        <div className="panel">
          <div className="toolbar">
            <Space>
              <TeamOutlined style={{ color: '#64748b' }} />
              <Select
                showSearch
                allowClear
                loading={membersLoading}
                placeholder="选择员工"
                style={{ width: 320 }}
                value={selectedUserId}
                onChange={(v) => setSelectedUserId(v)}
                optionFilterProp="label"
                options={members.map((m) => ({
                  value: m.id,
                  label: `${m.displayName} · ${m.department || '未分配部门'} · 工号 ${m.employeeNo || '-'}`,
                }))}
              />
            </Space>
            <span className="spacer" />
            <Button
              icon={<ReloadOutlined />}
              onClick={() => selectedUserId !== undefined && loadItems(selectedUserId, parentId)}
            >
              刷新
            </Button>
          </div>

          <Breadcrumb
            style={{ margin: '0 0 12px' }}
            items={[
              {
                title: (
                  <a onClick={goRoot}>
                    <FolderOpenOutlined /> 全部文件
                  </a>
                ),
              },
              ...trail.map((t) => ({
                title: <a onClick={() => selectedUserId !== undefined && (loadItems(selectedUserId, t.id), loadTrail(selectedUserId, t.id))}>{t.name}</a>,
              })),
            ]}
          />

          <Table
            rowKey="id"
            loading={loading}
            dataSource={items}
            pagination={false}
            locale={{ emptyText: '该目录暂无文件' }}
            columns={[
              {
                title: '名称',
                dataIndex: 'name',
                render: (_: string, row: DeptNode) => (
                  <Space>
                    {row.type === 'folder' ? (
                      <FolderOpenOutlined style={{ color: '#f59e0b' }} />
                    ) : (
                      <NodeIcon node={row} size={24} />
                    )}
                    {row.type === 'folder' ? (
                      <a onClick={() => openFolder(row)}>{row.name}</a>
                    ) : (
                      <span>{row.name}</span>
                    )}
                  </Space>
                ),
              },
              {
                title: '大小',
                dataIndex: 'size',
                width: 120,
                render: (v: number, row: DeptNode) => (row.type === 'file' ? formatBytes(v) : '-'),
              },
              {
                title: '修改时间',
                dataIndex: 'updatedAt',
                width: 180,
                render: (v: string) => <span className="weak">{formatTime(v)}</span>,
              },
              {
                title: '',
                width: 140,
                align: 'right',
                render: (_: any, row: DeptNode) =>
                  row.type === 'folder' ? (
                    <Button type="link" size="small" onClick={() => openFolder(row)}>
                      打开
                    </Button>
                  ) : (
                    <Tooltip title={canDownload ? '' : '当前用户组未开启下载权限'}>
                      <span>
                        <Button
                          type="link"
                          size="small"
                          icon={<DownloadOutlined />}
                          disabled={!canDownload}
                          onClick={() => download(row)}
                        >
                          下载
                        </Button>
                      </span>
                    </Tooltip>
                  ),
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}