import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Tag, Space, message, Typography, Modal, Input, Empty, Badge } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  UserAddOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { approvalAPI } from '../services/approval.api';
import type { MembershipApproval } from '../types';
import { ROLE_ICONS } from '../types';
import './ApprovalPanel.css';

const { Text } = Typography;
const { TextArea } = Input;

interface ApprovalPanelProps {
  babyId: number;
  isAdmin?: boolean;
  onApprovalChange?: () => void;
}

const ApprovalPanel: React.FC<ApprovalPanelProps> = ({ babyId, isAdmin = false, onApprovalChange }) => {
  const [loading, setLoading] = useState(false);
  const [approvals, setApprovals] = useState<MembershipApproval[]>([]);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [currentApproval, setCurrentApproval] = useState<MembershipApproval | null>(null);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject'>('approve');
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewing, setReviewing] = useState(false);

  // 获取待审批列表
  const fetchApprovals = async () => {
    setLoading(true);
    try {
      const res = await approvalAPI.getPending(babyId);
      if (res.data.code === 200 && res.data.data) {
        setApprovals(res.data.data);
      }
    } catch (error: any) {
      console.error('Failed to fetch approvals:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin && babyId) {
      fetchApprovals();
    }
  }, [babyId, isAdmin]);

  // 打开审批弹窗
  const showReviewModal = (approval: MembershipApproval, action: 'approve' | 'reject') => {
    setCurrentApproval(approval);
    setReviewAction(action);
    setReviewNotes('');
    setReviewModalVisible(true);
  };

  // 执行审批
  const handleReview = async () => {
    if (!currentApproval) return;

    setReviewing(true);
    try {
      let res;
      if (reviewAction === 'approve') {
        res = await approvalAPI.approve(currentApproval.id, reviewNotes);
      } else {
        res = await approvalAPI.reject(currentApproval.id, reviewNotes);
      }

      if (res.data.code === 200) {
        message.success(reviewAction === 'approve' ? '已通过申请' : '已拒绝申请');
        setReviewModalVisible(false);
        fetchApprovals();
        onApprovalChange?.();
      }
    } catch (error: any) {
      message.error(error.message || '操作失败');
    } finally {
      setReviewing(false);
    }
  };

  // 获取状态标签
  const getStatusTag = (status: string) => {
    const config: Record<string, { color: string; text: string; icon: React.ReactNode }> = {
      pending: { color: 'gold', text: '待审批', icon: <ClockCircleOutlined /> },
      approved: { color: 'green', text: '已通过', icon: <CheckCircleOutlined /> },
      rejected: { color: 'red', text: '已拒绝', icon: <CloseCircleOutlined /> },
      cancelled: { color: 'gray', text: '已取消', icon: <CloseCircleOutlined /> },
    };
    const cfg = config[status] || { color: 'default', text: status, icon: null };
    return (
      <Tag color={cfg.color} icon={cfg.icon}>
        {cfg.text}
      </Tag>
    );
  };

  // 表格列定义
  const columns = [
    {
      title: '申请人',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: MembershipApproval) => (
        <Space>
          <span>{ROLE_ICONS[record.role] || '👤'}</span>
          <Text strong>{name}</Text>
        </Space>
      ),
    },
    {
      title: '申请角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => <Tag>{role}</Tag>,
    },
    {
      title: '申请理由',
      dataIndex: 'reason',
      key: 'reason',
      ellipsis: true,
      render: (reason?: string) => reason || '-',
    },
    {
      title: '申请时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (createdAt: string) => new Date(createdAt).toLocaleString('zh-CN'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: MembershipApproval) => (
        <Space size="small">
          {record.status === 'pending' && (
            <>
              <Button
                type="primary"
                size="small"
                icon={<CheckCircleOutlined />}
                onClick={() => showReviewModal(record, 'approve')}
              >
                通过
              </Button>
              <Button
                danger
                size="small"
                icon={<CloseCircleOutlined />}
                onClick={() => showReviewModal(record, 'reject')}
              >
                拒绝
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  if (!isAdmin) {
    return null;
  }

  return (
    <>
      <Card
        className="approval-panel"
        title={
          <Space>
            <UserAddOutlined />
            <span>审批管理</span>
            {approvals.length > 0 && (
              <Badge count={approvals.length} overflowCount={99} />
            )}
          </Space>
        }
        size="small"
      >
        <div className="approval-content">
          {approvals.length === 0 ? (
            <Empty description="暂无待审批申请" image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ) : (
            <Table
              columns={columns}
              dataSource={approvals}
              rowKey="id"
              loading={loading}
              pagination={false}
              size="small"
              scroll={{ x: 600 }}
            />
          )}
        </div>
      </Card>

      {/* 审批弹窗 */}
      <Modal
        title={reviewAction === 'approve' ? '通过申请' : '拒绝申请'}
        open={reviewModalVisible}
        onOk={handleReview}
        onCancel={() => setReviewModalVisible(false)}
        confirmLoading={reviewing}
        okButtonProps={{
          danger: reviewAction === 'reject',
          type: reviewAction === 'approve' ? 'primary' : 'default',
        }}
        okText={reviewAction === 'approve' ? '通过' : '拒绝'}
        width={400}
      >
        <div className="review-modal">
          {currentApproval && (
            <>
              <div className="review-info">
                <Text>申请人：<Text strong>{currentApproval.name}</Text></Text>
                <br />
                <Text>申请角色：<Tag>{currentApproval.role}</Tag></Text>
                {currentApproval.reason && (
                  <>
                    <br />
                    <Text>申请理由：{currentApproval.reason}</Text>
                  </>
                )}
              </div>
              <div className="review-notes">
                <Text style={{ marginBottom: 8, display: 'block' }}>
                  审批备注（可选）
                </Text>
                <TextArea
                  rows={3}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder={reviewAction === 'approve' ? '写下欢迎语...' : '说明拒绝原因...'}
                  maxLength={200}
                  showCount
                />
              </div>
            </>
          )}
        </div>
      </Modal>
    </>
  );
};

export default ApprovalPanel;
