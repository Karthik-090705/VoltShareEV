import React, { createContext, useContext, useState, useEffect } from 'react';
import { mobileApi, getStoredToken, clearStoredToken } from '../services/api';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'BORROWER' | 'CHARGER_GIVER' | 'SUPER_ADMIN';
  activeRole?: 'BORROWER' | 'CHARGER_GIVER' | 'SUPER_ADMIN';
  roles?: ('BORROWER' | 'CHARGER_GIVER' | 'SUPER_ADMIN')[];
  phoneNumber?: string;
  avatarUrl?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: string, phone?: string) => Promise<void>;
  logout: () => void;
  switchRole: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as any);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const token = getStoredToken();
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      const res = await Promise.race([
        mobileApi.getMe(),
        new Promise<any>((_, reject) => setTimeout(() => reject(new Error('timeout')), 2500)),
      ]);
      if (res && res.success && res.user) {
        setUser(res.user);
      } else {
        clearStoredToken();
        setUser(null);
      }
    } catch (err) {
      clearStoredToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await mobileApi.login(email, password);
    setUser(res.user);
  };

  const register = async (name: string, email: string, password: string, role: string, phone?: string) => {
    const res = await mobileApi.register(name, email, password, role, phone);
    setUser(res.user);
  };

  const logout = () => {
    clearStoredToken();
    setUser(null);
  };

  const switchRole = async () => {
    try {
      const res = await mobileApi.switchRole();
      if (res.success && res.user) {
        setUser(res.user);
      }
    } catch (err) {
      alert('Failed to switch role');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        switchRole,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
