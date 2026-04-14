import React, { Suspense, lazy } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { getPBCSDK } from '@pbc/sdk';

const RegisterForm = lazy(() => import('auth_ui/RegisterForm'));

const RegisterPage: React.FC = () => {
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSuccess = (data: { token: string; user: { id: string; email: string; name: string; role: string } }) => {
    login(data.token, data.user as any);
    getPBCSDK().setToken(data.token);
    navigate('/');
  };

  return (
    <div style={{ paddingTop: '60px' }}>
      <Suspense fallback={<div style={{ textAlign: 'center', color: '#71717a' }}>Loading...</div>}>
        <RegisterForm onSuccess={handleSuccess} />
      </Suspense>
      <p style={{ textAlign: 'center', marginTop: '16px', color: '#71717a', fontSize: '0.85rem' }}>
        Already have an account? <Link to="/login" style={{ color: '#818cf8' }}>Sign In</Link>
      </p>
    </div>
  );
};

export default RegisterPage;
