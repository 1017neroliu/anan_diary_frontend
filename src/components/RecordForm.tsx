import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Modal, Form, Input, Tag, Button, Space, message, Select, Upload, Image, Popover } from 'antd';
import { PlusOutlined, SmileOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { MediaItem, Baby, GrowthRecord } from '../types';
import { babyAPI } from '../services/baby.api';
import { recordAPI } from '../services/record.api';
import { milestoneAPI, type Milestone } from '../services/milestone.api';
import EmojiPicker from './EmojiPicker';
import './RecordForm.css';

interface RecordFormProps {
  visible: boolean;
  babyId: number;
  /** 传入则为编辑模式，预填该记录 */
  record?: GrowthRecord | null;
  onSuccess?: () => void;
  onClose?: () => void;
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
  record,
  onSuccess,
  onClose,
}) => {
  const isEdit = !!record;
  const [form] = Form.useForm();
  // antd TextArea 的 ref 暴露的是 TextAreaRef，原生 textarea 在 resizableTextArea.textArea 上
  const textAreaRef = useRef<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [babyInfo, setBabyInfo] = useState<Baby | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [babies, setBabies] = useState<Baby[]>([]);
  const [selectedBabyId, setSelectedBabyId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // 获取宝宝列表和宝宝信息
  useEffect(() => {
    if (!visible) return;

    const loadBabies = async () => {
      setLoading(true);
      try {
        const res = await babyAPI.getList();
        const data = res.data;
        if (data.code === 200) {
          const list = data.data || [];
          setBabies(list);
          // 如果有传入 babyId，优先使用该 babyId
          if (babyId && list.length > 0) {
            const found = list.find((b: Baby) => b.id === babyId);
            if (found) {
              setSelectedBabyId(babyId);
              setBabyInfo(found);
              // 只有一个宝宝时，自动填充表单
              if (list.length === 1) {
                form.setFieldsValue({ baby_id: babyId });
              }
              return;
            }
          }
          // 否则选择第一个宝宝
          if (list.length > 0) {
            const firstBaby = list[0];
            setSelectedBabyId(firstBaby.id);
            setBabyInfo(firstBaby);
            // 只有一个宝宝时，自动填充表单
            if (list.length === 1) {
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

  // 编辑模式：预填记录内容/标签/媒体（Form 实例复用，每次打开必须重设）
  useEffect(() => {
    if (visible && record) {
      form.setFieldsValue({ content: record.content });
      setSelectedTags(record.tags || []);
      setMediaList(record.media || []);
    }
  }, [visible, record, form]);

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
      const res = await milestoneAPI.getList();
      const data = res.data;
      if (data.code === 200) {
        setMilestones(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch milestones:', error);
    }
  };

  // 计算建议的里程碑标签 - 使用 useMemo 缓存
  const suggestedTags = useMemo(() => {
    if (!babyInfo || !babyInfo.birth_date) return [];
    const birthDate = new Date(babyInfo.birth_date);
    const today = new Date();
    const daysDiff = Math.floor((today.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24));

    // 检查是否匹配里程碑
    const matchedMilestones = milestones.filter(
      (m) => m.days_offset === daysDiff
    );

    return matchedMilestones.map((m) => m.name);
  }, [babyInfo?.birth_date, milestones]);

  // 编辑预填时可能存在不在里程碑列表内的旧标签，单独渲染为可关闭标签，防止"隐形标签"
  const extraTags = useMemo(
    () => selectedTags.filter((t) => !milestones.some((m) => m.name === t)),
    [selectedTags, milestones],
  );

  const removeTag = (tag: string) => {
    setSelectedTags((prev) => prev.filter((t) => t !== tag));
  };

  // 上传媒体文件
  const uploadMedia = async (file: File): Promise<MediaItem | null> => {
    try {
      const res = await recordAPI.uploadMedia(file);
      const data = res.data;

      if (data.code === 200 && data.data) {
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

  // 光标处插入 emoji（ref 缺失时退化为尾部追加）
  const handleEmojiSelect = (emoji: string) => {
    const current: string = form.getFieldValue('content') ?? '';
    const el: HTMLTextAreaElement | null = textAreaRef.current?.resizableTextArea?.textArea ?? null;
    const start = el?.selectionStart ?? current.length;
    const end = el?.selectionEnd ?? start;
    const next = current.slice(0, start) + emoji + current.slice(end);
    // 按 rune 计数，与后端 validator 口径一致
    if (Array.from(next).length > 1000) {
      message.warning('最多 1000 字');
      return;
    }
    form.setFieldsValue({ content: next });
    const caret = start + emoji.length;
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(caret, caret);
    });
  };

  const onFinish = async (values: any) => {
    if (!isEdit && !selectedBabyId) {
      message.error('请选择宝宝');
      return;
    }

    setSubmitting(true);
    try {
      const res = isEdit && record
        ? await recordAPI.update(record.id, {
            content: values.content,
            tags: selectedTags,
            media: mediaList,
          })
        : await recordAPI.create({
            // 新增模式的非空已由上方 guard 保证
            baby_id: selectedBabyId!,
            content: values.content,
            tags: selectedTags,
            media: mediaList,
          });

      const data = res.data;

      if (data.code === 200) {
        message.success(isEdit ? '修改已保存' : '记录提交成功！');
        form.resetFields();
        setMediaList([]);
        setSelectedTags([]);
        if (!isEdit) {
          // 触发自定义事件，通知 TimelinePage 刷新贡献榜（编辑不改记录条数）
          window.dispatchEvent(new CustomEvent('refresh-contributions'));
        }
        if (onSuccess) {
          onSuccess();
        }
        if (onClose) {
          onClose();
        }
      } else {
        message.error(data.message || (isEdit ? '保存失败，请重试' : '提交失败，请重试'));
      }
    } catch (error: any) {
      message.error(error.message || (isEdit ? '保存失败，请重试' : '提交失败，请重试'));
    } finally {
      setSubmitting(false);
    }
  };

  // 处理取消按钮
  const handleCancel = () => {
    form.resetFields();
    setMediaList([]);
    setSelectedTags([]);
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

  // 切换里程碑标签选中态
  const toggleTag = (tagName: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagName)
        ? prev.filter((t) => t !== tagName)
        : [...prev, tagName],
    );
  };

  return (
    <Modal
      title={isEdit ? '编辑成长记录' : '添加成长记录'}
      open={visible}
      onCancel={handleCancel}
      width={600}
      className="record-modal"
      destroyOnHidden
      footer={[
        <Button key="cancel" onClick={handleCancel} size="large">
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
        {/* 编辑模式不换宝宝，隐藏宝宝信息 */}
        {!isEdit && babies.length === 1 ? (
          <Form.Item label="宝宝昵称">
            <Input
              disabled
              value={babyInfo ? `${babyInfo.name}（${calculateBabyAgeInDays(babyInfo.birth_date)}天）` : ''}
            />
          </Form.Item>
        ) : !isEdit ? (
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
        ) : null}

        {!isEdit && (
          <Form.Item label="宝宝年龄">
            <Input
              disabled
              value={babyInfo && babyInfo.birth_date ? `${calculateBabyAgeInDays(babyInfo.birth_date)}天` : ''}
              placeholder="请先选择宝宝"
            />
          </Form.Item>
        )}

        <Form.Item
          label={
            <span className="content-label">
              成长记录
              <Popover
                trigger="click"
                placement="bottomLeft"
                content={<EmojiPicker onSelect={handleEmojiSelect} />}
              >
                <Button
                  type="text"
                  size="small"
                  icon={<SmileOutlined />}
                  className="emoji-trigger"
                  title="插入表情"
                />
              </Popover>
            </span>
          }
          name="content"
          rules={[
            { required: true, message: '请输入成长记录内容' },
            { max: 1000, message: '最多 1000 字' },
          ]}
        >
          <Input.TextArea
            ref={textAreaRef}
            rows={6}
            placeholder="记录下今天的精彩瞬间..."
            showCount
            maxLength={1000}
          />
        </Form.Item>

        <Form.Item label="里程碑标签">
          <div className="milestone-tags">
            <Space wrap>
              {extraTags.length > 0 && (
                <>
                  <span className="tag-label">已有标签：</span>
                  {extraTags.map((tag) => (
                    <Tag
                      key={tag}
                      closable
                      onClose={() => removeTag(tag)}
                      className="milestone-tag milestone-tag-selected"
                    >
                      {tag}
                    </Tag>
                  ))}
                </>
              )}
              <span className="tag-label">可选标签：</span>
              {milestones.length > 0 ? (
                milestones.map((m) => {
                  const selected = selectedTags.includes(m.name);
                  const suggested = suggestedTags.includes(m.name);
                  return (
                    <Tag
                      key={m.id}
                      className={`milestone-tag ${selected ? 'milestone-tag-selected' : ''} ${suggested ? 'milestone-tag-suggested' : ''}`}
                      onClick={() => toggleTag(m.name)}
                    >
                      {suggested && <span className="suggest-dot" />}{m.name}
                    </Tag>
                  );
                })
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
            <Button icon={<PlusOutlined />} loading={uploading} block>
              {uploading ? '上传中…' : '上传照片/视频'}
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
                        src={`${item.url}`}
                        alt={`上传的图片 ${index + 1}`}
                        style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8 }}
                        preview={{
                          src: `${item.url}`,
                        }}
                      />
                    ) : (
                      <div style={{ position: 'relative', width: 100, height: 100 }}>
                        <video
                          src={`${item.url}`}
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
            block
          >
            {isEdit ? '保存修改' : '提交记录'}
          </Button>
        </Form.Item>

        <div className="form-tip">
          <span>ℹ️</span>
          <span>{isEdit ? '修改立即生效，原记录时间保持不变' : '提交后可随时编辑或删除'}</span>
        </div>
      </Form>
    </Modal>
  );
};

export default RecordForm;
