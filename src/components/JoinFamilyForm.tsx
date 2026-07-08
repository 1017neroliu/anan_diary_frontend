import React, { useState } from 'react';
import { Form, Input, Select, Button, message, Card, Typography, Space } from 'antd';
import { UserAddOutlined, GiftOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { invitationAPI } from '../services/invitation.api';
import { ROLE_OPTIONS } from '../types';
import './JoinFamilyForm.css';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

interface JoinFamilyFormProps {
  babyId: number;
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface FormData {
  code: string;
  role: string;
  name: string;
  reason: string;
}

const JoinFamilyForm: React.FC<JoinFamilyFormProps> = ({ babyId, onSuccess, onCancel }) => {
  const [form] = Form.useForm<FormData>();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const onFinish = async (values: FormData) => {
    setLoading(true);
    try {
      const res = await invitationAPI.join({
        baby_id: babyId,
        code: values.code.toUpperCase().trim(),
        role: values.role as import('../types').Role,
        name: values.name,
        reason: values.reason,
      });

      if (res.data.code === 200) {
        setSubmitted(true);
        message.success('申请已提交，请等待管理员审批');
        onSuccess?.();
      }
    } catch (error: any) {
      message.error(error.message || '申请失败，请检查邀请码是否正确');
    } finally {
      setLoading(false);
    }
  };

  // 验证邀请码格式
  const validateInviteCode = (_: any, value: string) => {
    if (!value || !value.trim()) {
      return Promise.reject(new Error('请输入邀请码'));
    }
    if (!/^[A-Za-z0-9-]+$/.test(value.trim())) {
      return Promise.reject(new Error('邀请码格式不正确'));
    }
    return Promise.resolve();
  };

  if (submitted) {
    return (
      <Card className="join-family-form submit-success">
        <div className="success-content">
          <CheckCircleOutlined style={{ fontSize: 48, color: '#52c41a', marginBottom: 16 }} />
          <Title level={4}>申请已提交</Title>
          <Paragraph type="secondary">
            您的申请已提交成功，请等待家庭管理员审批。
            <br />
            审批结果将通过系统通知告知您。
          </Paragraph>
          {onCancel && (
            <Button type="primary" onClick={onCancel}>
              关闭
            </Button>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card
      className="join-family-form"
      title={
        <Space>
          <UserAddOutlined />
          <span>加入家庭</span>
        </Space>
      }
    >
      <div className="form-content">
        <Paragraph type="secondary" className="form-description">
          请输入邀请码并填写您的信息，申请加入这个家庭。
        </Paragraph>

        <Form
          form={form}
          onFinish={onFinish}
          layout="vertical"
          autoComplete="off"
        >
          <Form.Item
            label="邀请码"
            name="code"
            rules={[{ validator: validateInviteCode }]}
          >
            <Input
              prefix={<GiftOutlined />}
              placeholder="请输入邀请码，例如：INV-XXXXXXXX"
              size="large"
              autoComplete="off"
              style={{ fontFamily: 'Courier New, monospace', letterSpacing: '1px' }}
            />
          </Form.Item>

          <Form.Item
            label="您的姓名"
            name="name"
            rules={[
              { required: true, message: '请输入您的姓名' },
              { min: 2, message: '姓名至少 2 个字符' },
              { max: 20, message: '姓名最多 20 个字符' },
            ]}
          >
            <Input
              prefix={<UserAddOutlined />}
              placeholder="例如：张三"
              size="large"
              autoComplete="off"
            />
          </Form.Item>

          <Form.Item
            label="选择角色"
            name="role"
            rules={[{ required: true, message: '请选择您的角色' }]}
          >
            <Select
              size="large"
              placeholder="选择您在这个家庭中的角色"
              options={ROLE_OPTIONS}
            />
          </Form.Item>

          <Form.Item
            label="申请理由（可选）"
            name="reason"
          >
            <TextArea
              rows={3}
              placeholder="简单介绍一下您自己，或者说明为什么想加入这个家庭"
              maxLength={200}
              showCount
            />
          </Form.Item>

          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
              {onCancel && (
                <Button onClick={onCancel} size="large">
                  取消
                </Button>
              )}
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                size="large"
                icon={<UserAddOutlined />}
                style={{ flex: 1 }}
              >
                提交申请
              </Button>
            </Space>
          </Form.Item>
        </Form>

        <div className="form-tips">
          <Text type="secondary" style={{ fontSize: 12 }}>
            💡 提示：邀请码由家庭创建者生成，格式为 INV-XXXXXXXX。
            如果您没有邀请码，请联系家庭创建者获取。
          </Text>
        </div>
      </div>
    </Card>
  );
};

export default JoinFamilyForm;
