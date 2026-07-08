import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Timeline, Tag, message, Modal, Card, Space, Button, Image, Spin } from 'antd';
import {
  CaretRightOutlined, DeleteOutlined, DownOutlined, GiftOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import type { GrowthRecord, MediaItem, FamilyMember } from '../types';
import { ROLE_ICONS } from '../types';
import { useAuth } from '../context/AuthContext';
import { useBaby } from '../context/BabyContext';
import { babyAPI } from '../services/baby.api';
import { recordAPI } from '../services/record.api';
import { statsAPI } from '../services/stats.api';
import { baseURL } from '../services/api';
import { getTagColor } from '../utils/tags';
import RecordForm from '../components/RecordForm';
import BabyProfilePage from './BabyProfilePage';
import FamilyManagementPanel from '../components/FamilyManagementPanel';
import TimelineHeader from '../components/TimelineHeader';
import TimelineStats from '../components/TimelineStats';
import type { ContributionItem } from '../components/TimelineStats';
import TimelineActions from '../components/TimelineActions';
import AudioPlayer from '../components/AudioPlayer';
import './TimelinePage.css';

const TimelinePage: React.FC = () => {
  const { user } = useAuth();
  const { currentBaby: babyInfo, babies, refreshBabies, switchBaby } = useBaby();
  const currentUserId = user?.id || 0;
  const [messageApi, contextHolder] = message.useMessage();

  // 状态
  const [records, setRecords] = useState<GrowthRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [babyId, setBabyId] = useState<number | null>(null);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [recordModalVisible, setRecordModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<number | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [contributions, setContributions] = useState<ContributionItem[]>([]);
  const [showBabyProfile, setShowBabyProfile] = useState(false);
  const [showManagement, setShowManagement] = useState(false);
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const isMounted = useRef(true);

  // --- data fetching helpers ---

  const checkAdmin = async (id: number) => {
    try {
      const res = await babyAPI.getById(id);
      const data = res.data;
      if (data.code === 200 && data.data) {
        setIsAdmin(data.data.user_id === currentUserId);
      }
    } catch { /* quiet */ }
  };

  const fetchRecords = async (id: number) => {
    setLoading(true);
    try {
      const res = await recordAPI.getTimeline(id);
      if (!isMounted.current) return;
      if (res.data.code === 200) {
        setRecords(res.data.data || []);
      }
    } catch {
      if (isMounted.current) messageApi.error('获取时光轴失败');
    } finally {
      if (isMounted.current) setLoading(false);
    }
  };

  const fetchFamilyMembers = async (id: number) => {
    try {
      const res = await babyAPI.getById(id);
      if (res.data.code === 200 && res.data.data?.family_members) {
        setFamilyMembers(res.data.data.family_members);
      }
    } catch { /* quiet */ }
  };

  const fetchContributions = async (id: number) => {
    try {
      const res = await statsAPI.getRanking(id);
      if (res.data.code === 200) {
        setContributions(res.data.data || []);
      }
    } catch { /* quiet */ }
  };

  // --- 监听贡献榜刷新事件 ---
  useEffect(() => {
    const handler = () => { if (babyId) fetchContributions(babyId); };
    window.addEventListener('refresh-contributions', handler);
    return () => window.removeEventListener('refresh-contributions', handler);
  }, [babyId]);

  // --- 初始化 / 宝宝切换 ---
  useEffect(() => {
    isMounted.current = true;

    // 使用 location state 判断来源
    const locState = (window.history.state as any)?.usr;
    const skipFetch = locState?.babyProfileSkipFetch;

    if (!babyInfo) {
      // 没有宝宝信息，尝试 /baby/current
      babyAPI.getCurrent().then((res) => {
        if (!isMounted.current) return;
        if (res.data.code === 200 && res.data.data) {
          const baby = res.data.data;
          setBabyId(baby.id);
          checkAdmin(baby.id);
          return Promise.all([fetchRecords(baby.id), fetchFamilyMembers(baby.id), fetchContributions(baby.id)]);
        } else if (res.data.code === 404) {
          setShowBabyProfile(true);
          setLoading(false);
        }
      }).catch(() => {
        if (isMounted.current) { setShowBabyProfile(true); setLoading(false); }
      });
    } else if (!skipFetch) {
      setBabyId(babyInfo.id);
      checkAdmin(babyInfo.id);
      fetchRecords(babyInfo.id);
      fetchFamilyMembers(babyInfo.id);
      fetchContributions(babyInfo.id);
    } else {
      setBabyId(babyInfo.id);
      checkAdmin(babyInfo.id);
      setLoading(false);
    }

    return () => { isMounted.current = false; };
  }, [babyInfo?.id]);

  // --- handlers ---

  const handleAddRecord = () => {
    if (!babyId) { messageApi.warning('请先创建宝宝档案'); return; }
    setRecordModalVisible(true);
  };

  const handleDeleteRecord = (id: number) => {
    setRecordToDelete(id);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!recordToDelete) return;
    try {
      const res = await recordAPI.delete(recordToDelete);
      if (res.data.code === 200) {
        messageApi.success('删除成功');
        setRecords((prev) => prev.filter((r) => r.id !== recordToDelete));
      } else {
        messageApi.error(res.data.message || '删除失败');
      }
    } catch {
      messageApi.error('删除失败，请重试');
    } finally {
      setDeleteModalVisible(false);
      setRecordToDelete(null);
    }
  };

  const handleRecordSuccess = () => {
    setRecordModalVisible(false);
    if (babyId) fetchRecords(babyId);
  };

  const handleBabyChange = (id: number) => {
    switchBaby(id);
    // 后续由 useBaby 更新触发 useEffect 重新获取
  };

  const handleUploadAvatar = async (file: File) => {
    if (!babyId) return false;
    try {
      const res = await babyAPI.uploadAvatar(babyId, file);
      if (res.data.code === 200 && res.data.data) {
        messageApi.success('头像上传成功');
        refreshBabies();
      } else {
        messageApi.error(res.data.message || '上传失败');
      }
    } catch {
      messageApi.error('上传失败，请重试');
    }
    return false;
  };

  const handleExportSuccess = () => {
    setExportModalVisible(false);
  };

  // --- grouping logic (moved from inline) ---
  const groupedRecords = useMemo(() => {
    const byUser: Record<number, GrowthRecord[]> = {};
    records.forEach((r) => {
      if (!byUser[r.user_id]) byUser[r.user_id] = [];
      byUser[r.user_id].push(r);
    });
    return Object.entries(byUser).sort((a, b) => {
      const tA = Math.max(...a[1].map((r) => new Date(r.created_at).getTime()));
      const tB = Math.max(...b[1].map((r) => new Date(r.created_at).getTime()));
      return tB - tA;
    });
  }, [records]);

  if (loading) {
    return (
      <div className="full-loading">
        <Spin size="large" />
        <span className="full-loading-text">加载中…</span>
      </div>
    );
  }

  return (
    <div className="timeline-page page-enter">
      {contextHolder}

      {/* 背景音乐 */}
      <AudioPlayer />

      {showBabyProfile ? (
        <BabyProfilePage
          onCancel={() => {
            setShowBabyProfile(false);
            if (babyId) {
              checkAdmin(babyId);
              fetchRecords(babyId);
              fetchFamilyMembers(babyId);
            }
          }}
        />
      ) : (
        <>
          {/* 头部区域 */}
          <TimelineHeader
            babyInfo={babyInfo}
            babyId={babyId}
            babies={babies}
            isAdmin={isAdmin}
            recordCount={records.length}
            onAddRecord={handleAddRecord}
            onExport={() => setExportModalVisible(true)}
            onAddBaby={() => setShowBabyProfile(true)}
            onManageFamily={() => setShowManagement(true)}
            onBabyChange={handleBabyChange}
            onUploadAvatar={handleUploadAvatar}
          />

          {/* 贡献榜 */}
          <TimelineStats contributions={contributions} />

          {/* 时光轴 */}
          <div className="timeline-content">
            <div className="timeline-container">
              {records.length === 0 ? (
                <div className="timeline-empty">
                  <div className="empty-icon">📝</div>
                  <h3 className="empty-title">
                    {babyId ? '还没有成长记录' : '请先创建宝宝档案'}
                  </h3>
                  <p className="empty-desc">
                    {babyId ? '点击上方按钮，记录宝宝的第一个珍贵瞬间吧' : '开始记录宝宝成长的点点滴滴'}
                  </p>
                </div>
              ) : (
                <Timeline mode="left" className="custom-timeline">
                  {groupedRecords.map(([userId, groupRecords]) => {
                    const member = familyMembers.find((m) => m.user_id === parseInt(userId));
                    const roleIcon = ROLE_ICONS[member?.role || '其他'] || '👤';

                    // 按日期分组
                    const recordsByDate: Record<string, GrowthRecord[]> = {};
                    groupRecords.forEach((r) => {
                      const d = dayjs(r.created_at).format('YYYY-MM-DD');
                      if (!recordsByDate[d]) recordsByDate[d] = [];
                      recordsByDate[d].push(r);
                    });
                    const sortedDates = Object.keys(recordsByDate).sort((a, b) => b.localeCompare(a));
                    const today = dayjs().format('YYYY-MM-DD');

                    return (
                      <div key={userId} className="user-group">
                        <div className="group-header">
                          <div className="group-role">
                            <span className="role-icon">{roleIcon}</span>
                            <span className="role-name">{member?.name || '未知'}</span>
                            <Tag color="blue">{member?.role || '其他'}</Tag>
                          </div>
                        </div>
                        {sortedDates.map((dateStr) => {
                          const dateRecords = recordsByDate[dateStr];
                          const isToday = dateStr === today;
                          const key = `${userId}_${dateStr}`;
                          const isExpanded = expandedGroups[key] !== undefined ? expandedGroups[key] : isToday;

                          return (
                            <div key={dateStr} className="date-group">
                              <div
                                className="date-header"
                                onClick={() => setExpandedGroups((p) => ({ ...p, [key]: !isExpanded }))}
                                style={{ cursor: 'pointer' }}
                              >
                                <span className="date-text">{dateStr}</span>
                                <span className="record-count">({dateRecords.length}条记录)</span>
                                <DownOutlined className={`expand-icon ${isExpanded ? 'expanded' : ''}`} />
                              </div>
                              {isExpanded && dateRecords.map((record) => (
                                <Timeline.Item
                                  key={record.id}
                                  color={getTagColor(record.tags)}
                                  dot={<CaretRightOutlined style={{ fontSize: '16px' }} />}
                                >
                                  <Card size="small" className="record-card" hoverable>
                                    <div className="record-header">
                                      <div className="record-meta">
                                        <span className="record-time">
                                          {dayjs(record.created_at).format('YYYY-MM-DD HH:mm')}
                                        </span>
                                        <Space>
                                          {record.tags?.map((tag) => (
                                            <Tag key={tag} color={getTagColor([tag])}>{tag}</Tag>
                                          ))}
                                        </Space>
                                      </div>
                                    </div>
                                    <div className="record-content">{record.content}</div>
                                    {record.media && record.media.length > 0 && (
                                      <div className="record-media">
                                        <Space wrap size="small">
                                          {record.media.map((media: MediaItem, idx: number) => (
                                            <div key={idx} className="media-item">
                                              {media.type === 'image' ? (
                                                <Image
                                                  src={`${baseURL}${media.url}`}
                                                  alt={`记录图片 ${idx + 1}`}
                                                  style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 8 }}
                                                  preview={{ src: `${baseURL}${media.url}` }}
                                                />
                                              ) : (
                                                <video
                                                  src={`${baseURL}${media.url}`}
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
            title="删除记录"
            open={deleteModalVisible}
            onOk={confirmDelete}
            onCancel={() => setDeleteModalVisible(false)}
            okText="确认删除"
            cancelText="取消"
            okButtonProps={{ danger: true }}
            destroyOnHidden
          >
            <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', margin: 0 }}>
              确定要删除这条成长记录吗？删除后无法恢复。
            </p>
          </Modal>

          {/* 导出弹窗 */}
          <TimelineActions
            visible={exportModalVisible}
            babyId={babyId}
            babyName={babyInfo?.name}
            onClose={() => setExportModalVisible(false)}
            onSuccess={handleExportSuccess}
          />

          {/* 家庭管理侧边栏 */}
          <Modal
            title={<Space><GiftOutlined style={{ color: 'var(--color-accent)' }} /><span>家庭管理</span></Space>}
            open={showManagement}
            onCancel={() => setShowManagement(false)}
            footer={null}
            width={540}
            destroyOnClose
          >
            {babyId && <FamilyManagementPanel babyId={babyId} />}
          </Modal>
        </>
      )}
    </div>
  );
};

export default TimelinePage;