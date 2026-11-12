/**
 * PhotoScatter — 「记忆相角」：散布在页面两侧空白区的拍立得照片墙
 *
 * 设计：
 *  - fixed 定位于内容层之下（z-index: 0），只在宽屏（≥1360px）显示；
 *    照片大部分露在两侧空白区，允许少量压在内容卡边缘之下（拍立得散落感）
 *  - 每次挂载（打开页面）从相册里"加权随机"抽样最多 6 张：
 *    权重 = 1 + 点赞数，点赞越多的照片被抽中概率越大
 *  - 随机倾斜（±6°）、随机横竖比例、随机漂浮节奏 —— 艺术化拼贴
 *  - 点击照片全屏预览；底边白条上的爱心可点赞/取消（乐观更新）
 *  - 监听 window 'refresh-photos' 事件（管理弹窗上传/删除后刷新）
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, message } from 'antd';
import { HeartFilled, HeartOutlined } from '@ant-design/icons';
import { photoAPI } from '../../services/photo.api';
import type { PhotoItem } from '../../services/photo.api';
import { useBaby } from '../../context/BabyContext';
import './index.css';

/** 槽位：每侧 3 个纵向位置（top 百分比），左右交替分配 */
const SLOT_TOPS = {
  left: ['12%', '42%', '70%'],
  right: ['21%', '50%', '78%'],
};

/** 拍立得照片比例池：横版为主，混搭方版与竖版 */
const ASPECTS = ['4 / 3', '1 / 1', '4 / 3', '3 / 4'];

interface ScatterCard {
  photoId: number; // 只存 id：渲染时从最新 photos 实时取数据，点赞乐观更新才能立即生效
  side: 'left' | 'right';
  slotIndex: number;
  tilt: number;
  aspect: string;
  floatDur: string;
  floatDelay: string;
  xJitter: number;
}

/** 加权无放回抽样：权重 = 1 + like_count（点赞越多越容易被抽中） */
function weightedSample<T extends { like_count: number }>(items: T[], n: number): T[] {
  const pool = [...items];
  const picked: T[] = [];
  while (picked.length < n && pool.length > 0) {
    const total = pool.reduce((sum, p) => sum + 1 + p.like_count, 0);
    let r = Math.random() * total;
    let idx = pool.length - 1;
    for (let i = 0; i < pool.length; i++) {
      r -= 1 + pool[i].like_count;
      if (r <= 0) {
        idx = i;
        break;
      }
    }
    picked.push(pool.splice(idx, 1)[0]);
  }
  return picked;
}

function buildLayout(photos: PhotoItem[]): ScatterCard[] {
  const picked = weightedSample(photos, 6);
  return picked.map((photo, i) => ({
    photoId: photo.id,
    side: i % 2 === 0 ? 'left' : 'right',
    slotIndex: Math.floor(i / 2),
    tilt: Math.random() * 12 - 6,
    aspect: ASPECTS[Math.floor(Math.random() * ASPECTS.length)],
    floatDur: `${6 + Math.random() * 3}s`,
    floatDelay: `${(-Math.random() * 6).toFixed(2)}s`,
    xJitter: Math.random() * 24 - 12,
  }));
}

const PhotoScatter: React.FC = () => {
  const { currentBaby } = useBaby();
  const babyId = currentBaby?.id ?? null;

  const [photos, setPhotos] = useState<PhotoItem[]>([]);

  const fetchPhotos = useCallback(async () => {
    if (!babyId) return;
    try {
      const res = await photoAPI.list(babyId);
      if (res.data.code === 200) {
        setPhotos(res.data.data || []);
      }
    } catch {
      // 相册加载失败时静默降级（不散布照片）
    }
  }, [babyId]);

  useEffect(() => {
    setPhotos([]);
    fetchPhotos();
    const handler = () => fetchPhotos();
    window.addEventListener('refresh-photos', handler);
    return () => window.removeEventListener('refresh-photos', handler);
  }, [babyId, fetchPhotos]);

  // 抽样布局：只依赖照片 id 集合 —— 抽样结果（位置/角度）在挂载期间保持稳定，
  // 点赞等数据变化不会导致照片位置跳变；数据本身通过 photosById 实时读取。
  const idsKey = photos.map((p) => p.id).join(',');
  const layout = useMemo(() => buildLayout(photos), [idsKey]);

  // 照片最新数据索引：点赞乐观更新后，渲染立即拿到新的 like_count / liked_by_me
  const photosById = useMemo(() => {
    const m = new Map<number, PhotoItem>();
    photos.forEach((p) => m.set(p.id, p));
    return m;
  }, [photos]);

  const toggleLike = async (photo: PhotoItem) => {
    const target = !photo.liked_by_me;
    // 乐观更新
    const apply = (liked: boolean, count: number) =>
      setPhotos((prev) =>
        prev.map((p) => (p.id === photo.id ? { ...p, liked_by_me: liked, like_count: count } : p)),
      );
    apply(target, photo.like_count + (target ? 1 : -1));
    try {
      if (target) {
        await photoAPI.like(photo.id);
      } else {
        await photoAPI.unlike(photo.id);
      }
    } catch {
      // 回滚
      apply(!target, photo.like_count);
      message.error('点赞失败，请重试');
    }
  };

  if (layout.length === 0) return null;

  const renderCard = (card: ScatterCard) => {
    const photo = photosById.get(card.photoId);
    if (!photo) return null;
    return (
    <div
      key={card.photoId}
      className="photo-slot"
      style={{
        top: SLOT_TOPS[card.side][card.slotIndex],
        animationDuration: card.floatDur,
        animationDelay: card.floatDelay,
        marginLeft: `${card.xJitter}px`,
      }}
    >
      <div
        className="photo-card"
        style={{
          ['--tilt' as string]: `${card.tilt.toFixed(1)}deg`,
          ['--photo-ar' as string]: card.aspect,
          animationDelay: `${card.slotIndex * 120 + (card.side === 'left' ? 0 : 60)}ms`,
        }}
      >
        <div className="photo-card-img">
          <Image
            src={photo.url}
            alt={photo.uploader_name ? `${photo.uploader_name} 上传的照片` : '宝宝照片'}
            preview={{ src: photo.url }}
          />
        </div>
        <button
          type="button"
          className={`photo-like-btn ${photo.liked_by_me ? 'liked' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleLike(photo);
          }}
          aria-label={photo.liked_by_me ? '取消点赞' : '点赞'}
          title={photo.liked_by_me ? '取消点赞' : '点赞'}
        >
          <span className="photo-like-icon">
            {photo.liked_by_me ? <HeartFilled /> : <HeartOutlined />}
          </span>
          <span className="photo-like-count">{photo.like_count}</span>
        </button>
      </div>
    </div>
    );
  };

  const leftCards = layout.filter((c) => c.side === 'left');
  const rightCards = layout.filter((c) => c.side === 'right');

  return (
    <div className="photo-scatter">
      <div className="photo-scatter-col photo-scatter-left">{leftCards.map(renderCard)}</div>
      <div className="photo-scatter-col photo-scatter-right">{rightCards.map(renderCard)}</div>
    </div>
  );
};

export default PhotoScatter;
