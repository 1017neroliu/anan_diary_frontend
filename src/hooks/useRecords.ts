/**
 * useRecords — 封装时光轴记录的获取、刷新与删除
 */
import { useState, useCallback } from 'react';
import { recordAPI } from '../services/record.api';
import type { GrowthRecord } from '../types';

export function useRecords(babyId: number | null) {
  const [records, setRecords] = useState<GrowthRecord[]>([]);
  const [loading, setLoading] = useState(false);

  /** 刷新时光轴 */
  const refresh = useCallback(async () => {
    if (!babyId) return;
    setLoading(true);
    try {
      const res = await recordAPI.getTimeline(babyId);
      const data = res.data;
      if (data.code === 200) {
        setRecords(data.data || []);
      }
    } catch {
      // 静默
    } finally {
      setLoading(false);
    }
  }, [babyId]);

  /** 删除单条记录并更新本地状态 */
  const remove = useCallback(async (recordId: number): Promise<boolean> => {
    try {
      const res = await recordAPI.delete(recordId);
      if (res.data.code === 200) {
        setRecords((prev) => prev.filter((r) => r.id !== recordId));
        return true;
      }
    } catch {
      // 忽略
    }
    return false;
  }, []);

  return { records, loading, refresh, remove, setRecords };
}