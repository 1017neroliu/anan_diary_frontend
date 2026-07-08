/**
 * baby-storage.ts — 当前宝宝 ID 的本地持久化
 *
 * 登录后从 /auth/me 或 /baby/current 取到宝宝后写入；
 * 切换宝宝、登出时更新或清除。所有 baby_id 读写都经过此模块。
 */
const BABY_ID_KEY = 'baby_id';

/** 获取当前宝宝 ID */
export function getBabyId(): number | null {
  try {
    const v = localStorage.getItem(BABY_ID_KEY);
    return v ? parseInt(v, 10) : null;
  } catch {
    return null;
  }
}

/** 保存当前宝宝 ID */
export function setBabyId(id: number): void {
  try {
    localStorage.setItem(BABY_ID_KEY, String(id));
  } catch (e) {
    console.error('Failed to save baby_id', e);
  }
}

/** 清除当前宝宝 ID（登出时调用） */
export function clearBabyId(): void {
  try {
    localStorage.removeItem(BABY_ID_KEY);
  } catch {
    // ignored
  }
}