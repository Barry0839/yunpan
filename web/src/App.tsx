import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { RequireAuth, RequireRole, useAuth } from './auth';
import AppLayout from './components/AppLayout';
import Login from './pages/Login';
import Files from './pages/Files';
import Shares from './pages/Shares';
import ReceivedShares from './pages/ReceivedShares';
import Recycle from './pages/Recycle';
import PublicShare from './pages/PublicShare';
import Overview from './pages/admin/Overview';
import Users from './pages/admin/Users';
import DepartmentFiles from './pages/admin/DepartmentFiles';
import ShareApprovals from './pages/admin/ShareApprovals';
import Policies from './pages/admin/Policies';
import Audit from './pages/admin/Audit';
import Settings from './pages/admin/Settings';
import Feedback from './pages/Feedback';
import FeedbackAdmin from './pages/admin/Feedback';

/** 首页按角色分流：系统管理员进入管理概览，外部协作进入「分享给我的」，其余进入个人文件 */
function Home() {
  const { session } = useAuth();
  if (session?.user.role === 'R1') return <Navigate to="/admin" replace />;
  if (session?.user.role === 'R4') return <Navigate to="/received" replace />;
  return <Files />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {/* 外链分享页无需登录，独立于主布局 */}
      <Route path="/s/:token" element={<PublicShare />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Home />} />
        <Route
          path="received"
          element={
            <RequireRole roles={['R2', 'R3', 'R4']}>
              <ReceivedShares />
            </RequireRole>
          }
        />
        <Route
          path="shares"
          element={
            <RequireRole roles={['R2', 'R3']}>
              <Shares />
            </RequireRole>
          }
        />
        <Route
          path="recycle"
          element={
            <RequireRole roles={['R2', 'R3']}>
              <Recycle />
            </RequireRole>
          }
        />
        {/* 意见反馈：非系统管理员提交，系统管理员汇总处理 */}
        <Route
          path="feedback"
          element={
            <RequireRole roles={['R2', 'R3', 'R4']}>
              <Feedback />
            </RequireRole>
          }
        />
        <Route
          path="admin/feedback"
          element={
            <RequireRole roles={['R1']}>
              <FeedbackAdmin />
            </RequireRole>
          }
        />
        {/* 管理端路由：R1/R2 可访问概览、用户与日志；用户组/策略/设置仅 R1 */}
        <Route
          path="admin"
          element={
            <RequireRole roles={['R1', 'R2']}>
              <Overview />
            </RequireRole>
          }
        />
        <Route
          path="admin/users"
          element={
            <RequireRole roles={['R1', 'R2']}>
              <Users />
            </RequireRole>
          }
        />
        <Route
          path="admin/dept-files"
          element={
            <RequireRole roles={['R2']}>
              <DepartmentFiles />
            </RequireRole>
          }
        />
        <Route
          path="admin/share-approvals"
          element={
            <RequireRole roles={['R2']}>
              <ShareApprovals />
            </RequireRole>
          }
        />
        <Route
          path="admin/policies"
          element={
            <RequireRole roles={['R1']}>
              <Policies />
            </RequireRole>
          }
        />
        <Route
          path="admin/audit"
          element={
            <RequireRole roles={['R1', 'R2']}>
              <Audit />
            </RequireRole>
          }
        />
        <Route
          path="admin/settings"
          element={
            <RequireRole roles={['R1']}>
              <Settings />
            </RequireRole>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
