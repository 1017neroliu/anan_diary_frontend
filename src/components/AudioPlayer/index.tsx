/**
 * AudioPlayer — 背景音乐播放器（多曲目标单）
 *
 * 曲目来源：
 *  1. 内置默认曲目（src/resource/bgm.mp3，宝宝巴士《会下雨的大象鼻子》）
 *  2. 服务器歌单（家庭成员上传，按 baby 维度共享，见 /api/bgm）
 *
 * 行为：
 *  - 主按钮播放/暂停；列表按钮打开管理面板（切歌/上传/删除）
 *  - 播放结束自动连播下一首，列表循环；仅一首时单曲循环
 *  - 上传：家庭成员均可；删除：上传者本人或家庭管理员（后端强校验）
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Popconfirm, Spin, Tooltip, Upload, message } from 'antd';
import {
  CaretRightOutlined,
  DeleteOutlined,
  SoundOutlined,
  PauseOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import bgmSrc from '../../resource/bgm.mp3';
import { bgmAPI } from '../../services/bgm.api';
import type { BGMItem } from '../../services/bgm.api';
import { useAuth } from '../../context/AuthContext';
import { useBaby } from '../../context/BabyContext';
import { permissionAPI } from '../../services/permission.api';

/** 统一的曲目结构：内置曲目 bgmId 为 null */
interface Track {
  key: string;
  title: string;
  url: string;
  bgmId: number | null;
  uploaderId: number | null;
  uploaderName?: string;
  isDefault?: boolean;
}

const AudioPlayer: React.FC = () => {
  const { user } = useAuth();
  const { currentBaby } = useBaby();
  const babyId = currentBaby?.id ?? null;

  const [serverTracks, setServerTracks] = useState<BGMItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [canManageAll, setCanManageAll] = useState(false); // 家庭管理员可删任何曲目
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentUserId = user?.id || 0;

  // ---- 曲目列表：内置默认曲目置顶 + 服务器曲目（按上传时间升序） ----
  const tracks: Track[] = useMemo(() => {
    const list: Track[] = [
      {
        key: 'default',
        title: '宝宝巴士 · 会下雨的大象鼻子',
        url: bgmSrc,
        bgmId: null,
        uploaderId: null,
        isDefault: true,
      },
    ];
    serverTracks.forEach((item) => {
      list.push({
        key: `bgm-${item.id}`,
        title: item.title,
        url: item.url,
        bgmId: item.id,
        uploaderId: item.uploader_id,
        uploaderName: item.uploader_name,
      });
    });
    return list;
  }, [serverTracks]);

  const currentTrack = tracks[Math.min(currentIndex, tracks.length - 1)];

  // ---- 加载服务器歌单 + 管理员标识 ----
  const refreshList = useCallback(async () => {
    if (!babyId) return;
    setLoadingList(true);
    try {
      const res = await bgmAPI.list(babyId);
      if (res.data.code === 200) {
        setServerTracks(res.data.data || []);
      }
    } catch {
      // 歌单加载失败时静默降级：仅播放内置曲目
    } finally {
      setLoadingList(false);
    }
  }, [babyId]);

  useEffect(() => {
    if (!babyId) {
      setServerTracks([]);
      setCurrentIndex(0);
      return;
    }
    refreshList();
    // 是否家庭管理员（manage_family 权限位，走后端 authz）
    permissionAPI
      .check('manage_family', babyId)
      .then((res) => {
        if (res.data.code === 200) setCanManageAll(!!res.data.data?.allowed);
      })
      .catch(() => setCanManageAll(false));
  }, [babyId, refreshList]);

  // ---- 切歌时保持播放状态（src 由 JSX 声明式管理，这里只负责“该播就播”） ----
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    // 切歌或从暂停态切到播放态：若实际处于暂停则续播（play() 在加载中调用也合法，会 pending）
    if (isPlaying && audio.paused) {
      audio.play().catch(() => setIsPlaying(false));
    }
  }, [currentTrack, isPlaying]);

  // ---- 播放控制 ----
  const play = () => {
    audioRef.current?.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  };

  const pause = () => {
    audioRef.current?.pause();
    setIsPlaying(false);
  };

  const togglePlay = () => (isPlaying ? pause() : play());

  const playTrackAt = (index: number) => {
    const total = tracks.length;
    if (total === 0) return;
    const next = ((index % total) + total) % total;
    setCurrentIndex(next);
    const audio = audioRef.current;
    if (next === currentIndex && audio && audio.paused) {
      // 同一首且当前暂停（含 ended）：立即从头播放
      play();
    } else if (!isPlaying) {
      // 新曲目且处于暂停态：置为播放，由 effect 接续播放
      setIsPlaying(true);
    }
    // 新曲目且已在播放：React 换 src + effect 自动续播
  };

  const handleEnded = () => {
    // 列表循环：播完自动下一首（单曲列表时即单曲循环）
    playTrackAt(currentIndex + 1);
  };

  // ---- 上传 ----
  const handleUpload = async (file: File) => {
    if (!babyId) return false;
    setUploading(true);
    try {
      const res = await bgmAPI.upload(babyId, file);
      if (res.data.code === 200) {
        message.success(`已添加「${res.data.data?.title || file.name}」到歌单`);
        await refreshList();
      } else {
        message.error(res.data.message || '上传失败');
      }
    } catch {
      message.error('上传失败，请重试');
    } finally {
      setUploading(false);
    }
    return false; // 阻止 antd Upload 默认上传行为
  };

  // ---- 删除 ----
  const handleDelete = async (track: Track) => {
    if (!track.bgmId) return;
    try {
      const res = await bgmAPI.remove(track.bgmId);
      if (res.data.code === 200) {
        message.success(`已删除「${track.title}」`);
        // 若删除的是当前曲目，先切到下一首（刷新前的近似位置）
        if (track.key === currentTrack?.key) {
          playTrackAt(currentIndex + 1);
        }
        await refreshList();
      } else {
        message.error(res.data.message || '删除失败');
      }
    } catch {
      message.error('删除失败，请重试');
    }
  };

  // 卸载时停止
  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const canDelete = (track: Track) =>
    track.isDefault ? false : canManageAll || track.uploaderId === currentUserId;

  return (
    <>
      <audio
        ref={audioRef}
        src={currentTrack?.url}
        onEnded={handleEnded}
        onError={() => {
          // 音频加载失败时静默处理，不打断页面
          setIsPlaying(false);
        }}
      />

      <div className="music-control">
        <div className="music-btn-group">
          <Tooltip title={currentTrack?.title || '背景音乐'}>
            <div
              className={`music-btn music-btn-main ${isPlaying ? 'playing' : ''}`}
              onClick={togglePlay}
            >
              {isPlaying ? (
                <PauseOutlined style={{ fontSize: '18px', color: 'var(--color-accent)' }} />
              ) : (
                <CaretRightOutlined style={{ fontSize: '22px', color: 'var(--color-accent)' }} />
              )}
            </div>
          </Tooltip>
          <Tooltip title="歌单管理">
            <div className="music-btn music-btn-list" onClick={() => setPanelOpen(true)}>
              <SoundOutlined style={{ fontSize: '16px', color: 'var(--color-accent)' }} />
            </div>
          </Tooltip>
        </div>
      </div>

      <Modal
        title="🎵 背景音乐歌单"
        open={panelOpen}
        onCancel={() => setPanelOpen(false)}
        footer={null}
        width={420}
        destroyOnClose
      >
        <div className="bgm-panel">
          {/* 播放控制条 */}
          <div className="bgm-controls">
            <div
              className="bgm-controls-btn"
              onClick={() => playTrackAt(currentIndex - 1)}
              role="button"
              aria-label="上一首"
            >
              <StepBackwardOutlined />
            </div>
            <div
              className="bgm-controls-btn bgm-controls-play"
              onClick={togglePlay}
              role="button"
              aria-label="播放/暂停"
            >
              {isPlaying ? <PauseOutlined /> : <CaretRightOutlined />}
            </div>
            <div
              className="bgm-controls-btn"
              onClick={() => playTrackAt(currentIndex + 1)}
              role="button"
              aria-label="下一首"
            >
              <StepForwardOutlined />
            </div>
            <span className="bgm-now-playing" title={currentTrack?.title}>
              {isPlaying ? '正在播放' : '当前曲目'}：{currentTrack?.title}
            </span>
          </div>

          {/* 曲目列表 */}
          <div className="bgm-list">
            {loadingList ? (
              <div className="bgm-list-loading">
                <Spin size="small" />
              </div>
            ) : (
              tracks.map((track, index) => (
                <div
                  key={track.key}
                  className={`bgm-item ${index === currentIndex ? 'active' : ''}`}
                  onClick={() => playTrackAt(index)}
                  role="button"
                >
                  <span className="bgm-item-index">
                    {index === currentIndex && isPlaying ? '🔊' : index + 1}
                  </span>
                  <span className="bgm-item-title" title={track.title}>
                    {track.title}
                  </span>
                  {track.isDefault && <span className="bgm-item-badge">默认</span>}
                  {!track.isDefault && track.uploaderName && (
                    <span className="bgm-item-uploader">{track.uploaderName} 上传</span>
                  )}
                  {canDelete(track) && (
                    <Popconfirm
                      title="删除这首音乐？"
                      description="删除后家庭成员将无法再播放它"
                      okText="删除"
                      cancelText="取消"
                      okButtonProps={{ danger: true }}
                      onConfirm={(e) => {
                        e?.stopPropagation();
                        handleDelete(track);
                      }}
                      onCancel={(e) => e?.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="bgm-item-delete"
                        onClick={(e) => e.stopPropagation()}
                        aria-label="删除"
                      >
                        <DeleteOutlined />
                      </button>
                    </Popconfirm>
                  )}
                </div>
              ))
            )}
          </div>

          {/* 上传区 */}
          <Upload
            showUploadList={false}
            beforeUpload={handleUpload}
            accept=".mp3,.m4a,.ogg,.wav,.flac,audio/*"
            disabled={!babyId || uploading}
          >
            <button type="button" className="bgm-upload-btn" disabled={!babyId || uploading}>
              {uploading ? <Spin size="small" /> : <UploadOutlined />}
              <span>{uploading ? '上传中…' : '上传宝宝喜欢的儿歌（MP3 等，最大 20MB）'}</span>
            </button>
          </Upload>
        </div>
      </Modal>
    </>
  );
};

export default AudioPlayer;
