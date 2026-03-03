import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from '../utils/storage';
import { getApiBaseUrl } from '../utils/config';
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
  const navigate = useNavigate();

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
          // 立即刷新用户信息获取真实角色
          await refreshUser();
        }
      } catch (error) {
        console.error('Failed to init auth:', error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 登录
  const login = async (email: string, password: string) => {
    const response = await fetch(`${getApiBaseUrl()}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    console.log('AuthContext login - data:', data);

    if (data.code === 200) {
      // 保存token
      storage.setToken(data.data.token);
      storage.setUserId(data.data.user_id);
      storage.setEmail(data.data.email);

      // 保存baby_id（从登录接口获取）
      if (data.data.baby_id) {
        storage.setBabyId(data.data.baby_id);
        console.log('AuthContext login - saved baby_id:', data.data.baby_id, 'stored:', localStorage.getItem('baby_id'));
      } else {
        console.log('AuthContext login - no baby_id');
        storage.clearBabyId();
      }

      setUser({
        id: data.data.user_id,
        email: data.data.email,
        name: data.data.name || '',
        role: data.data.role || '爸爸',
        baby_id: data.data.baby_id || null,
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
    storage.clearBabyId();
    setUser(null);
    navigate('/login');
  };

  // 刷新用户信息 - 使用 useCallback 保持引用稳定
  const refreshUser = useCallback(async () => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/auth/me`, {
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
  }, []);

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
