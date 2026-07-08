/**
 * AudioPlayer — 背景音乐控制按钮
 * 炸一看是一个悬浮的播放/暂停按钮，点击切换背景音乐。
 */
import React, { useRef, useState, useEffect } from 'react';
import { Tooltip } from 'antd';
import { PlayCircleOutlined, PauseCircleOutlined } from '@ant-design/icons';
import bgmSrc from '../../resource/bgm.mp3';

const AudioPlayer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const toggleMusic = () => {
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      audioRef.current?.play();
      setIsPlaying(true);
    }
  };

  // 卸载时停止音乐
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  return (
    <>
      <audio ref={audioRef} loop src={bgmSrc} />
      <div className="music-control">
        <Tooltip title={isPlaying ? '关闭音乐' : '播放音乐'}>
          <div
            className={`music-btn ${isPlaying ? 'playing' : ''}`}
            onClick={toggleMusic}
          >
            {isPlaying ? (
              <PauseCircleOutlined style={{ fontSize: '22px', color: 'var(--color-accent)' }} />
            ) : (
              <PlayCircleOutlined style={{ fontSize: '22px', color: 'var(--color-accent)' }} />
            )}
          </div>
        </Tooltip>
      </div>
    </>
  );
};

export default AudioPlayer;