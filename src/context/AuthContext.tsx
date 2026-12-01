import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppUser } from '../types/finance';
import { api } from '../services/api';
import { localStore } from '../services/localStore';

interface AuthContextValue {
  user: AppUser | null;
  token: string | null;
  loginWithName: (name: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(() => localStore.getSession()?.user ?? null);
  const [token, setToken] = useState<string | null>(() => localStore.getSession()?.token ?? null);

  useEffect(() => {
    const handleUnauth = () => {
      setUser(null);
      setToken(null);
    };
    window.addEventListener('arthapilot:unauthorized', handleUnauth);
    return () => window.removeEventListener('arthapilot:unauthorized', handleUnauth);
  }, []);

  const loginWithName = async (name: string) => {
    const res = await api.loginWithName(name);
    localStore.setSession({ token: res.access_token, user: res.user });
    setUser(res.user);
    setToken(res.access_token);
  };

  const logout = () => {
    localStore.clearSession();
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loginWithName, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
