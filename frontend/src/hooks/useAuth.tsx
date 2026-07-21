import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import type { User, LoginRequest, RegisterRequest } from '../types';
import * as authApi from '../api/auth';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('cyberpass_user');
    return stored ? JSON.parse(stored) : null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('cyberpass_token');
  });

  const [isLoading, setIsLoading] = useState(false);

  const isAuthenticated = useMemo(() => !!token && !!user, [token, user]);
  const isAdmin = useMemo(() => user?.role === 'admin', [user]);

  const persistAuth = useCallback((newToken: string, newUser: User) => {
    localStorage.setItem('cyberpass_token', newToken);
    localStorage.setItem('cyberpass_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  const login = useCallback(async (data: LoginRequest) => {
    setIsLoading(true);
    try {
      const response = await authApi.login(data);
      persistAuth(response.token, response.user);
    } finally {
      setIsLoading(false);
    }
  }, [persistAuth]);

  const register = useCallback(async (data: RegisterRequest) => {
    setIsLoading(true);
    try {
      const response = await authApi.register(data);
      persistAuth(response.token, response.user);
    } finally {
      setIsLoading(false);
    }
  }, [persistAuth]);

  const logout = useCallback(() => {
    localStorage.removeItem('cyberpass_token');
    localStorage.removeItem('cyberpass_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token) return;
    try {
      const { user: freshUser } = await authApi.getMe();
      localStorage.setItem('cyberpass_user', JSON.stringify(freshUser));
      setUser(freshUser);
    } catch {
      logout();
    }
  }, [token, logout]);

  useEffect(() => {
    if (token && !user) {
      refreshUser();
    }
  }, [token, user, refreshUser]);

  const value = useMemo(() => ({
    user,
    token,
    isAuthenticated,
    isAdmin,
    isLoading,
    login,
    register,
    logout,
    refreshUser,
  }), [user, token, isAuthenticated, isAdmin, isLoading, login, register, logout, refreshUser]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
