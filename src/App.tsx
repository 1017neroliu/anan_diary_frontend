import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Menu, Dropdown, Spin } from 'antd';
import {
  HomeOutlined,
  LogoutOutlined,
  DownOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { AuthProvider, useAuth, useAuthNavigate } from './context/AuthContext';
import { BabyProvider } from './context/BabyContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BabyProfilePage from './pages/BabyProfilePage';
import TimelinePage from './pages/TimelinePage';
import './App.css';

// 路由守卫：保护需要登录的路由
const PrivateRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="full-loading">
        <Spin size="large" />
        <span className="full-loading-text">正在加载…</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// 布局组件
const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading, refreshUser } = useAuth();
  const { handleLogout } = useAuthNavigate();
  const [selectedKey, setSelectedKey] = useState('timeline');

  useEffect(() => {
    // 仅在加载状态变为 false 时刷新用户信息，避免无限循环
    if (!loading && user) {
      refreshUser();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  if (loading) {
    return (
      <div className="full-loading">
        <Spin size="large" />
        <span className="full-loading-text">正在加载…</span>
      </div>
    );
  }

  const menuItems: MenuProps['items'] = [
    {
      key: 'timeline',
      icon: <HomeOutlined />,
      label: '时光轴',
      onClick: () => setSelectedKey('timeline'),
    },
  ];

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'user-info',
      label: (
        <div className="user-info-card">
          <div className="user-info-name">{user?.name || user?.email || '用户'}</div>
          <span className="user-info-role">{user?.role || '爸爸'}</span>
        </div>
      ),
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: () => {
        handleLogout();
      },
    },
  ];

  // 取用户名首字作为头像
  const avatarLetter = (user?.name || user?.email || '用').charAt(0).toUpperCase();

  return (
    <div>
      <header className="app-header">
        <div className="app-header-inner">
          <div className="logo">
            <span className="logo-icon">👶</span>
            <span className="logo-text">宝宝时光轴</span>
          </div>

          <nav className="app-nav">
            <Menu
              theme="light"
              mode="horizontal"
              selectedKeys={[selectedKey]}
              items={menuItems}
            />
          </nav>

          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
            <div className="user-trigger">
              <span className="user-avatar">{avatarLetter}</span>
              <span className="user-name">{user?.name || user?.email || '用户'}</span>
              <DownOutlined style={{ fontSize: 10, color: 'var(--color-text-tertiary)' }} />
            </div>
          </Dropdown>
        </div>
      </header>

      <main className="app-content">{children}</main>
    </div>
  );
};

// 主应用组件
const App: React.FC = () => {
  return (
    <div className="has-playful-bg">
      {/* 童趣装饰层：星星 & 泡泡（pointer-events:none，不干扰交互） */}
      <div className="playful-stars" aria-hidden="true" />
      <div className="playful-bubbles" aria-hidden="true">
        <span /><span /><span /><span />
        <span /><span /><span /><span />
      </div>
      <BrowserRouter>
        <AuthProvider>
          <BabyProvider>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              {/* 需要登录的路由 */}
              <Route path="/baby-profile" element={<PrivateRoute><BabyProfilePage /></PrivateRoute>} />
              <Route path="/timeline" element={<PrivateRoute><AppLayout><TimelinePage /></AppLayout></PrivateRoute>} />
              <Route path="/" element={<Navigate to="/timeline" replace />} />
            </Routes>
          </BabyProvider>
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
};

export default App;
