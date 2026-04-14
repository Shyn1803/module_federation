import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface Props {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
}

const ProtectedRoute: React.FC<Props> = ({ children, requiredRole }) => {
  const { user } = useAuthStore();

  if (!user) return <Navigate to="/login" replace />;
  if (requiredRole === 'admin' && user.role !== 'admin') return <Navigate to="/" replace />;

  return <>{children}</>;
};

export default ProtectedRoute;
