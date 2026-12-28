import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService, type RegisterInput, type SessionInfo } from '../services/authService.ts';
import { useDb } from '../services/mockDb.ts';

interface AuthContextValue {
  session: SessionInfo | null;
  login: (email: string, password: string) => Promise<SessionInfo>;
  register: (input: RegisterInput) => Promise<SessionInfo>;
  logout: () => void;
  switchUser: (userId: string) => SessionInfo | null;
  refresh: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const db = useDb();
  const [session, setSession] = useState<SessionInfo | null>(() => authService.getSession());

  const refresh = useCallback(() => {
    setSession(authService.getSession());
  }, []);

  useEffect(() => {
    refresh();
  }, [db.users, db.freelancers, db.customers, refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const s = await authService.login(email, password);
    setSession(s);
    return s;
  }, []);

  const register = useCallback(
    async (input: RegisterInput) => {
      const s = await authService.register(input);
      setSession(s);
      return s;
    },
    []
  );

  const logout = useCallback(() => {
    authService.logout();
    setSession(null);
  }, []);

  const switchUser = useCallback((userId: string) => {
    const s = authService.switchUser(userId);
    setSession(s);
    return s;
  }, []);

  return (
    <AuthContext.Provider value={{ session, login, register, logout, switchUser, refresh }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
