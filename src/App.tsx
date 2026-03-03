import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, NavigateFunction } from 'react-router-dom';
import { Layout, Menu, Dropdown, Space, Tag, Spin } from 'antd';
import {
  HomeOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { AuthProvider, useAuth, useAuthNavigate } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BabyProfilePage from './pages/BabyProfilePage';
import TimelinePage from './pages/TimelinePage';
import './App.css';

const { Header, Content } = Layout;

// 路由守卫：保护需要登录的路由
const PrivateRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // 加载中显示加载动画
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
      }}>
        <Spin size="large" />
      </div>
    );
  }

  // 未登录则重定向到登录页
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
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
      }}>
        <Spin size="large" />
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div>
            <div style={{ fontWeight: 500 }}>{user?.name || user?.email || '用户'}</div>
            <Tag color="blue">
              {user?.role || '爸爸'}
            </Tag>
          </div>
        </div>
      ),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: () => {
        handleLogout();
      },
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: 'white', padding: '0 24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '64px' }}>
          <div className="logo">
            <span className="logo-icon">👶</span>
            <span className="logo-text">宝宝时光轴</span>
          </div>

          <Menu
            theme="light"
            mode="horizontal"
            selectedKeys={[selectedKey]}
            items={menuItems}
            style={{ border: 'none', minWidth: '200px' }}
          />

          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Space style={{ cursor: 'pointer', alignItems: 'center', gap: '8px' }}>
              <UserOutlined style={{ color: '#667eea', fontSize: '18px' }} />
              <span style={{ color: '#666', fontWeight: '500' }}>{user?.email || '用户'}</span>
            </Space>
          </Dropdown>
        </div>
      </Header>

      <Content style={{ padding: '24px', background: '#f5f5f5' }}>
        {children}
      </Content>
    </Layout>
  );
};

// 主应用组件
const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          {/* 需要登录的路由 */}
          <Route path="/baby-profile" element={<PrivateRoute><BabyProfilePage /></PrivateRoute>} />
          <Route path="/timeline" element={<PrivateRoute><AppLayout><TimelinePage /></AppLayout></PrivateRoute>} />
          <Route path="/" element={<Navigate to="/timeline" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
