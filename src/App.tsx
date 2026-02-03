import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout, Menu, Dropdown, Space, Tag } from 'antd';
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

// 布局组件
const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  const { handleLogout } = useAuthNavigate();
  const [selectedKey, setSelectedKey] = useState('timeline');

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
      }}>
        <span style={{ color: '#667eea' }}>加载中...</span>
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
            <div style={{ fontWeight: 500 }}>{user?.email || '用户'}</div>
            <Tag color={user?.role === 'parent' ? 'blue' : 'purple'}>
              {user?.role === 'parent' ? '宝宝爸妈' : '祖辈'}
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
          <Route path="/baby-profile" element={<BabyProfilePage />} />
          <Route path="/timeline" element={<AppLayout><TimelinePage /></AppLayout>} />
          <Route path="/" element={<Navigate to="/timeline" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
