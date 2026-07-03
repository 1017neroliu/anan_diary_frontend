import React, { useState, useEffect } from 'react';
import { Form, Input, DatePicker, Button, message, Tabs } from 'antd';
import { GiftOutlined, UserOutlined, HomeOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getApiBaseUrl } from '../utils/config';
import { storage } from '../utils/storage';
import dayjs from 'dayjs';
import JoinFamilyForm from '../components/JoinFamilyForm';
import FamilyManagementPanel from '../components/FamilyManagementPanel';
import './BabyProfilePage.css';

const { TextArea } = Input;

interface BabyProfilePageProps {
  onCancel?: () => void;
  existingBabyId?: number;
}

const BabyProfilePage: React.FC<BabyProfilePageProps> = ({ onCancel, existingBabyId }) => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('create');
  const [babyId, setBabyId] = useState<number | null>(existingBabyId || storage.getBabyId());
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form] = Form.useForm();

  // 检查是否是管理员
  useEffect(() => {
    if (babyId) {
      checkAdmin();
    }
  }, [babyId]);

  const checkAdmin = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token || !babyId) return;

      const response = await fetch(`${getApiBaseUrl()}/api/baby/${babyId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.code === 200 && data.data) {
        const isCreator = data.data.user_id === user?.id;
        // 如果不是创建者，不允许切换到管理面板 Tab
        if (!isCreator && activeTab === 'manage') {
          setActiveTab('create');
        }
      }
    } catch (error) {
      console.error('Failed to check admin:', error);
    }
  };

  // 导航到时光轴
  const navigateToTimeline = () => {
    const localStorageBabyId = storage.getBabyId();
    const hasExistingBaby = existingBabyId || localStorageBabyId;

    if (hasExistingBaby) {
      sessionStorage.setItem('babyProfileSkipFetch', 'true');
      if (onCancel) onCancel();
      navigate('/timeline', { replace: true });
    } else {
      sessionStorage.setItem('babyProfileCreated', 'true');
      if (onCancel) onCancel();
      navigate('/timeline', { replace: true });
    }
  };

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${getApiBaseUrl()}/api/baby`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: values.name,
          birth_date: values.birth_date,
          baby_id: values.baby_id,
          user_email: user?.email,
          user_name: user?.name,
          user_role: user?.role,
        }),
      });

      const data = await response.json();

      if (data.code === 200) {
        message.success('宝宝档案创建成功！');
        if (data.data?.id) {
          storage.setBabyId(data.data.id);
          setBabyId(data.data.id);
          // 创建成功后切换到管理面板
          setActiveTab('manage');
        }
        form.resetFields();
      } else {
        message.error(data.message);
      }
    } catch (error: any) {
      message.error(error.message || '创建失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 处理加入家庭成功
  const handleJoinSuccess = () => {
    sessionStorage.setItem('babyProfileSkipFetch', 'true');
    if (onCancel) onCancel();
    navigate('/timeline', { replace: true });
  };

  // Tab 配置
  const tabItems = [
    {
      key: 'create',
      label: (
        <span>
          <GiftOutlined />
          创建档案
        </span>
      ),
      children: (
        <>
          <Form
            form={form}
            onFinish={onFinish}
            autoComplete="off"
            size="large"
            layout="vertical"
          >
            <Form.Item
              label="宝宝昵称"
              name="name"
              rules={[
                { required: true, message: '请输入宝宝昵称' },
                { min: 2, message: '昵称至少 2 个字符' },
                { max: 20, message: '昵称最多 20 个字符' },
              ]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="例如：小明、宝宝"
                size="large"
                autoComplete="off"
              />
            </Form.Item>

            <Form.Item
              label="出生日期"
              name="birth_date"
              rules={[
                { required: true, message: '请选择出生日期' },
              ]}
            >
              <DatePicker
                style={{ width: '100%' }}
                size="large"
                placeholder="选择出生日期"
                disabledDate={(current) => {
                  return current && current.isAfter(dayjs());
                }}
                format="YYYY-MM-DD"
              />
            </Form.Item>

            <Form.Item
              label="出生证编号（唯一）"
              name="baby_id"
              rules={[
                { required: true, message: '请输入出生证编号' },
                { min: 5, message: '出生证编号至少 5 个字符' },
                { pattern: /^[A-Za-z0-9]+$/, message: '只能包含字母和数字' },
              ]}
            >
              <Input
                prefix={<GiftOutlined />}
                placeholder="例如：E123456789"
                size="large"
                autoComplete="off"
              />
            </Form.Item>

            <Form.Item
              label="成长寄语（可选）"
              name="description"
            >
              <TextArea
                rows={3}
                placeholder="记录下你希望宝宝记住的话..."
                maxLength={200}
                showCount
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                size="large"
                icon={<GiftOutlined />}
              >
                创建档案
              </Button>
            </Form.Item>

            <Form.Item>
              <Button
                onClick={navigateToTimeline}
                block
                size="large"
              >
                取消
              </Button>
            </Form.Item>
          </Form>

          <div className="profile-tips">
            <h4>💡 提示</h4>
            <ul>
              <li>出生证编号用于唯一标识宝宝档案，请确保填写正确</li>
              <li>档案创建后无法修改，请确认信息无误</li>
              <li>每个账号可创建多个宝宝档案</li>
            </ul>
          </div>
        </>
      ),
    },
    {
      key: 'join',
      label: (
        <span>
          <HomeOutlined />
          加入家庭
        </span>
      ),
      children: (
        <>
          <JoinFamilyForm
            babyId={existingBabyId || babyId || 0}
            onSuccess={handleJoinSuccess}
            onCancel={onCancel}
          />
          <div className="profile-tips">
            <h4>💡 提示</h4>
            <ul>
              <li>邀请码由家庭创建者生成，格式为 INV-XXXXXXXX</li>
              <li>提交申请后，请等待家庭管理员审批</li>
              <li>审批通过后，您就可以查看和记录宝宝的成长</li>
            </ul>
          </div>
        </>
      ),
    },
    {
      key: 'manage',
      label: (
        <span>
          <SettingOutlined />
          家庭管理
        </span>
      ),
      children: babyId ? (
        <FamilyManagementPanel babyId={babyId} />
      ) : (
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <p style={{ color: '#999', marginBottom: '16px' }}>请先创建或选择宝宝档案</p>
          <Button type="primary" onClick={() => setActiveTab('create')}>
            创建档案
          </Button>
        </div>
      ),
      disabled: !babyId,
    },
  ];

  return (
    <div className="baby-profile-page">
      <div className="baby-profile-card">
        <div className="profile-header">
          <h1>宝宝档案</h1>
          <p>创建新档案、加入家庭或管理家庭成员</p>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          size="large"
          centered
          destroyInactiveTabPane
        />
      </div>
    </div>
  );
};

export default BabyProfilePage;
