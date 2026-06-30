import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';

const ProtectedRoute = () => {
  const user = useAuthStore((state: any) => state.user);
  const isCheckingAuth = useAuthStore((state: any) => state.isCheckingAuth);

  if (isCheckingAuth) {
    return <div className="min-h-screen flex items-center justify-center font-bold text-xl">Verifying Session...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
