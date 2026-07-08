/**
 * usePermissions — 获取当前用户在宝宝的权限列表
 */
import { useState, useEffect } from 'react';
import { permissionAPI } from '../services/permission.api';
import type { Permission } from '../types';

export function usePermissions(babyId: number | null) {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!babyId) {
      setPermissions([]);
      return;
    }

    let cancelled = false;
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await permissionAPI.getMyPermissions(babyId);
        if (cancelled) return;
        if (res.data.code === 200) {
          setPermissions(res.data.data || []);
        }
      } catch {
        if (!cancelled) setPermissions([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetch();

    return () => {
      cancelled = true;
    };
  }, [babyId]);

  return { permissions, loading };
}