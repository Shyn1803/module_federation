import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';

const MainLayout: React.FC = () => (
  <div style={{ minHeight: '100vh', background: '#0f1117', color: '#e4e4e7' }}>
    <Header />
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      <Outlet />
    </main>
  </div>
);

export default MainLayout;
