import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.tsx';
import type { UserRole } from '../types/index.ts';

export const RequireAuth: React.FC<{ role?: UserRole; children: React.ReactNode }> = ({ role, children }) => {
  const { session } = useAuth();
  const location = useLocation();

  if (!session) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }

  if (role && session.user.role !== role) {
    return <Navigate to={`/access-denied?required=${role}`} replace />;
  }

  return <>{children}</>;
};

export const RedirectIfAuthed: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session } = useAuth();
  if (session) {
    const dest = session.user.role === 'FREELANCER' ? '/f' : session.user.role === 'CUSTOMER' ? '/c' : '/admin';
    return <Navigate to={dest} replace />;
  }
  return <>{children}</>;
};
