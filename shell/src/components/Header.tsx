import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { getPBCSDK } from '@pbc/sdk';

const Header: React.FC = () => {
  const { user, logout } = useAuthStore();
  const totalItems = useCartStore((s) => s.totalItems());
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    getPBCSDK().setToken(null);
    navigate('/');
  };

  return (
    <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 24px', background: '#18181b', borderBottom: '1px solid #27272a' }}>
      <Link to="/" style={{ textDecoration: 'none' }}>
        <span style={{ fontSize: '1.2rem', fontWeight: 700, background: 'linear-gradient(135deg,#818cf8,#c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          PBC Shop
        </span>
      </Link>

      <nav style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Link to="/" style={linkStyle}>Products</Link>

        {user ? (
          <>
            {user.role === 'admin' && <Link to="/admin/orders" style={linkStyle}>Admin</Link>}
            <Link to="/orders" style={linkStyle}>My Orders</Link>
            <Link to="/cart" style={{ ...linkStyle, position: 'relative' }}>
              Cart
              {totalItems > 0 && (
                <span style={{ position: 'absolute', top: '-8px', right: '-12px', background: '#6366f1', color: '#fff', borderRadius: '50%', width: '18px', height: '18px', fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                  {totalItems}
                </span>
              )}
            </Link>
            <span style={{ color: '#a1a1aa', fontSize: '0.8rem' }}>{user.name}</span>
            <button onClick={handleLogout} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid #3f3f46', borderRadius: '6px', color: '#a1a1aa', fontSize: '0.8rem', cursor: 'pointer' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={linkStyle}>Login</Link>
            <Link to="/register" style={{ padding: '6px 14px', background: '#6366f1', borderRadius: '6px', color: '#fff', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>
              Register
            </Link>
          </>
        )}
      </nav>
    </header>
  );
};

const linkStyle: React.CSSProperties = { color: '#d4d4d8', textDecoration: 'none', fontSize: '0.85rem' };

export default Header;
