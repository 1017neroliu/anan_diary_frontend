import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Tag, Button, Space, message } from 'antd';
import { SendOutlined } from '@ant-design/icons';
import './RecordForm.css';

interface RecordFormProps {
  visible: boolean;
  babyId: number;
  onSuccess?: () => void;
}

const RecordForm: React.FC<RecordFormProps> = ({
  visible,
  babyId,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [babyInfo, setBabyInfo] = useState<any>(null);
  const [milestones, setMilestones] = useState<any[]>([]);

  // 获取宝宝信息
  useEffect(() => {
    if (!visible) return;

    fetchBabyInfo();
    fetchMilestones();
  }, [visible, babyId]);

  const fetchBabyInfo = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/baby/${babyId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const data = await response.json();
      if (data.code === 200) {
        setBabyInfo(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch baby info:', error);
    }
  };

  const fetchMilestones = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/milestones', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const data = await response.json();
      if (data.code === 200) {
        setMilestones(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch milestones:', error);
    }
  };

  // 计算建议的里程碑标签
  const getSuggestedTags = () => {
    if (!babyInfo || !babyInfo.birth_date) return [];
    const birthDate = new Date(babyInfo.birth_date);
    const today = new Date();
    const daysDiff = Math.floor((today.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24));

    // 检查是否匹配里程碑
    const matchedMilestones = milestones.filter(
      (m: any) => m.days_offset === daysDiff
    );

    return matchedMilestones.map((m: any) => m.name);
  };

  const onFinish = async (values: any) => {
    setSubmitting(true);
    try {
      const response = await fetch('http://localhost:8080/api/growth-record', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          baby_id: babyId,
          content: values.content,
          tags: values.tags || [],
        }),
      });

      const data = await response.json();

      if (data.code === 200) {
        message.success('记录提交成功！');
        form.resetFields();
        if (onSuccess) {
          onSuccess();
        }
      } else {
        message.error(data.message || '提交失败，请重试');
      }
    } catch (error: any) {
      message.error(error.message || '提交失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="添加成长记录"
      open={visible}
      footer={null}
      width={600}
      className="record-modal"
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        autoComplete="off"
      >
        <Form.Item label="宝宝昵称" name="name" initialValue={babyInfo?.name}>
          <Input disabled placeholder="加载中..." />
        </Form.Item>

        <Form.Item label="宝宝年龄" name="baby_age">
          <Input disabled />
        </Form.Item>

        <Form.Item
          label="成长记录"
          name="content"
          rules={[
            { required: true, message: '请输入成长记录内容' },
            { max: 1000, message: '最多1000字' },
          ]}
        >
          <Input.TextArea
            rows={6}
            placeholder="记录下今天的精彩瞬间..."
            showCount
            maxLength={1000}
          />
        </Form.Item>

        <Form.Item label="里程碑标签" name="tags" valuePropName="tags">
          <div className="milestone-tags">
            <Space wrap>
              <span className="tag-label">推荐标签：</span>
              {milestones.length > 0 ? (
                milestones.map((m: any) => (
                  <Tag
                    key={m.id}
                    color={getSuggestedTags().includes(m.name) ? 'blue' : 'default'}
                  >
                    {m.name}
                  </Tag>
                ))
              ) : (
                <span className="tag-hint">暂无数据</span>
              )}
            </Space>
          </div>
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={submitting}
            size="large"
            icon={<SendOutlined />}
            block
          >
            提交记录
          </Button>
        </Form.Item>

        <div className="form-tip">
          <span>ℹ️</span>
          <span>记录提交后不可修改，请确认内容无误</span>
        </div>
      </Form>
    </Modal>
  );
};

export default RecordForm;
