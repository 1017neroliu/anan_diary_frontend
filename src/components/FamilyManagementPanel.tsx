import React, { useState, useEffect } from 'react';
import { Card, Tabs, Badge, Space } from 'antd';
import {
  QrcodeOutlined,
  UserAddOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { babyAPI } from '../services/baby.api';
import { getUserId } from '../services/token';
import InviteCodePanel from './InviteCodePanel';
import ApprovalPanel from './ApprovalPanel';
import './FamilyManagementPanel.css';

interface FamilyManagementPanelProps {
  babyId: number;
}

const FamilyManagementPanel: React.FC<FamilyManagementPanelProps> = ({ babyId }) => {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('invite');

  // 检查是否是管理员（创建者）
  useEffect(() => {
    const checkAdmin = async () => {
      if (!babyId) return;
      try {
        const userId = getUserId();
        const res = await babyAPI.getById(babyId);
        const data = res.data;
        if (data.code === 200 && data.data) {
          const isCreator = data.data.user_id === (userId || 0);
          setIsAdmin(isCreator);
        }
      } catch (error) {
        console.error('Failed to check admin:', error);
      }
    };

    checkAdmin();
  }, [babyId, user?.id]);

  const tabItems = [
    {
      key: 'invite',
      label: (
        <Space>
          <QrcodeOutlined />
          <span>邀请码</span>
        </Space>
      ),
      children: <InviteCodePanel babyId={babyId} isAdmin={isAdmin} />,
    },
    {
      key: 'approval',
      label: (
        <Space>
          <UserAddOutlined />
          <span>审批管理</span>
          <Badge size="small" count={0} style={{ backgroundColor: '#52c41a' }} />
        </Space>
      ),
      children: <ApprovalPanel babyId={babyId} isAdmin={isAdmin} />,
    },
  ];

  return (
    <Card
      className="family-management-panel"
      title={
        <Space>
          <TeamOutlined />
          <span>家庭管理</span>
        </Space>
      }
      size="small"
    >
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={tabItems}
        size="large"
      />
    </Card>
  );
};

export default FamilyManagementPanel;
