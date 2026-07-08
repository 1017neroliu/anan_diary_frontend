import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { setBabyId, clearBabyId } from '../services/baby-storage';
import { authAPI } from '../services/auth.api';
import { getToken, getEmail, getUserId, setToken, setUserId, setEmail, clearAuth } from '../services/token';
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
        const token = getToken();
        const email = getEmail();
        const userId = getUserId();

        if (token && email) {
          setUser({
            id: userId || 0,
            email,
            role: '爸爸', // 默认角色，立即刷新以获取真实角色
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
    const res = await authAPI.login({ email, password });
    const data = res.data;
    if (data.code === 200 && data.data) {
      const loginData = data.data;

      // 保存认证凭据到 localStorage
      setToken(loginData.token);
      setUserId(loginData.user_id);
      setEmail(loginData.email);

      // 保存 baby_id（从登录接口获取）
      if (loginData.baby_id) {
        setBabyId(loginData.baby_id);
      } else {
        clearBabyId();
      }

      setUser({
        id: loginData.user_id,
        email: loginData.email,
        role: (loginData.role as User['role']) || '爸爸',
        baby_id: loginData.baby_id ?? null,
      });
    } else {
      throw new Error(data.message);
    }
  };

  // 退出登录
  const logout = () => {
    clearAuth();
    clearBabyId();
    setUser(null);
    navigate('/login');
  };

  // 刷新用户信息 - 使用 useCallback 保持引用稳定
  const refreshUser = useCallback(async () => {
    try {
      const res = await authAPI.getCurrentUser();
      const data = res.data;
      if (data.code === 200 && data.data) {
        setUser({
          id: data.data.id,
          email: data.data.email,
          role: (data.data.role as User['role']) || '爸爸',
        });
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  }, []);

  // 更新用户角色
  const updateUserRole = (role: string) => {
    setUser((prev) => prev ? { ...prev, role: role as User['role'] } : null);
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