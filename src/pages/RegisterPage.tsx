import React, { useState } from 'react';
import { Form, Input, Button, message, Radio } from 'antd';
import { LockOutlined, MailOutlined, UserOutlined, GiftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { getApiBaseUrl } from '../utils/config';
import './RegisterPage.css';

// 角色选项
const ROLE_OPTIONS = [
  { value: '爸爸', label: '爸爸', icon: '👨' },
  { value: '妈妈', label: '妈妈', icon: '👩' },
  { value: '爷爷', label: '爷爷', icon: '👴' },
  { value: '奶奶', label: '奶奶', icon: '👵' },
  { value: '姥姥', label: '姥姥', icon: '👵' },
  { value: '姥爷', label: '姥爷', icon: '👴' },
  { value: '哥哥', label: '哥哥', icon: '👦' },
  { value: '姐姐', label: '姐姐', icon: '👧' },
];

const RegisterPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: values.email,
          password: values.password,
          role: values.role,
          name: values.name,
          baby_id: values.baby_id,
        }),
      });

      const data = await response.json();
      console.log('Register response:', data);

      if (data.code === 200) {
        message.success(data.message || '注册成功！');
        console.log('Register - data.data.baby_id:', data.data.baby_id);
        // 保存 baby_id 到 localStorage
        if (data.data.baby_id) {
          localStorage.setItem('baby_id', String(data.data.baby_id));
          console.log('Register - saved baby_id to localStorage:', localStorage.getItem('baby_id'));
        }
        navigate('/timeline', { state: { fromRegister: true } });
      } else {
        message.error(data.message);
      }
    } catch (error: any) {
      message.error(error.message || '注册失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-header">
          <h1>创建账号</h1>
          <p>加入宝宝时光轴，记录宝宝的成长</p>
        </div>

        <Form
          name="register"
          onFinish={onFinish}
          autoComplete="off"
          size="large"
          layout="vertical"
        >
          <Form.Item
            name="email"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' },
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="邮箱"
            />
          </Form.Item>

          <Form.Item
            name="name"
            rules={[
              { required: true, message: '请输入您的姓名' },
              { min: 2, message: '姓名至少2个字符' },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="您的姓名"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: '请输入密码' },
              { min: 6, message: '密码至少6位' },
              {
                pattern: /^(?=.*[a-zA-Z])(?=.*\d).+$/,
                message: '密码必须包含字母和数字',
              },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="密码（至少6位，需包含字母和数字）"
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: '请确认密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="确认密码"
            />
          </Form.Item>

          <Form.Item
            label="出生证编号"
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
              autoComplete="off"
            />
          </Form.Item>

          <Form.Item
            label="您的角色"
            name="role"
            rules={[{ required: true, message: '请选择您的角色' }]}
          >
            <Radio.Group>
              {ROLE_OPTIONS.map((option) => (
                <Radio.Button key={option.value} value={option.value}>
                  <span style={{ marginRight: '4px' }}>{option.icon}</span>
                  {option.label}
                </Radio.Button>
              ))}
            </Radio.Group>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              size="large"
            >
              注册
            </Button>
          </Form.Item>

          <div className="register-footer">
            <span>已有账号？</span>
            <a href="/login" className="register-link">
              去登录
            </a>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default RegisterPage;
