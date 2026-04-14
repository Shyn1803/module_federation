import React, { Suspense, lazy } from 'react';

const UserOrderHistory = lazy(() => import('order_ui/UserOrderHistory'));

const OrdersPage: React.FC = () => (
  <div>
    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px', color: '#e4e4e7' }}>My Orders</h1>
    <Suspense fallback={<div style={{ color: '#71717a' }}>Loading orders...</div>}>
      <UserOrderHistory />
    </Suspense>
  </div>
);

export default OrdersPage;
