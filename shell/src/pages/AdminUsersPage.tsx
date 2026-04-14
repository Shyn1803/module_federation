import React, { Suspense, lazy } from 'react';

const UserListPanel = lazy(() => import('auth_ui/UserListPanel'));

const AdminUsersPage: React.FC = () => (
  <div>
    <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px', color: '#e4e4e7' }}>User Management</h2>
    <Suspense fallback={<div style={{ color: '#71717a' }}>Loading...</div>}>
      <UserListPanel />
    </Suspense>
  </div>
);

export default AdminUsersPage;
