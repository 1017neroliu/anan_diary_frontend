import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Tag, Button, Space, message, Select, Upload, Image } from 'antd';
import dayjs from 'dayjs';
import { SendOutlined, PlusOutlined } from '@ant-design/icons';
import { getApiBaseUrl } from '../utils/config';
import './RecordForm.css';

interface RecordFormProps {
  visible: boolean;
  babyId: number;
  onSuccess?: () => void;
  onClose?: () => void;
}

interface Baby {
  id: number;
  name: string;
  birth_date: string;
  baby_id: string;
}

interface MediaItem {
  type: 'image' | 'video';
  url: string;
}

// 计算宝宝年龄（天数）
// 只计算日期差，忽略具体时间（出生当天算第 0 天）
const calculateBabyAgeInDays = (birthDate: string | number | Date): number => {
  if (!birthDate) return 0;
  // 只取日期部分，忽略时间
  const birth = dayjs(birthDate).startOf('day');
  if (!birth.isValid()) return 0;
  const now = dayjs().startOf('day');
  return now.diff(birth, 'day');
};

const RecordForm: React.FC<RecordFormProps> = ({
  visible,
  babyId,
  onSuccess,
  onClose,
}) => {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [babyInfo, setBabyInfo] = useState<any>(null);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [babies, setBabies] = useState<Baby[]>([]);
  const [selectedBabyId, setSelectedBabyId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [uploading, setUploading] = useState(false);

  // 获取宝宝列表和宝宝信息
  useEffect(() => {
    if (!visible) return;

    const loadBabies = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${getApiBaseUrl()}/api/baby`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });
        const data = await response.json();
        if (data.code === 200) {
          setBabies(data.data || []);
          // 如果有传入 babyId，优先使用该 babyId
          if (babyId && data.data.length > 0) {
            const found = data.data.find((b: Baby) => b.id === babyId);
            if (found) {
              setSelectedBabyId(babyId);
              setBabyInfo(found);
              // 只有一个宝宝时，自动填充表单
              if (data.data.length === 1) {
                form.setFieldsValue({ baby_id: babyId });
              }
              return;
            }
          }
          // 否则选择第一个宝宝
          if (data.data.length > 0) {
            const firstBaby = data.data[0];
            setSelectedBabyId(firstBaby.id);
            setBabyInfo(firstBaby);
            // 只有一个宝宝时，自动填充表单
            if (data.data.length === 1) {
              form.setFieldsValue({ baby_id: firstBaby.id });
            }
          }
        }
      } catch (error) {
        console.error('Failed to fetch babies:', error);
      } finally {
        setLoading(false);
      }
    };

    loadBabies();
    fetchMilestones();
  }, [visible, babyId]);

  // 处理宝宝选择变化
  const handleBabyChange = (id: number) => {
    setSelectedBabyId(id);
    const selected = babies.find(b => b.id === id);
    if (selected) {
      setBabyInfo(selected);
    }
  };

  const fetchMilestones = async () => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/milestone`, {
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

  // 上传媒体文件
  const uploadMedia = async (file: File): Promise<MediaItem | null> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        message.error('请先登录');
        return null;
      }

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${getApiBaseUrl()}/api/growth-record/media`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (data.code === 200) {
        return {
          type: data.data.type,
          url: data.data.url,
        };
      } else {
        message.error(data.message || '上传失败');
        return null;
      }
    } catch (error) {
      console.error('Failed to upload media:', error);
      message.error('上传失败，请重试');
      return null;
    }
  };

  const onFinish = async (values: any) => {
    if (!selectedBabyId) {
      message.error('请选择宝宝');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/growth-record`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          baby_id: selectedBabyId,
          content: values.content,
          tags: values.tags || [],
          media: mediaList,
        }),
      });

      const data = await response.json();

      if (data.code === 200) {
        message.success('记录提交成功！');
        form.resetFields();
        setMediaList([]);
        // 触发自定义事件，通知 TimelinePage 刷新贡献榜
        window.dispatchEvent(new CustomEvent('refresh-contributions'));
        if (onSuccess) {
          onSuccess();
        }
        if (onClose) {
          onClose();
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

  // 处理取消按钮
  const handleCancel = () => {
    form.resetFields();
    setMediaList([]);
    if (onClose) {
      onClose();
    }
  };

  // 处理媒体文件上传
  const handleMediaUpload = async (file: File): Promise<boolean> => {
    setUploading(true);
    const mediaItem = await uploadMedia(file);
    if (mediaItem) {
      setMediaList([...mediaList, mediaItem]);
    }
    setUploading(false);
    return false; // 阻止默认上传行为
  };

  // 移除媒体文件
  const handleRemoveMedia = (index: number) => {
    setMediaList(mediaList.filter((_, i) => i !== index));
  };

  return (
    <Modal
      title="添加成长记录"
      open={visible}
      onCancel={handleCancel}
      width={600}
      className="record-modal"
      destroyOnHidden
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          取消
        </Button>,
      ]}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        autoComplete="off"
      >
        {/* 当只有一个宝宝时，隐藏选择框并自动填充 */}
        {babies.length === 1 ? (
          <Form.Item label="宝宝昵称">
            <Input
              disabled
              value={babyInfo ? `${babyInfo.name}（${calculateBabyAgeInDays(babyInfo.birth_date)}天）` : ''}
            />
          </Form.Item>
        ) : (
          <Form.Item
            label="宝宝昵称"
            name="baby_id"
            rules={[{ required: true, message: '请选择宝宝' }]}
            initialValue={selectedBabyId || undefined}
          >
            <Select
              placeholder={loading ? '加载中...' : (babies.length === 0 ? '暂无宝宝，请先创建宝宝档案' : '请选择宝宝')}
              onChange={handleBabyChange}
              disabled={loading || babies.length === 0}
              loading={loading}
              showSearch
              optionFilterProp="children"
            >
              {babies.map((baby) => (
                <Select.Option key={baby.id} value={baby.id}>
                  {baby.name}（{calculateBabyAgeInDays(baby.birth_date)}天）
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        )}

        <Form.Item label="宝宝年龄">
          <Input
            disabled
            value={babyInfo && babyInfo.birth_date ? `${calculateBabyAgeInDays(babyInfo.birth_date)}天` : ''}
            placeholder="请先选择宝宝"
          />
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

        {/* 媒体文件上传 */}
        <Form.Item label="添加照片/视频">
          <Upload
            multiple
            accept="image/*,video/*"
            showUploadList={false}
            beforeUpload={handleMediaUpload}
            disabled={uploading}
          >
            <Button icon={uploading ? <></> : <PlusOutlined />} loading={uploading}>
              {uploading ? '上传中...' : '上传照片/视频'}
            </Button>
          </Upload>
        </Form.Item>

        {/* 媒体文件预览 */}
        {mediaList.length > 0 && (
          <Form.Item label="已上传的媒体文件">
            <div className="media-preview-list">
              <Space wrap size="small">
                {mediaList.map((item, index) => (
                  <div key={index} className="media-preview-item">
                    {item.type === 'image' ? (
                      <Image
                        src={`${getApiBaseUrl()}${item.url}`}
                        alt={`上传的图片 ${index + 1}`}
                        style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8 }}
                        preview={{
                          src: `${getApiBaseUrl()}${item.url}`,
                        }}
                      />
                    ) : (
                      <div style={{ position: 'relative', width: 100, height: 100 }}>
                        <video
                          src={`${getApiBaseUrl()}${item.url}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }}
                          controls
                        />
                      </div>
                    )}
                    <Button
                      type="text"
                      danger
                      size="small"
                      onClick={() => handleRemoveMedia(index)}
                      style={{
                        position: 'absolute',
                        top: 2,
                        right: 2,
                        background: 'rgba(255, 255, 255, 0.9)',
                        borderRadius: '50%',
                        minWidth: '24px',
                        height: '24px',
                        padding: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      ×
                    </Button>
                  </div>
                ))}
              </Space>
            </div>
          </Form.Item>
        )}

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
