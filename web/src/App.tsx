import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { RequireAuth, RequireRole } from './auth';
import AppLayout from './components/AppLayout';
import Login from './pages/Login';
import Files from './pages/Files';
import Shares from './pages/Shares';
import Recycle from './pages/Recycle';
import PublicShare from './pages/PublicShare';
import Overview from './pages/admin/Overview';
import Users from './pages/admin/Users';
import DepartmentFiles from './pages/admin/DepartmentFiles';
import Policies from './pages/admin/Policies';
import Audit from './pages/admin/Audit';
import Settings from './pages/admin/Settings';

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
        <Route index element={<Files />} />
        <Route path="shares" element={<Shares />} />
        <Route path="recycle" element={<Recycle />} />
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
            <RequireRole roles={['R1', 'R2']}>
              <DepartmentFiles />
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
