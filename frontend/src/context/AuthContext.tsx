import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import * as authApi from '../api/auth';
import { UNAUTHORIZED_EVENT, getStoredToken, setStoredToken } from '../api/client';
import { AuthContext } from './auth-context';
import type { AuthContextValue, AuthUser } from './auth-context';

const USER_STORAGE_KEY = 'taskflow.user';

function readStoredUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    if (getStoredToken()) {
      setUser(readStoredUser());
    }
    setIsInitializing(false);

    const handleUnauthorized = () => {
      setUser(null);
      localStorage.removeItem(USER_STORAGE_KEY);
    };

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  const applySession = (response: { token: string; userId: number; email: string; fullName: string }) => {
    setStoredToken(response.token);
    const authUser: AuthUser = { userId: response.userId, email: response.email, fullName: response.fullName };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authUser));
    setUser(authUser);
  };

  const login = async (email: string, password: string) => {
    const response = await authApi.login({ email, password });
    applySession(response);
  };

  const register = async (fullName: string, email: string, password: string) => {
    const response = await authApi.register({ fullName, email, password });
    applySession(response);
  };

  const logout = () => {
    setStoredToken(null);
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  };

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: user !== null, isInitializing, login, register, logout }),
    [user, isInitializing],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
