/**
 * TimelineActions — 导出 PDF 弹窗
 * 独立组件以减轻 TimelinePage 负担。
 */
import React, { useState, useEffect, useCallback } from 'react';
import { Modal } from 'antd';
import { FilePdfOutlined } from '@ant-design/icons';
import { exportAPI } from '../../services/export.api';
import './index.css';

interface TimelineActionsProps {
  visible: boolean;
  babyId: number | null;
  babyName?: string;
  onClose: () => void;
  onSuccess: () => void;
}

interface ExportPreview {
  baby_name?: string;
  record_count?: number;
  image_count?: number;
  video_count?: number;
  earliest_date?: string;
  latest_date?: string;
}

const TimelineActions: React.FC<TimelineActionsProps> = ({
  visible,
  babyId,
  babyName,
  onClose,
  onSuccess,
}) => {
  const [preview, setPreview] = useState<ExportPreview | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && babyId) {
      exportAPI.getPreview(babyId).then((res) => {
        if (res.data.code === 200) {
          setPreview(res.data.data || null);
        }
      }).catch(() => {
        setPreview(null);
      });
    } else {
      setPreview(null);
    }
  }, [visible, babyId]);

  const handleExport = useCallback(async () => {
    if (!babyId) return;
    setLoading(true);
    try {
      const blob = await exportAPI.exportPDF(babyId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${babyName || '宝宝'}-成长日记-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      onSuccess();
    } catch {
      // error handled by interceptor
    } finally {
      setLoading(false);
    }
  }, [babyId, babyName, onSuccess]);

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FilePdfOutlined style={{ color: 'var(--color-error)', fontSize: '20px' }} />
          导出宝宝日记
        </div>
      }
      open={visible}
      onCancel={onClose}
      onOk={handleExport}
      okText="导出 PDF"
      cancelText="取消"
      okButtonProps={{ loading }}
      destroyOnHidden
    >
      {preview ? (
        <div className="export-preview">
          <div style={{ marginBottom: 'var(--space-md)' }}>
            <h3 style={{ margin: '0 0 6px 0', color: 'var(--color-text-primary)', fontSize: '17px', fontWeight: 600 }}>
              {preview.baby_name}的成长日记
            </h3>
            <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: '13px' }}>
              导出包含所有家庭成员的记录，按时间顺序排列
            </p>
          </div>
          <div className="export-grid">
            {[
              { label: '记录总数', value: `${preview.record_count} 条`, accent: true },
              { label: '图片数量', value: `${preview.image_count} 张` },
              { label: '视频数量', value: `${preview.video_count} 个` },
              {
                label: '时间跨度',
                value: `${preview.earliest_date} ~ ${preview.latest_date}`,
                small: true,
              },
            ].map((item) => (
              <div
                key={item.label}
                className={`export-stat ${item.small ? 'export-stat-wide' : ''} ${item.accent ? 'export-stat-accent' : ''}`}
              >
                <div className="export-stat-label">{item.label}</div>
                <div className={`export-stat-value ${item.small ? 'export-stat-value-sm' : ''}`}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
          <div className="export-note">
            <p>
              ℹ️ PDF 包含所有记录的文字内容，图片和视频将在 PDF 中以附件形式提示查看
            </p>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 'var(--space-lg)', color: 'var(--color-text-tertiary)' }}>
          加载中…
        </div>
      )}
    </Modal>
  );
};

export default TimelineActions;