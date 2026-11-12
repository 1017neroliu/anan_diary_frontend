import React, { useState } from 'react';
import { Form, Input, Button, message, Radio, DatePicker } from 'antd';
import { LockOutlined, MailOutlined, UserOutlined, GiftOutlined, SmileOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/auth.api';
import { ROLE_OPTIONS } from '../types';
import { setBabyId } from '../services/baby-storage';
import { setToken, setUserId, setEmail } from '../services/token';
import '../components/LoginForm.css';
import './RegisterPage.css';

const RegisterPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const res = await authAPI.register({
        email: values.email,
        password: values.password,
        role: values.role,
        name: values.name,
        baby_id: values.baby_id,
        baby_name: values.baby_name,
        // DatePicker 值是 dayjs 对象，必须显式格式化后再提交
        birth_date: values.birth_date ? values.birth_date.format('YYYY-MM-DD') : undefined,
      });

      const data = res.data;

      if (data.code === 200) {
        message.success(data.message || '注册成功！');
        // 保存认证凭据与 baby_id，注册后无需再次登录即可进入应用
        if (data.data?.token) {
          setToken(data.data.token);
          setUserId(data.data.user_id);
          setEmail(data.data.email);
        }
        if (data.data?.baby_id) {
          setBabyId(data.data.baby_id);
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
          <div className="auth-logo">👶</div>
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
              { min: 2, message: '姓名至少 2 个字符' },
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
              { min: 6, message: '密码至少 6 位' },
              {
                pattern: /^(?=.*[a-zA-Z])(?=.*\d).+$/,
                message: '密码必须包含字母和数字',
              },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="密码（至少 6 位，需包含字母和数字）"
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
              { min: 5, message: '出生证编号至少 5 个字符' },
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
            label="宝宝昵称"
            name="baby_name"
            extra="首次为宝宝建档必填；若家人已用此出生证编号注册，可留空"
          >
            <Input
              prefix={<SmileOutlined />}
              placeholder="宝宝的小名，例如：小土豆"
            />
          </Form.Item>

          <Form.Item
            label="宝宝出生日期"
            name="birth_date"
            extra="首次为宝宝建档必填；若家人已用此出生证编号注册，可留空"
          >
            <DatePicker
              style={{ width: '100%' }}
              placeholder="选择出生日期"
              disabledDate={(current) => {
                // 不能选择未来日期
                return current && current.isAfter(dayjs());
              }}
            />
          </Form.Item>

          <Form.Item
            label="您的角色"
            name="role"
            rules={[{ required: true, message: '请选择您的角色' }]}
          >
            <Radio.Group className="auth-role-group">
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
