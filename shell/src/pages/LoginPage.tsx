import React, { Suspense, lazy } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { getPBCSDK } from '@pbc/sdk';

const LoginForm = lazy(() => import('auth_ui/LoginForm'));

const LoginPage: React.FC = () => {
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSuccess = (data: { token: string; user: { id: string; email: string; name: string; role: string } }) => {
    login(data.token, data.user as any);
    getPBCSDK().setToken(data.token);
    navigate(data.user.role === 'admin' ? '/admin/orders' : '/');
  };

  return (
    <div style={{ paddingTop: '60px' }}>
      <Suspense fallback={<div style={{ textAlign: 'center', color: '#71717a' }}>Loading...</div>}>
        <LoginForm onSuccess={handleSuccess} />
      </Suspense>
      <p style={{ textAlign: 'center', marginTop: '16px', color: '#71717a', fontSize: '0.85rem' }}>
        Don't have an account? <Link to="/register" style={{ color: '#818cf8' }}>Register</Link>
      </p>
    </div>
  );
};

export default LoginPage;
