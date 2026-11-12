import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, DatePicker, Button, message } from 'antd';
import dayjs from 'dayjs';
import type { Baby } from '../types';
import { babyAPI } from '../services/baby.api';

interface EditBabyModalProps {
  open: boolean;
  baby: Baby | null;
  onCancel: () => void;
  /** 保存成功后回调，参数为更新后的宝宝（直接用 PUT 响应刷新，无需二次请求） */
  onSuccess: (baby: Baby) => void;
}

/**
 * 编辑宝宝档案（昵称、出生日期）弹窗。
 * 出生证编号是身份键兼加入凭据，不提供编辑。
 */
const EditBabyModal: React.FC<EditBabyModalProps> = ({
  open,
  baby,
  onCancel,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  // Form 实例随 Modal 复用，每次打开必须按当前宝宝重设表单值
  useEffect(() => {
    if (open && baby) {
      form.setFieldsValue({
        name: baby.name,
        birth_date: baby.birth_date ? dayjs(baby.birth_date) : undefined,
      });
    }
  }, [open, baby, form]);

  const onFinish = async (values: any) => {
    if (!baby) return;
    setSubmitting(true);
    try {
      const res = await babyAPI.update(baby.id, {
        name: values.name,
        birth_date: values.birth_date.format('YYYY-MM-DD'),
      });

      const data = res.data;
      if (data.code === 200 && data.data) {
        message.success('保存成功');
        onSuccess(data.data);
      } else {
        message.error(data.message || '保存失败，请重试');
      }
    } catch (error: any) {
      message.error(error.message || '保存失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="编辑宝宝资料"
      open={open}
      onCancel={onCancel}
      width={480}
      footer={[
        <Button key="cancel" onClick={onCancel} size="large">
          取消
        </Button>,
        <Button
          key="submit"
          type="primary"
          size="large"
          loading={submitting}
          onClick={() => form.submit()}
        >
          保存
        </Button>,
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        autoComplete="off"
      >
        <Form.Item
          label="宝宝昵称"
          name="name"
          rules={[{ required: true, message: '请输入宝宝昵称' }]}
        >
          <Input placeholder="宝宝的小名" maxLength={100} />
        </Form.Item>

        <Form.Item
          label="出生日期"
          name="birth_date"
          rules={[{ required: true, message: '请选择出生日期' }]}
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
      </Form>
    </Modal>
  );
};

export default EditBabyModal;
