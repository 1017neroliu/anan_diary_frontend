/**
 * useAdmin — 判断当前用户是否为宝宝的管理员（创建者）
 *
 * 通过比较 baby.user_id 与当前登录用户 ID 判断。
 * 仅做单次检查并缓存结果，不轮询。
 */
import { useState, useEffect } from 'react';
import { babyAPI } from '../services/baby.api';
import { getUserId } from '../services/token';

export function useAdmin(babyId: number | null): boolean {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!babyId) {
      setIsAdmin(false);
      return;
    }

    let cancelled = false;
    const check = async () => {
      try {
        const res = await babyAPI.getById(babyId);
        if (cancelled) return;
        const data = res.data;
        if (data.code === 200 && data.data) {
          const userId = getUserId();
          setIsAdmin(data.data.user_id === (userId || 0));
        }
      } catch {
        if (!cancelled) setIsAdmin(false);
      }
    };
    check();

    return () => {
      cancelled = true;
    };
  }, [babyId]);

  return isAdmin;
}