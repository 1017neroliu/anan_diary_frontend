import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from '../utils/storage';
import type { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateUserRole: (role: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // 初始化：检查是否已登录
  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = storage.getToken();
        const email = storage.getEmail();
        const userId = storage.getUserId();

        if (token && email) {
          setUser({
            id: userId || 0,
            email,
            role: '爸爸', // 默认角色
          });
        }
      } catch (error) {
        console.error('Failed to init auth:', error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // 登录
  const login = async (email: string, password: string) => {
    const response = await fetch('http://localhost:8080/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (data.code === 200) {
      // 保存token
      storage.setToken(data.data.token);
      storage.setUserId(data.data.user_id);
      storage.setEmail(data.data.email);

      setUser({
        id: data.data.user_id,
        email: data.data.email,
        name: data.data.name || '',
        role: data.data.role || '爸爸',
      });
    } else {
      throw new Error(data.message);
    }
  };

  // 退出登录
  const logout = () => {
    storage.removeToken();
    storage.removeUserId();
    storage.removeEmail();
    setUser(null);
  };

  // 刷新用户信息
  const refreshUser = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${storage.getToken()}`,
        },
      });

      const data = await response.json();
      if (data.code === 200) {
        setUser({
          id: data.data.id,
          email: data.data.email,
          name: data.data.name || '',
          role: data.data.role || '爸爸',
        });
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  // 更新用户角色
  const updateUserRole = (role: string) => {
    setUser((prev) => prev ? { ...prev, role } : null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser, updateUserRole }}>
      {children}
    </AuthContext.Provider>
  );
};

// 使用AuthContext的Hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// 导航辅助Hook
export const useAuthNavigate = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLoginSuccess = async () => {
    navigate('/timeline');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return { handleLoginSuccess, handleLogout };
};
