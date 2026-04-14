import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import Header from './Header';

const AdminLayout: React.FC = () => (
  <div style={{ minHeight: '100vh', background: '#0f1117', color: '#e4e4e7' }}>
    <Header />
    <div style={{ display: 'flex' }}>
      <aside style={{ width: '220px', minHeight: 'calc(100vh - 50px)', background: '#18181b', borderRight: '1px solid #27272a', padding: '20px 0' }}>
        <div style={{ padding: '0 16px', marginBottom: '20px' }}>
          <span style={{ fontSize: '0.75rem', color: '#71717a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Admin Panel</span>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <SidebarLink to="/admin/orders">Orders</SidebarLink>
          <SidebarLink to="/admin/inventory">Inventory</SidebarLink>
          <SidebarLink to="/admin/users">Users</SidebarLink>
        </nav>
      </aside>
      <main style={{ flex: 1, padding: '24px', maxWidth: 'calc(100% - 220px)' }}>
        <Outlet />
      </main>
    </div>
  </div>
);

const SidebarLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
  <NavLink
    to={to}
    style={({ isActive }) => ({
      display: 'block',
      padding: '10px 20px',
      color: isActive ? '#a5b4fc' : '#a1a1aa',
      background: isActive ? '#1e1b4b' : 'transparent',
      textDecoration: 'none',
      fontSize: '0.85rem',
      fontWeight: isActive ? 600 : 400,
      borderLeft: isActive ? '3px solid #6366f1' : '3px solid transparent',
    })}
  >
    {children}
  </NavLink>
);

export default AdminLayout;
