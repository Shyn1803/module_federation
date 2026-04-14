import React, { Suspense, lazy } from 'react';

const AdminOrderManager = lazy(() => import('order_ui/AdminOrderManager'));

const AdminOrdersPage: React.FC = () => (
  <div>
    <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px', color: '#e4e4e7' }}>Order Management</h2>
    <Suspense fallback={<div style={{ color: '#71717a' }}>Loading...</div>}>
      <AdminOrderManager />
    </Suspense>
  </div>
);

export default AdminOrdersPage;
