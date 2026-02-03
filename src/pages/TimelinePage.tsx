import React, { useState, useEffect, useRef } from 'react';
import { Timeline, Card, Button, Space, Tag, Empty, message, Modal } from 'antd';
import { PlusOutlined, CaretRightOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { GrowthRecord, Baby, FamilyMember } from '../types';
import RecordForm from '../components/RecordForm';
import BabyProfilePage from './BabyProfilePage';
import './TimelinePage.css';

// 角色名称映射（带图标）
const ROLE_ICONS: Record<string, string> = {
  '爸爸': '👨',
  '妈妈': '👩',
  '爷爷': '👴',
  '奶奶': '👵',
  '姥姥': '👵',
  '姥爷': '👴',
  '哥哥': '👦',
  '姐姐': '👧',
  '其他': '👤',
};

// 角色排序值
function getRoleSortValue(role: string): number {
  const sortMap: Record<string, number> = {
    '爸爸': 1,
    '妈妈': 2,
    '哥哥': 3,
    '姐姐': 4,
    '爷爷': 5,
    '奶奶': 6,
    '姥姥': 7,
    '姥爷': 8,
  };
  return sortMap[role] || 99;
}

const TimelinePage: React.FC = () => {
  const [records, setRecords] = useState<GrowthRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [babyId, setBabyId] = useState<number | null>(null);
  const [babyInfo, setBabyInfo] = useState<Baby | null>(null);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [recordModalVisible, setRecordModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<number | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const isMounted = useRef(true);
  const isReturningFromBabyProfile = useRef(false);
  const [showBabyProfile, setShowBabyProfile] = useState(false);

  // 获取宝宝信息
  const fetchBabyInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('No token found');
        messageApi.error('未登录，请重新登录');
        return;
      }

      console.log('Fetching baby info with token:', token.substring(0, 20) + '...');

      const response = await fetch('http://localhost:8080/api/baby/current', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);

      if (!isMounted.current) return;

      if (data.code === 200) {
        setBabyInfo(data.data);
        setBabyId(data.data.id);
        setShowBabyProfile(false);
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
        `http://localhost:8080/api/growth-record/timeline?baby_id=${babyId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      const data = await response.json();
      console.log('Timeline data:', data);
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
        `http://localhost:8080/api/baby/${babyId}`,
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
    } catch (error) {
      console.error('Failed to fetch family members:', error);
    }
  };

  // 初始化：获取宝宝信息和家庭成员
  useEffect(() => {
    isMounted.current = true;

    // 如果是从 baby profile 页面返回的，跳过获取宝宝信息
    if (isReturningFromBabyProfile.current) {
      isReturningFromBabyProfile.current = false;
      fetchFamilyMembers();
    } else {
      fetchBabyInfo();
    }

    return () => {
      isMounted.current = false;
    };
  }, []); // 只在挂载时执行一次

  // 当babyId变化时获取时光轴和家庭成员
  useEffect(() => {
    if (babyId) {
      fetchTimeline();
      fetchFamilyMembers();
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
        `http://localhost:8080/api/growth-record/${recordToDelete}`,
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

      {showBabyProfile ? (
        <BabyProfilePage
          onCancel={() => {
            isReturningFromBabyProfile.current = true;
          }}
        />
      ) : (
        <>
          {/* 头部区域 */}
          <div className="page-header">
            <div className="header-content">
              <div className="baby-info">
                <div className="baby-avatar">
                  <span className="avatar-letter">
                    {babyInfo?.name ? babyInfo.name.charAt(0) : '宝'}
                  </span>
                </div>
                <div className="baby-details">
                  <h1 className="baby-name">{babyInfo?.name || '宝宝时光轴'}</h1>
                  {babyInfo?.birth_date && (
                    <div className="baby-age-info">
                      <span className="age-tag">
                        {dayjs().diff(dayjs(babyInfo.birth_date), 'day')}天
                      </span>
                      <span className="birth-date">
                        {dayjs(babyInfo.birth_date).format('YYYY年MM月DD日')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <Button
                type="primary"
                size="large"
                icon={<PlusOutlined />}
                onClick={handleAddRecord}
                disabled={!babyId}
              >
                添加记录
              </Button>
            </div>
          </div>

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
                  {(() => {
                    // 将记录按用户ID分组
                    const recordsByUser: Record<number, GrowthRecord[]> = {};
                    records.forEach((record) => {
                      if (!recordsByUser[record.user_id]) {
                        recordsByUser[record.user_id] = [];
                      }
                      recordsByUser[record.user_id].push(record);
                    });

                    // 按角色对分组进行排序：爸爸妈妈在前，爷爷奶奶在后
                    const sortedGroups = Object.entries(recordsByUser).sort((a, b) => {
                      const roleA = getRoleSortValue(a[1][0].member_role || '其他');
                      const roleB = getRoleSortValue(b[1][0].member_role || '其他');
                      return roleA - roleB;
                    });

                    return sortedGroups.map(([userId, groupRecords]) => {
                      const member = familyMembers.find((m) => m.id === parseInt(userId));
                      const roleName = member?.role || '其他';
                      const roleIcon = ROLE_ICONS[roleName] || ROLE_ICONS['其他'];

                      // 按日期对记录排序
                      groupRecords.sort((a, b) =>
                        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
                      );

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
                          {groupRecords.map((record) => (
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
                              </Card>
                            </Timeline.Item>
                          ))}
                        </div>
                      );
                    });
                  })()}
                </Timeline>
              )}
            </div>
          </div>

          {/* 添加记录弹窗 */}
          <RecordForm
            visible={recordModalVisible}
            babyId={babyId || 0}
            onSuccess={handleRecordSuccess}
          />

          {/* 删除确认弹窗 */}
          <Modal
            title="确认删除"
            open={deleteModalVisible}
            onOk={confirmDelete}
            onCancel={() => setDeleteModalVisible(false)}
            okText="确认"
            cancelText="取消"
          >
            <p>确定要删除这条成长记录吗？删除后无法恢复。</p>
          </Modal>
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
