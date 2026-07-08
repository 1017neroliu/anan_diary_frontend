/**
 * TimelineStats — Apple-style contribution cards
 */
import React, { useMemo } from 'react';
import { Progress } from 'antd';
import { FireOutlined } from '@ant-design/icons';
import { ROLE_ICONS } from '../../types';

export interface ContributionItem {
  user_id: number;
  name: string;
  role: string;
  record_count: number;
}

interface TimelineStatsProps {
  contributions: ContributionItem[];
}

const TimelineStats: React.FC<TimelineStatsProps> = ({ contributions }) => {
  const items = useMemo(() => {
    const total = contributions.reduce((sum, c) => sum + c.record_count, 0);
    return contributions.map((item, index) => ({
      ...item,
      percentage: total > 0 ? (item.record_count / total * 100) : 0,
      rank: index + 1,
    }));
  }, [contributions]);

  if (items.length === 0) return null;

  return (
    <div className="stats-section">
      <div className="stats-header">
        <FireOutlined className="stats-icon" style={{ color: 'var(--color-warning)' }} />
        <span className="stats-title">家庭贡献榜</span>
      </div>
      <div className="stats-cards">
        {items.map((item, index) => (
          <div
            key={item.user_id}
            className={`stats-card ${index < 3 ? 'top-rank' : ''}`}
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <div className="stats-card-content">
              <div className="stats-rank">
                {item.rank <= 3 ? (
                  <span className={`rank-medal rank-${item.rank}`}>
                    {item.rank === 1 ? '🥇' : item.rank === 2 ? '🥈' : '🥉'}
                  </span>
                ) : (
                  <span className="rank-number">{item.rank}</span>
                )}
              </div>
              <div className="stats-member">
                <div className="stats-role-icon">{ROLE_ICONS[item.role] || '👤'}</div>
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
              percent={Number(item.percentage.toFixed(1))}
              strokeColor={{
                '0%': '#6366f1',
                '100%': '#a855f7',
              }}
              showInfo={false}
              size="small"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TimelineStats;