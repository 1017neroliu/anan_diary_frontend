import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Timeline, Card, Button, Space, Tag, Empty, message, Modal, Progress, Select, Upload, Tooltip, Image, Drawer } from 'antd';
import { PlusOutlined, CaretRightOutlined, DeleteOutlined, GiftOutlined, TrophyOutlined, FireOutlined, DownOutlined, CameraOutlined, PlayCircleOutlined, PauseCircleOutlined, FilePdfOutlined, SettingOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { GrowthRecord, Baby, FamilyMember, MediaItem } from '../types';
import { ROLE_ICONS as ROLE_ICONS_CONST } from '../types';
import RecordForm from '../components/RecordForm';
import BabyProfilePage from './BabyProfilePage';
import FamilyManagementPanel from '../components/FamilyManagementPanel';
import { useAuth } from '../context/AuthContext';
import { getApiBaseUrl } from '../utils/config';
import { storage } from '../utils/storage';
import './TimelinePage.css';
import bgmSrc from '../resource/bgm.mp3';

const TimelinePage: React.FC = () => {
  const { user } = useAuth();
  const currentUserId = user?.id || 0;
  const [records, setRecords] = useState<GrowthRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [babyId, setBabyId] = useState<number | null>(() => {
    // 从 localStorage 读取 baby_id 作为初始值
    return storage.getBabyId();
  });
  const [babyInfo, setBabyInfo] = useState<Baby | null>(null);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [babies, setBabies] = useState<Baby[]>([]);
  const [recordModalVisible, setRecordModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<number | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const isMounted = useRef(true);
  const isReturningFromBabyProfile = useRef(false);
  const [showBabyProfile, setShowBabyProfile] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [exportPreview, setExportPreview] = useState<any>(null);
  const [showManagement, setShowManagement] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  // 统计信息
  const [contributions, setContributions] = useState<Array<{
    user_id: number;
    name: string;
    role: string;
    record_count: number;
  }>>([]);
  // 展开/折叠状态 (key: userId_dateStr)
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  // 获取宝宝列表
  const fetchBabies = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${getApiBaseUrl()}/api/baby`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.code === 200) {
        setBabies(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch babies:', error);
    }
  };

  // 检查是否是管理员（创建者）
  const checkAdmin = async () => {
    if (!babyId) return;
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      if (!token) return;

      const response = await fetch(`${getApiBaseUrl()}/api/baby/${babyId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.code === 200 && data.data) {
        const isCreator = data.data.user_id === parseInt(userId || '0');
        setIsAdmin(isCreator);
      }
    } catch (error) {
      console.error('Failed to check admin:', error);
    }
  };

  // 获取宝宝信息
  const fetchBabyInfo = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        messageApi.error('未登录，请重新登录');
        return;
      }

      // 如果已有 baby_id，直接从 localStorage 读取
      const storedBabyId = storage.getBabyId();
      if (storedBabyId) {
        setBabyId(storedBabyId);
        setShowBabyProfile(false);
        // 获取宝宝列表
        await fetchBabies();
        // 从宝宝列表中查找当前宝宝的信息
        const response = await fetch(`${getApiBaseUrl()}/api/baby/${storedBabyId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const data = await response.json();
        if (data.code === 200) {
          setBabyInfo(data.data);
        }
        setLoading(false);
        return;
      }

      const response = await fetch(`${getApiBaseUrl()}/api/baby/current`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!isMounted.current) return;

      if (data.code === 200) {
        setBabyInfo(data.data);
        setBabyId(data.data.id);
        setShowBabyProfile(false);
        // 获取宝宝列表
        await fetchBabies();
      } else if (data.code === 404) {
        setShowBabyProfile(true);
      } else {
        messageApi.error(data.message || '获取宝宝信息失败');
      }
    } catch (error) {
      console.error('Failed to fetch baby info:', error);
      messageApi.error('网络错误，请检查连接');
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  };

  // 获取时光轴数据
  const fetchTimeline = async () => {
    if (!babyId) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      // 获取时光轴数据
      const response = await fetch(
        `${getApiBaseUrl()}/api/growth-record/timeline?baby_id=${babyId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      if (!isMounted.current) return;
      if (data.code === 200) {
        setRecords(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch timeline:', error);
      if (isMounted.current) {
        messageApi.error('获取时光轴失败');
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  };

  // 获取家庭成员信息
  const fetchFamilyMembers = async () => {
    if (!babyId) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(
        `${getApiBaseUrl()}/api/baby/${babyId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      if (data.code === 200 && data.data.family_members) {
        setFamilyMembers(data.data.family_members);
      }
      // 检查是否是管理员
      checkAdmin();
    } catch (error) {
      console.error('Failed to fetch family members:', error);
    }
  };

  // 获取贡献统计
  const fetchContributions = async () => {
    if (!babyId) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(
        `${getApiBaseUrl()}/api/stats/baby/${babyId}/ranking`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      if (data.code === 200) {
        setContributions(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch contributions:', error);
    }
  };

  // 监听刷新贡献榜事件
  useEffect(() => {
    const handleRefreshContributions = () => {
      if (babyId) {
        fetchContributions();
      }
    };

    window.addEventListener('refresh-contributions', handleRefreshContributions);

    return () => {
      window.removeEventListener('refresh-contributions', handleRefreshContributions);
    };
  }, [babyId]);

  // 初始化：获取宝宝信息和家庭成员
  useEffect(() => {
    isMounted.current = true;

    // 如果已有 baby_id，直接从 localStorage 读取并设置 showBabyProfile 为 false
    const storedBabyId = storage.getBabyId();

    if (storedBabyId) {
      setBabyId(storedBabyId);
      setShowBabyProfile(false);
      // 仍然需要获取 babyInfo 以显示宝宝名称和年龄
      fetchBabyInfo();
      return;
    }

    // 如果有标记跳过获取（用户已关联宝宝点击取消），只跳过时光轴和家庭成员
    if (sessionStorage.getItem('babyProfileSkipFetch') === 'true') {
      sessionStorage.removeItem('babyProfileSkipFetch');
      fetchBabyInfo();
      return;
    }

    // 如果刚创建完宝宝档案，跳过时光轴和家庭成员获取
    if (sessionStorage.getItem('babyProfileCreated') === 'true') {
      sessionStorage.removeItem('babyProfileCreated');
      fetchBabyInfo();
      return;
    }

    // 清理 sessionStorage 标记（防止遗留）
    sessionStorage.removeItem('babyProfileNavigatingBack');

    // 如果是从 baby profile 页面返回的，跳过获取宝宝信息
    if (isReturningFromBabyProfile.current) {
      isReturningFromBabyProfile.current = false;
      fetchFamilyMembers();
      fetchContributions();
    } else {
      fetchBabyInfo();
    }

    return () => {
      isMounted.current = false;
    };
  }, []); // 只在挂载时执行一次

  // 当 babyId 变化时获取时光轴和家庭成员
  useEffect(() => {
    if (babyId) {
      fetchTimeline();
      fetchFamilyMembers();
      fetchContributions();
      fetchBabies();
    }
  }, [babyId]);

  const handleAddRecord = () => {
    if (!babyId) {
      messageApi.warning('请先创建宝宝档案');
      return;
    }
    setRecordModalVisible(true);
  };

  const handleDeleteRecord = (recordId: number) => {
    setRecordToDelete(recordId);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!recordToDelete) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(
        `${getApiBaseUrl()}/api/growth-record/${recordToDelete}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      if (data.code === 200) {
        messageApi.success('删除成功');
        setRecords(records.filter(r => r.id !== recordToDelete));
      } else {
        messageApi.error(data.message || '删除失败');
      }
    } catch (error) {
      messageApi.error('删除失败，请重试');
    } finally {
      setDeleteModalVisible(false);
      setRecordToDelete(null);
    }
  };

  const handleRecordSuccess = () => {
    setRecordModalVisible(false);
    fetchTimeline();
  };

  const handleAddBaby = () => {
    // 使用 BabyProfilePage 组件来创建新宝宝
    setShowBabyProfile(true);
    isReturningFromBabyProfile.current = false;
  };

  // 处理宝宝切换
  const handleBabyChange = (id: number) => {
    setBabyId(id);
    storage.setBabyId(id);
    // 获取新宝宝的详细信息
    const selectedBaby = babies.find(b => b.id === id);
    if (selectedBaby) {
      setBabyInfo(selectedBaby);
    }
  };

  // 上传头像
  const handleUploadAvatar = async (file: File) => {
    try {
      const token = localStorage.getItem('token');
      if (!token || !babyId) {
        messageApi.error('请先登录或选择宝宝');
        return false;
      }

      const formData = new FormData();
      formData.append('avatar', file);

      const response = await fetch(`${getApiBaseUrl()}/api/baby/${babyId}/avatar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (data.code === 200) {
        messageApi.success('头像上传成功');
        // 更新 babyInfo
        if (babyInfo) {
          setBabyInfo({ ...babyInfo, avatar_url: data.data.avatar_url });
        }
        // 更新 babies 列表
        setBabies(babies.map(b =>
          b.id === babyId ? { ...b, avatar_url: data.data.avatar_url } : b
        ));
      } else {
        messageApi.error(data.message || '上传失败');
      }
    } catch (error) {
      console.error('Failed to upload avatar:', error);
      messageApi.error('上传失败，请重试');
    }
    return false;
  };

  // 切换背景音乐
  const toggleMusic = () => {
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      audioRef.current?.play();
      setIsPlaying(true);
    }
  };

  // 页面卸载时停止音乐
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // 获取导出预览
  const fetchExportPreview = async () => {
    if (!babyId) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${getApiBaseUrl()}/api/export/preview?baby_id=${babyId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.code === 200) {
        setExportPreview(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch export preview:', error);
    }
  };

  // 打开导出弹窗
  const handleOpenExport = () => {
    fetchExportPreview();
    setExportModalVisible(true);
  };

  // 导出 PDF
  const handleExportPDF = async () => {
    if (!babyId) {
      message.error('请选择宝宝');
      return;
    }
    setExportLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${getApiBaseUrl()}/api/export/pdf?baby_id=${babyId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // 下载 PDF 文件
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${babyInfo?.name || '宝宝'}-成长日记-${dayjs().format('YYYYMMDD')}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        message.success('导出成功！');
        setExportModalVisible(false);
      } else {
        const data = await response.json();
        message.error(data.message || '导出失败');
      }
    } catch (error) {
      console.error('Failed to export PDF:', error);
      message.error('导出失败，请重试');
    } finally {
      setExportLoading(false);
    }
  };

  // 计算宝宝年龄（天数）- 缓存结果
  const babyAgeInDays = useMemo(() => {
    if (!babyInfo?.birth_date) return 0;
    return dayjs().startOf('day').diff(dayjs(babyInfo.birth_date).startOf('day'), 'day');
  }, [babyInfo?.birth_date]);

  // 计算贡献榜总记录数和百分比 - 缓存结果
  const contributionsWithPercentage = useMemo(() => {
    const totalRecords = contributions.reduce((sum, c) => sum + c.record_count, 0);
    const rankColors = ['#FFD700', '#C0C0C0', '#CD7F32'];
    return contributions.map((item, index) => {
      const percentage = totalRecords > 0 ? (item.record_count / totalRecords * 100) : 0;
      return {
        ...item,
        percentage,
        rankColor: index < 3 ? rankColors[index] : '#1890ff',
        rank: index,
      };
    });
  }, [contributions]);

  // 按用户分组的记录 - 缓存结果
  const groupedRecords = useMemo(() => {
    const recordsByUser: Record<number, GrowthRecord[]> = {};
    records.forEach((record) => {
      if (!recordsByUser[record.user_id]) {
        recordsByUser[record.user_id] = [];
      }
      recordsByUser[record.user_id].push(record);
    });

    // 按每个分组的最新记录时间排序，最新的在最前面
    return Object.entries(recordsByUser).sort((a, b) => {
      const latestTimeA = Math.max(...a[1].map(r => new Date(r.created_at).getTime()));
      const latestTimeB = Math.max(...b[1].map(r => new Date(r.created_at).getTime()));
      return latestTimeB - latestTimeA;
    });
  }, [records]);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
        color: '#667eea'
      }}>
        加载中...
      </div>
    );
  }

  return (
    <div className="timeline-page">
      {contextHolder}

      {/* 背景音乐 - 宝宝巴士风格儿童音乐 */}
      <audio
        ref={audioRef}
        loop
        src={bgmSrc}
      />

      {/* 音乐控制按钮 */}
      <div className="music-control">
        <Tooltip title={isPlaying ? '关闭音乐' : '播放音乐'}>
          <div
            className={`music-btn ${isPlaying ? 'playing' : ''}`}
            onClick={toggleMusic}
          >
            {isPlaying ? (
              <PauseCircleOutlined twoToneColor="#ffd700" style={{ fontSize: '24px' }} />
            ) : (
              <PlayCircleOutlined style={{ fontSize: '24px', color: '#667eea' }} />
            )}
          </div>
        </Tooltip>
      </div>

      {/* 装饰元素 - 漂浮的气球 */}
      <div className="decorations">
        <div className="floating-balloon" style={{ left: '5%', animationDelay: '0s' }}>🎈</div>
        <div className="floating-balloon" style={{ left: '15%', animationDelay: '2s' }}>⭐</div>
        <div className="floating-balloon" style={{ left: '25%', animationDelay: '4s' }}>🎈</div>
        <div className="floating-balloon" style={{ left: '85%', animationDelay: '1s' }}>🌟</div>
        <div className="floating-balloon" style={{ left: '92%', animationDelay: '3s' }}>🎈</div>
        <div className="floating-balloon" style={{ left: '78%', animationDelay: '5s' }}>✨</div>
      </div>

      {/* 云朵装饰 */}
      <div className="cloud-decoration cloud-1">☁️</div>
      <div className="cloud-decoration cloud-2">☁️</div>
      <div className="cloud-decoration cloud-3">☁️</div>

      {/* 小动物装饰 */}
      <div className="animal-decoration animal-1">🐰</div>
      <div className="animal-decoration animal-2">🐻</div>
      <div className="animal-decoration animal-3">🐼</div>

      {showBabyProfile ? (
        <BabyProfilePage
          onCancel={() => {
            isReturningFromBabyProfile.current = true;
            setShowBabyProfile(false);
          }}
        />
      ) : (
        <>
          {/* 头部区域 */}
          <div className="page-header">
            <div className="header-content">
              <div className="baby-info">
                <Upload
                  showUploadList={false}
                  beforeUpload={handleUploadAvatar}
                  accept="image/*"
                  disabled={!babyId}
                >
                  <div className="baby-avatar" style={{ position: 'relative', cursor: 'pointer' }}>
                    {babyInfo?.avatar_url ? (
                      <img
                        src={`${getApiBaseUrl()}${babyInfo.avatar_url}`}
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
                      background: 'rgba(102, 126, 234, 0.9)',
                      borderRadius: '50%',
                      width: '24px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <CameraOutlined style={{ color: 'white', fontSize: '12px' }} />
                    </div>
                  </div>
                </Upload>
                <div className="baby-details">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <h1 className="baby-name">{babyInfo?.name || '宝宝时光轴'}</h1>
                    {/* 宝宝选择下拉框 */}
                    {babies.length > 1 && (
                      <Select
                        value={babyId || undefined}
                        onChange={handleBabyChange}
                        style={{ width: 140 }}
                        size="large"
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
                      <span className="age-tag">
                        {babyAgeInDays}天
                      </span>
                      <span className="birth-date">
                        {dayjs(babyInfo.birth_date).format('YYYY 年 MM 月 DD 日')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <Space>
                <Button
                  type="default"
                  size="large"
                  icon={<PlusOutlined />}
                  onClick={handleAddRecord}
                  disabled={!babyId}
                >
                  添加记录
                </Button>
                <Button
                  type="default"
                  size="large"
                  icon={<FilePdfOutlined />}
                  onClick={handleOpenExport}
                  disabled={!babyId || records.length === 0}
                >
                  导出日记
                </Button>
                <Button
                  type="default"
                  size="large"
                  icon={<GiftOutlined />}
                  onClick={handleAddBaby}
                >
                  添加宝宝
                </Button>
                {babyId && isAdmin && (
                  <Button
                    type="primary"
                    size="large"
                    icon={<SettingOutlined />}
                    onClick={() => setShowManagement(true)}
                  >
                    家庭管理
                  </Button>
                )}
              </Space>
            </div>
          </div>

          {/* 统计信息卡片 */}
          {contributions.length > 0 && (
            <div className="stats-section">
              <div className="stats-header">
                <FireOutlined className="stats-icon" />
                <span className="stats-title">家庭贡献榜</span>
              </div>
              <div className="stats-cards">
                {contributionsWithPercentage.map((item, index) => (
                  <Card
                    key={item.user_id}
                    className={`stats-card ${index < 3 ? 'top-rank' : ''}`}
                    size="small"
                    hoverable
                  >
                    <div className="stats-card-content">
                      <div className="stats-rank">
                        {index < 3 ? (
                          <TrophyOutlined style={{ color: item.rankColor, fontSize: '20px' }} />
                        ) : (
                          <span className="rank-number">{index + 1}</span>
                        )}
                      </div>
                      <div className="stats-member">
                        <div className="stats-role-icon">{ROLE_ICONS_CONST[item.role] || '👤'}</div>
                        <div className="stats-member-info">
                          <div className="stats-member-name">{item.name}</div>
                          <div className="stats-member-role">{item.role}</div>
                        </div>
                      </div>
                      <div className="stats-count">
                        <div className="stats-record-count">{item.record_count}</div>
                        <div className="stats-record-label">条记录</div>
                      </div>
                    </div>
                    <Progress
                      percent={item.percentage}
                      strokeColor={item.rankColor}
                      showInfo={false}
                      size="small"
                    />
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 时光轴区域 */}
          <div className="timeline-content">
            <div className="timeline-container">
              {records.length === 0 ? (
                <Empty
                  description={
                    babyId
                      ? '还没有成长记录，点击上方按钮添加第一条记录吧！'
                      : '请先创建宝宝档案'
                  }
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ) : (
                <Timeline
                  mode="left"
                  className="custom-timeline"
                >
                  {/* 按家庭成员分组 */}
                  {groupedRecords.map(([userId, groupRecords]) => {
                    const member = familyMembers.find((m) => m.id === parseInt(userId));
                    const roleName = member?.role || '其他';
                    const roleIcon = ROLE_ICONS_CONST[roleName] || ROLE_ICONS_CONST['其他'];

                    // 按日期分组
                    const recordsByDate: Record<string, GrowthRecord[]> = {};
                    groupRecords.forEach((record) => {
                      const dateStr = dayjs(record.created_at).format('YYYY-MM-DD');
                      if (!recordsByDate[dateStr]) {
                        recordsByDate[dateStr] = [];
                      }
                      recordsByDate[dateStr].push(record);
                    });

                    // 按日期排序（最新的在前面）
                    const sortedDates = Object.keys(recordsByDate).sort((a, b) => {
                      return new Date(b).getTime() - new Date(a).getTime();
                    });

                    const today = dayjs().format('YYYY-MM-DD');

                    return (
                      <div key={userId} className="user-group">
                        <div className="group-header">
                          <div className="group-role">
                            <span className="role-icon">{roleIcon}</span>
                            <span className="role-name">{member?.name || '未知'}</span>
                            <span className="role-text">{roleName}</span>
                          </div>
                          <Tag color="blue">{roleName}</Tag>
                        </div>
                        {sortedDates.map((dateStr) => {
                          const dateRecords = recordsByDate[dateStr];
                          const isToday = dateStr === today;
                          const groupKey = `${userId}_${dateStr}`;
                          const isExpanded = expandedGroups[groupKey] !== undefined
                            ? expandedGroups[groupKey]
                            : isToday;

                          return (
                            <div key={dateStr} className="date-group">
                              <div
                                className="date-header"
                                onClick={() => {
                                  setExpandedGroups(prev => ({
                                    ...prev,
                                    [groupKey]: !isExpanded,
                                  }));
                                }}
                                style={{ cursor: 'pointer' }}
                              >
                                <span className="date-text">{dateStr}</span>
                                <span className="record-count">({dateRecords.length}条记录)</span>
                                <DownOutlined
                                  className={`expand-icon ${isExpanded ? 'expanded' : ''}`}
                                />
                              </div>
                              {isExpanded && (
                                <div className="date-records">
                                  {dateRecords.map((record) => (
                                    <Timeline.Item
                                      key={record.id}
                                      color={getTagColor(record.tags)}
                                      dot={<CaretRightOutlined style={{ fontSize: '16px' }} />}
                                    >
                                      <Card
                                        size="small"
                                        className="record-card"
                                        hoverable
                                      >
                                        <div className="record-header">
                                          <div className="record-meta">
                                            <span className="record-time">
                                              {dayjs(record.created_at).format('YYYY-MM-DD HH:mm')}
                                            </span>
                                            <Space>
                                              {record.tags?.map((tag) => (
                                                <Tag key={tag} color={getTagColor([tag])}>
                                                  {tag}
                                                </Tag>
                                              ))}
                                            </Space>
                                          </div>
                                        </div>
                                        <div className="record-content">
                                          {record.content}
                                        </div>
                                        {/* 媒体文件显示 */}
                                        {record.media && record.media.length > 0 && (
                                          <div className="record-media">
                                            <Space wrap size="small">
                                              {record.media.map((media: MediaItem, index: number) => (
                                                <div key={index} className="media-item">
                                                  {media.type === 'image' ? (
                                                    <Image
                                                      src={`${getApiBaseUrl()}${media.url}`}
                                                      alt={`记录图片 ${index + 1}`}
                                                      style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 8 }}
                                                      preview={{
                                                        src: `${getApiBaseUrl()}${media.url}`,
                                                      }}
                                                    />
                                                  ) : (
                                                    <video
                                                      src={`${getApiBaseUrl()}${media.url}`}
                                                      style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 8 }}
                                                      controls
                                                    />
                                                  )}
                                                </div>
                                              ))}
                                            </Space>
                                          </div>
                                        )}
                                        {record.user_id === currentUserId && (
                                          <Button
                                            type="text"
                                            size="small"
                                            danger
                                            icon={<DeleteOutlined />}
                                            onClick={() => handleDeleteRecord(record.id)}
                                            className="delete-btn"
                                          >
                                            删除
                                          </Button>
                                        )}
                                      </Card>
                                    </Timeline.Item>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </Timeline>
              )}
            </div>
          </div>

          {/* 添加记录弹窗 */}
          <RecordForm
            visible={recordModalVisible}
            babyId={babyId || 0}
            onSuccess={handleRecordSuccess}
            onClose={() => setRecordModalVisible(false)}
          />

          {/* 删除确认弹窗 */}
          <Modal
            title="确认删除"
            open={deleteModalVisible}
            onOk={confirmDelete}
            onCancel={() => setDeleteModalVisible(false)}
            okText="确认"
            cancelText="取消"
            destroyOnHidden
          >
            <p>确定要删除这条成长记录吗？删除后无法恢复。</p>
          </Modal>

          {/* 导出 PDF 弹窗 */}
          <Modal
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FilePdfOutlined style={{ color: '#ff4d4f', fontSize: '20px' }} />
                导出宝宝日记
              </div>
            }
            open={exportModalVisible}
            onCancel={() => setExportModalVisible(false)}
            onOk={handleExportPDF}
            okText="导出 PDF"
            cancelText="取消"
            okButtonProps={{ loading: exportLoading }}
            destroyOnHidden
          >
            {exportPreview ? (
              <div className="export-preview">
                <div style={{ marginBottom: '16px' }}>
                  <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>{exportPreview.baby_name}的成长日记</h3>
                  <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
                    导出包含所有家庭成员的记录，按时间顺序排列
                  </p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                  <div style={{ padding: '12px', background: '#f5f5f5', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', color: '#999' }}>记录总数</div>
                    <div style={{ fontSize: '24px', fontWeight: 600, color: '#667eea' }}>{exportPreview.record_count} 条</div>
                  </div>
                  <div style={{ padding: '12px', background: '#f5f5f5', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', color: '#999' }}>图片数量</div>
                    <div style={{ fontSize: '24px', fontWeight: 600, color: '#52c41a' }}>{exportPreview.image_count} 张</div>
                  </div>
                  <div style={{ padding: '12px', background: '#f5f5f5', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', color: '#999' }}>视频数量</div>
                    <div style={{ fontSize: '24px', fontWeight: 600, color: '#1890ff' }}>{exportPreview.video_count} 个</div>
                  </div>
                  <div style={{ padding: '12px', background: '#f5f5f5', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', color: '#999' }}>时间跨度</div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#333' }}>
                      {exportPreview.earliest_date} ~ {exportPreview.latest_date}
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: '16px', padding: '12px', background: '#fff7e6', borderRadius: '8px', border: '1px solid #ffd591' }}>
                  <p style={{ margin: 0, fontSize: '13px', color: '#666' }}>
                    ℹ️ PDF 包含所有记录的文字内容，图片和视频将在 PDF 中以附件形式提示查看
                  </p>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <div style={{ color: '#999' }}>加载中...</div>
              </div>
            )}
          </Modal>

          {/* 家庭管理 Drawer */}
          <Drawer
            title={
              <Space>
                <SettingOutlined />
                <span>家庭管理</span>
              </Space>
            }
            placement="right"
            width={500}
            open={showManagement}
            onClose={() => setShowManagement(false)}
            destroyOnClose
          >
            {babyId && (
              <FamilyManagementPanel babyId={babyId} />
            )}
          </Drawer>
        </>
      )}
    </div>
  );
};

// 根据标签获取对应颜色
function getTagColor(tags?: string[]): string {
  if (!tags || tags.length === 0) return 'blue';

  const milestoneColors: Record<string, string> = {
    '第一次抬头': 'green',
    '第一次笑': 'green',
    '翻身': 'orange',
    '爬行': 'orange',
    '满月': 'cyan',
    '百日': 'gold',
    '百日快乐': 'gold',
    '第一周': 'blue',
    '第二周': 'blue',
    '第三周': 'blue',
  };

  for (const tag of tags) {
    if (milestoneColors[tag]) {
      return milestoneColors[tag];
    }
  }

  return 'blue';
}

export default TimelinePage;
