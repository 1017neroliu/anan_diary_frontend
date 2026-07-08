import React, { useState, useEffect } from 'react';
import { Card, Button, message, Typography, Space, Tag, Tooltip, Modal } from 'antd';
import {
  QrcodeOutlined,
  CopyOutlined,
  CheckOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  ShareAltOutlined,
} from '@ant-design/icons';
import { invitationAPI } from '../services/invitation.api';
import type { Invitation } from '../types';
import './InviteCodePanel.css';

const { Text, Paragraph } = Typography;

interface InviteCodePanelProps {
  babyId: number;
  isAdmin?: boolean;
}

const InviteCodePanel: React.FC<InviteCodePanelProps> = ({ babyId, isAdmin = false }) => {
  const [loading, setLoading] = useState(false);
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [copied, setCopied] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [historyList, setHistoryList] = useState<Invitation[]>([]);

  // 获取活跃邀请码
  const fetchInvitation = async () => {
    setLoading(true);
    try {
      const res = await invitationAPI.getActive(babyId);
      if (res.data.code === 200 && res.data.data) {
        setInvitation(res.data.data);
      }
    } catch (error: any) {
      if (error.message?.includes('暂无邀请码')) {
        setInvitation(null);
      }
    } finally {
      setLoading(false);
    }
  };

  // 获取邀请码历史
  const fetchHistory = async () => {
    try {
      const res = await invitationAPI.getList(babyId);
      if (res.data.code === 200 && res.data.data) {
        setHistoryList(res.data.data);
      }
    } catch (error: any) {
      console.error('Failed to fetch invitation history:', error);
    }
  };

  useEffect(() => {
    fetchInvitation();
  }, [babyId]);

  // 生成邀请码
  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await invitationAPI.generate(babyId);
      if (res.data.code === 200) {
        message.success('邀请码生成成功');
        fetchInvitation();
      }
    } catch (error: any) {
      message.error(error.message || '生成失败');
    } finally {
      setLoading(false);
    }
  };

  // 撤销邀请码
  const handleRevoke = () => {
    Modal.confirm({
      title: '确认撤销邀请码？',
      icon: <ExclamationCircleOutlined />,
      content: '撤销后，该邀请码将失效，其他人无法再通过此邀请码加入家庭',
      okText: '确认撤销',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: async () => {
        setLoading(true);
        try {
          const res = await invitationAPI.revoke(babyId);
          if (res.data.code === 200) {
            message.success('邀请码已撤销');
            setInvitation(null);
          }
        } catch (error: any) {
          message.error(error.message || '撤销失败');
        } finally {
          setLoading(false);
        }
      },
    });
  };

  // 复制邀请码
  const handleCopy = async () => {
    if (!invitation) return;
    try {
      await navigator.clipboard.writeText(invitation.code);
      setCopied(true);
      message.success('邀请码已复制到剪贴板');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      message.error('复制失败');
    }
  };

  // 获取状态标签颜色
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'green';
      case 'expired':
        return 'gray';
      case 'revoked':
        return 'red';
      default:
        return 'default';
    }
  };

  // 获取状态文本
  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return '有效';
      case 'expired':
        return '已过期';
      case 'revoked':
        return '已撤销';
      default:
        return status;
    }
  };

  if (!isAdmin) {
    return (
      <Card className="invite-code-panel" title="邀请码" size="small">
        <div className="invite-content">
          <Text type="secondary">只有宝宝创建者可以生成邀请码</Text>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card
        className="invite-code-panel"
        title={
          <Space>
            <QrcodeOutlined />
            <span>邀请码管理</span>
          </Space>
        }
        size="small"
        extra={
          <Button type="link" size="small" onClick={() => { fetchHistory(); setShowHistory(true); }}>
            查看历史
          </Button>
        }
      >
        <div className="invite-content">
          {invitation ? (
            <div className="invite-active">
              <div className="invite-code-display">
                <Text type="secondary">当前邀请码</Text>
                <div className="code-box">
                  <Text className="code-text">{invitation.code}</Text>
                  <Tooltip title={copied ? '已复制' : '复制'}>
                    <Button
                      type="text"
                      icon={copied ? <CheckOutlined /> : <CopyOutlined />}
                      onClick={handleCopy}
                    />
                  </Tooltip>
                </div>
              </div>

              <div className="invite-stats">
                <Space split={<span>|</span>}>
                  <div>
                    <Text type="secondary">已使用 </Text>
                    <Text strong>{invitation.used_count}</Text>
                    <Text type="secondary">/{invitation.max_uses} 次</Text>
                  </div>
                  <div>
                    <Tag color={getStatusColor(invitation.status)}>
                      {getStatusText(invitation.status)}
                    </Tag>
                  </div>
                </Space>
              </div>

              <div className="invite-actions">
                <Space>
                  <Tooltip title="分享邀请码给家人">
                    <Button
                      icon={<ShareAltOutlined />}
                      onClick={handleCopy}
                    >
                      分享邀请码
                    </Button>
                  </Tooltip>
                  <Button
                    danger
                    icon={<DeleteOutlined />}
                    onClick={handleRevoke}
                    loading={loading}
                  >
                    撤销邀请码
                  </Button>
                </Space>
              </div>
            </div>
          ) : (
            <div className="invite-empty">
              <QrcodeOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
              <Paragraph type="secondary">
                暂无活跃邀请码
              </Paragraph>
              <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
                生成邀请码后，分享给家人，他们可以通过邀请码加入家庭
              </Text>
              <Button
                type="primary"
                icon={<QrcodeOutlined />}
                onClick={handleGenerate}
                loading={loading}
              >
                生成邀请码
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* 历史记录弹窗 */}
      <Modal
        title="邀请码历史"
        open={showHistory}
        onCancel={() => setShowHistory(false)}
        footer={null}
        width={600}
      >
        <div className="invite-history">
          {historyList.length === 0 ? (
            <Text type="secondary">暂无历史记录</Text>
          ) : (
            <div className="history-list">
              {historyList.map((item) => (
                <Card key={item.id} size="small" className="history-item">
                  <Space direction="vertical" style={{ width: '100%' }} size="small">
                    <div className="history-header">
                      <Text strong className="history-code">{item.code}</Text>
                      <Tag color={getStatusColor(item.status)}>
                        {getStatusText(item.status)}
                      </Tag>
                    </div>
                    <div className="history-info">
                      <Space split={<span>|</span>} size="small">
                        <Text type="secondary">
                          使用：{item.used_count}/{item.max_uses}
                        </Text>
                        <Text type="secondary">
                          创建：{new Date(item.created_at).toLocaleDateString()}
                        </Text>
                      </Space>
                    </div>
                  </Space>
                </Card>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </>
  );
};

export default InviteCodePanel;
