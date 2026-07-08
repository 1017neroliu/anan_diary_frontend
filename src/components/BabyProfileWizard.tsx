import React, { useState } from 'react';
import { Form, Input, DatePicker, Button, message } from 'antd';
import { UserOutlined, GiftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { babyAPI } from '../services/baby.api';
import './BabyProfileWizard.css';

const { TextArea } = Input;

interface BabyProfileWizardProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface BabyFormValues {
  name: string;
  birthDate: any;
  babyId: string;
  description?: string;
}

const BabyProfileWizard: React.FC<BabyProfileWizardProps> = ({ onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [form] = Form.useForm<BabyFormValues>();

  const onFinish = async (values: BabyFormValues) => {
    setLoading(true);
    try {
      const response = await babyAPI.create({
        name: values.name,
        birth_date: values.birthDate.format('YYYY-MM-DD'),
        baby_id: values.babyId.trim(),
      });

      if (response.data.code === 200) {
        message.success('宝宝档案创建成功！');
        if (onSuccess) {
          onSuccess();
        } else {
          navigate('/timeline');
        }
      }
    } catch (error: any) {
      message.error(error.message || '创建失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wizard-container">
      <div className="wizard-card">
        <div className="wizard-header">
          <h2>创建宝宝档案</h2>
          <p>第一步：填写宝宝基本信息</p>
        </div>

        <Form
          form={form}
          onFinish={onFinish}
          layout="vertical"
          autoComplete="off"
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
            />
          </Form.Item>

          <Form.Item
            label="出生日期"
            name="birthDate"
            rules={[
              { required: true, message: '请选择出生日期' },
            ]}
          >
            <DatePicker
              style={{ width: '100%' }}
              size="large"
              placeholder="选择出生日期"
              disabledDate={(current) => {
                // 不能选择未来日期
                return current && current.isAfter(dayjs());
              }}
            />
          </Form.Item>

          <Form.Item
            label="出生证编号（唯一）"
            name="babyId"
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

          {onCancel && (
            <Form.Item>
              <Button
                onClick={onCancel}
                block
                size="large"
              >
                取消
              </Button>
            </Form.Item>
          )}
        </Form>

        <div className="wizard-tips">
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

export default BabyProfileWizard;
