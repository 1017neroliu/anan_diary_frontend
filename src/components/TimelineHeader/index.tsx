/**
 * TimelineHeader — Apple-style top section
 */
import React from 'react';
import { Button, Space, Select, Upload } from 'antd';
import {
  PlusOutlined, GiftOutlined, FilePdfOutlined,
  SettingOutlined, CameraOutlined, EditOutlined, PictureOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Baby } from '../../types';
import { babyAgeInDays } from '../../utils/age';

interface TimelineHeaderProps {
  babyInfo: Baby | null;
  babyId: number | null;
  babies: Baby[];
  isAdmin: boolean;
  recordCount: number;
  onAddRecord: () => void;
  onExport: () => void;
  onAddBaby: () => void;
  onManageFamily: () => void;
  onOpenPhotos: () => void;
  onEditBaby: () => void;
  onBabyChange: (id: number) => void;
  onUploadAvatar: (file: File) => boolean | Promise<boolean>;
}

const TimelineHeader: React.FC<TimelineHeaderProps> = ({
  babyInfo,
  babyId,
  babies,
  isAdmin,
  recordCount,
  onAddRecord,
  onExport,
  onAddBaby,
  onManageFamily,
  onOpenPhotos,
  onEditBaby,
  onBabyChange,
  onUploadAvatar,
}) => {
  const ageInDays = babyInfo?.birth_date ? babyAgeInDays(babyInfo.birth_date) : 0;

  return (
    <div className="page-header">
      <div className="header-content">
        <div className="baby-info">
          <Upload
            showUploadList={false}
            beforeUpload={onUploadAvatar}
            accept="image/*"
            disabled={!babyId}
          >
            <div className="baby-avatar">
              {babyInfo?.avatar_url ? (
                <img
                  src={`${babyInfo.avatar_url}`}
                  alt={babyInfo.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    objectFit: 'cover',
                  }}
                />
              ) : (
                <span className="avatar-letter">
                  {babyInfo?.name ? babyInfo.name.charAt(0) : '宝'}
                </span>
              )}
              <div style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                background: 'var(--color-accent-gradient)',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid white',
              }}>
                <CameraOutlined style={{ color: 'white', fontSize: '11px' }} />
              </div>
            </div>
          </Upload>
          <div className="baby-details">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <h1 className="baby-name" style={{ margin: 0 }}>{babyInfo?.name || '宝宝时光轴'}</h1>
              <Button
                type="text"
                size="small"
                icon={<EditOutlined />}
                onClick={onEditBaby}
                disabled={!babyId}
                title="编辑宝宝资料"
              />
              {babies.length > 1 && (
                <Select
                  value={babyId || undefined}
                  onChange={onBabyChange}
                  style={{ width: 130 }}
                  size="small"
                  variant="borderless"
                >
                  {babies.map((baby) => (
                    <Select.Option key={baby.id} value={baby.id}>
                      {baby.name}
                    </Select.Option>
                  ))}
                </Select>
              )}
            </div>
            {babyInfo?.birth_date && (
              <div className="baby-age-info">
                <span className="age-tag">{ageInDays} 天</span>
                <span className="birth-date">
                  🎂 {dayjs(babyInfo.birth_date).format('YYYY 年 MM 月 DD 日')}
                </span>
              </div>
            )}
          </div>
        </div>
        <Space size="small">
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={onAddRecord}
            disabled={!babyId}
          >
            记录
          </Button>
          <Button
            icon={<FilePdfOutlined />}
            onClick={onExport}
            disabled={!babyId || recordCount === 0}
          >
            导出
          </Button>
          <Button
            icon={<GiftOutlined />}
            onClick={onAddBaby}
          >
            添加
          </Button>
          <Button
            icon={<PictureOutlined />}
            onClick={onOpenPhotos}
            disabled={!babyId}
          >
            相册
          </Button>
          {babyId && isAdmin && (
            <Button
              icon={<SettingOutlined />}
              onClick={onManageFamily}
            >
              家庭
            </Button>
          )}
        </Space>
      </div>
    </div>
  );
};

export default TimelineHeader;