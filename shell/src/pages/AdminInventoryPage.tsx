import React, { Suspense, lazy } from 'react';

const InventoryPanel = lazy(() => import('inventory_ui/InventoryPanel'));

const AdminInventoryPage: React.FC = () => (
  <div>
    <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px', color: '#e4e4e7' }}>Inventory Management</h2>
    <Suspense fallback={<div style={{ color: '#71717a' }}>Loading...</div>}>
      <InventoryPanel />
    </Suspense>
  </div>
);

export default AdminInventoryPage;
