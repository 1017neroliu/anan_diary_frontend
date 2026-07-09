/**
 * BabyContext — 当前宝宝与宝宝列表的状态管理
 *
 * 职责：
 * - 存储 currentBaby（当前选中宝宝）、babies（用户参与的所有宝宝列表）
 * - 提供 refresh 和 switchBaby 方法
 * - 从 localStorage 初始化/持久化 baby_id
 *
 * 与 AuthContext 的关系：BabyContext 依赖用户已登录（useAuth），
 * 但自身不处理认证逻辑。
 */
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { babyAPI } from '../services/baby.api';
import { setBabyId, getBabyId } from '../services/baby-storage';
import type { Baby } from '../types';
import { useAuth } from './AuthContext';

interface BabyContextType {
  /** 当前选中的宝宝（可能为 null） */
  currentBaby: Baby | null;
  /** 用户参与的所有宝宝列表 */
  babies: Baby[];
  /** 是否正在加载 */
  loading: boolean;
  /** 是否无宝宝（需要引导创建或加入） */
  hasNoBaby: boolean;
  /** 刷新当前宝宝信息 */
  refreshCurrentBaby: () => Promise<void>;
  /** 切换当前选中的宝宝 */
  switchBaby: (babyId: number) => void;
  /** 刷新宝宝列表 */
  refreshBabies: () => Promise<Baby[]>;
  /** 设置当前宝宝（在创建/加入后手动设置） */
  setCurrentBaby: (baby: Baby) => void;
}

const BabyContext = createContext<BabyContextType | undefined>(undefined);

export const BabyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [currentBaby, setCurrentBaby] = useState<Baby | null>(null);
  const [babies, setBabies] = useState<Baby[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasNoBaby, setHasNoBaby] = useState(false);

  /** 获取宝宝列表 */
  const refreshBabies = useCallback(async () => {
    try {
      const res = await babyAPI.getList();
      const data = res.data;
      if (data.code === 200) {
        const list = data.data || [];
        setBabies(list);
        if (list.length === 0) {
          setHasNoBaby(true);
        } else {
          setHasNoBaby(false);
        }
        return list;
      }
    } catch {
      // 静默处理
    }
    return [];
  }, []);

  /** 切换当前宝宝 */
  const switchBaby = useCallback((babyId: number) => {
    setBabyId(babyId);
    const found = babies.find((b) => b.id === babyId);
    if (found) {
      setCurrentBaby(found);
    } else {
      // 如果不在当前 babies 列表中，主动拉取
      babyAPI.getById(babyId).then((res) => {
        if (res.data.code === 200 && res.data.data) {
          setCurrentBaby(res.data.data);
        }
      });
    }
  }, [babies]);

  /** 刷新当前宝宝信息 */
  const refreshCurrentBaby = useCallback(async () => {
    const storedBabyId = getBabyId();
    if (storedBabyId) {
      try {
        // 直接按 ID 拉取详情（不走本地 babies 列表查找，
        // 避免 useCallback 依赖 babies 导致无限循环）
        const res = await babyAPI.getById(storedBabyId);
        if (res.data.code === 200 && res.data.data) {
          setCurrentBaby(res.data.data);
          return;
        }
      } catch {
        // 可能 404，等待创建
      }
    }

    // 无 stored baby_id 或获取失败，尝试 /baby/current
    try {
      const res = await babyAPI.getCurrent();
      if (res.data.code === 200 && res.data.data) {
        const baby = res.data.data;
        setCurrentBaby(baby);
        setBabyId(baby.id);
        return;
      }
    } catch {
      // 无宝宝
    }

    setHasNoBaby(true);
  }, []); // 空依赖：此函数只在初始化时调用一次，不依赖 babies 避免循环

  /** 初始化 */
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }

    const init = async () => {
      await refreshBabies();
      await refreshCurrentBaby();
      setLoading(false);
    };
    init();
    // 只依赖 user?.id 而非整个 user 对象（防止 refreshUser 更新角色名
    // 等无关字段时触发重复请求），同时依赖 refreshBabies/refreshCurrentBaby
    // 的稳定引用（它们都用空依赖 useCallback）。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, authLoading]);

  return (
    <BabyContext.Provider
      value={{
        currentBaby,
        babies,
        loading,
        hasNoBaby,
        refreshCurrentBaby,
        switchBaby,
        refreshBabies,
        setCurrentBaby,
      }}
    >
      {children}
    </BabyContext.Provider>
  );
};

export const useBaby = () => {
  const context = useContext(BabyContext);
  if (context === undefined) {
    throw new Error('useBaby must be used within a BabyProvider');
  }
  return context;
};