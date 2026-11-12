/**
 * PhotoManagerModal — 宝宝相册管理弹窗
 * 批量上传照片 + 网格浏览（新照片在前）+ 删除（上传者本人或家庭管理员）
 * 操作成功后广播 window 'refresh-photos'，散布层（PhotoScatter）自动刷新。
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Popconfirm, Spin, message } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { photoAPI } from '../../services/photo.api';
import type { PhotoItem } from '../../services/photo.api';
import { useAuth } from '../../context/AuthContext';
import { useBaby } from '../../context/BabyContext';
import { permissionAPI } from '../../services/permission.api';

interface PhotoManagerModalProps {
  open: boolean;
  onClose: () => void;
}

const notifyRefresh = () => window.dispatchEvent(new Event('refresh-photos'));

const PhotoManagerModal: React.FC<PhotoManagerModalProps> = ({ open, onClose }) => {
  const { user } = useAuth();
  const { currentBaby } = useBaby();
  const babyId = currentBaby?.id ?? null;
  const currentUserId = user?.id || 0;

  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [canManageAll, setCanManageAll] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchPhotos = useCallback(async () => {
    if (!babyId) return;
    setLoading(true);
    try {
      const res = await photoAPI.list(babyId);
      if (res.data.code === 200) setPhotos(res.data.data || []);
    } catch {
      message.error('获取相册失败');
    } finally {
      setLoading(false);
    }
  }, [babyId]);

  useEffect(() => {
    if (!open || !babyId) return;
    fetchPhotos();
    permissionAPI
      .check('manage_family', babyId)
      .then((res) => {
        if (res.data.code === 200) setCanManageAll(!!res.data.data?.allowed);
      })
      .catch(() => setCanManageAll(false));
  }, [open, babyId, fetchPhotos]);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = ''; // 允许连续选择同一文件
    if (files.length === 0 || !babyId) return;
    if (files.length > 20) {
      message.warning('一次最多上传 20 张');
      return;
    }

    setUploading(true);
    setProgressText(`正在上传 ${files.length} 张照片…`);
    try {
      const res = await photoAPI.upload(babyId, files);
      if (res.data.code === 200) {
        // 解构时给默认值：防御后端字段缺失/null
        const { uploaded = [], failed = [] } = res.data.data || {};
        if (uploaded.length > 0) {
          message.success(`已上传 ${uploaded.length} 张照片`);
          notifyRefresh();
          await fetchPhotos();
        }
        if (failed.length > 0) {
          message.warning(`${failed.length} 张上传失败：${failed.map((f) => `${f.filename}（${f.reason}）`).join('、')}`);
        }
      } else {
        message.error(res.data.message || '上传失败');
      }
    } catch {
      message.error('上传失败，请重试');
    } finally {
      setUploading(false);
      setProgressText('');
    }
  };

  const handleDelete = async (photo: PhotoItem) => {
    try {
      const res = await photoAPI.remove(photo.id);
      if (res.data.code === 200) {
        message.success('已删除照片');
        setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
        notifyRefresh();
      } else {
        message.error(res.data.message || '删除失败');
      }
    } catch {
      message.error('删除失败，请重试');
    }
  };

  const canDelete = (photo: PhotoItem) =>
    canManageAll || photo.uploader_id === currentUserId;

  return (
    <Modal
      title="🖼️ 宝宝相册"
      open={open}
      onCancel={onClose}
      footer={null}
      width={640}
      destroyOnClose
    >
      <div className="photo-manager">
        <p className="photo-manager-tip">
          照片会随机散布在页面两侧展示，点赞越多的照片出现的几率越大～
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          multiple
          style={{ display: 'none' }}
          onChange={handleFiles}
        />
        <button
          type="button"
          className="photo-upload-btn"
          onClick={() => fileInputRef.current?.click()}
          disabled={!babyId || uploading}
        >
          {uploading ? <Spin size="small" /> : <PlusOutlined />}
          <span>{progressText || '上传照片（可多选，一次最多 20 张）'}</span>
        </button>

        {loading ? (
          <div className="photo-manager-loading">
            <Spin />
          </div>
        ) : photos.length === 0 ? (
          <div className="photo-manager-empty">还没有照片，上传第一张吧 📷</div>
        ) : (
          <div className="photo-manager-grid">
            {photos.map((photo) => (
              <div key={photo.id} className="photo-manager-item">
                <img src={photo.url} alt="宝宝照片" loading="lazy" />
                {canDelete(photo) && (
                  <Popconfirm
                    title="删除这张照片？"
                    okText="删除"
                    cancelText="取消"
                    okButtonProps={{ danger: true }}
                    onConfirm={() => handleDelete(photo)}
                  >
                    <button type="button" className="photo-manager-delete" aria-label="删除照片">
                      <DeleteOutlined />
                    </button>
                  </Popconfirm>
                )}
                <span className="photo-manager-likes">♥ {photo.like_count}</span>
                <span className="photo-manager-uploader">{photo.uploader_name}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default PhotoManagerModal;
