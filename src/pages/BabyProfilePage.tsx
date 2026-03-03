import React, { useState } from 'react';
import { Form, Input, DatePicker, Button, message } from 'antd';
import { GiftOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getApiBaseUrl } from '../utils/config';
import dayjs from 'dayjs';
import './BabyProfilePage.css';

const { TextArea } = Input;

interface BabyProfilePageProps {
  onCancel?: () => void;
  existingBabyId?: number;
}

const BabyProfilePage: React.FC<BabyProfilePageProps> = ({ onCancel, existingBabyId }) => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form] = Form.useForm();

  // 导航到时光轴
  const navigateToTimeline = () => {
    console.log('BabyProfilePage - navigateToTimeline called, existingBabyId:', existingBabyId);
    // 检查是否已有关联的 baby_id
    const localStorageBabyId = localStorage.getItem('baby_id');
    const hasExistingBaby = existingBabyId || localStorageBabyId;

    if (hasExistingBaby) {
      // 已经有关联的宝宝，设置标记让 TimelinePage 知道跳过获取
      console.log('BabyProfilePage - user has baby_id, skipping');
      sessionStorage.setItem('babyProfileSkipFetch', 'true');
      if (onCancel) onCancel();
      navigate('/timeline', { replace: true });
    } else {
      // 没有关联的宝宝，设置标记让 TimelinePage 显示创建弹窗
      console.log('BabyProfilePage - no baby_id, showing create dialog');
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
        form.resetFields();
        navigateToTimeline();
      } else {
        message.error(data.message);
      }
    } catch (error: any) {
      message.error(error.message || '创建失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="baby-profile-page">
      <div className="baby-profile-card">
        <div className="profile-header">
          <h1>创建宝宝档案</h1>
          <p>第一步：填写宝宝基本信息</p>
        </div>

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
              { min: 2, message: '昵称至少2个字符' },
              { max: 20, message: '昵称最多20个字符' },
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
              { min: 5, message: '出生证编号至少5个字符' },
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
      </div>
    </div>
  );
};

export default BabyProfilePage;
