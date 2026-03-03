/**
 * 本地存储工具类
 */
class Storage {
  /**
   * 设置token
   */
  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  /**
   * 获取token
   */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /**
   * 删除token
   */
  removeToken(): void {
    localStorage.removeItem('token');
  }

  /**
   * 设置用户ID
   */
  setUserId(userId: number): void {
    localStorage.setItem('userId', userId.toString());
  }

  /**
   * 获取用户ID
   */
  getUserId(): number | null {
    const userId = localStorage.getItem('userId');
    return userId ? parseInt(userId, 10) : null;
  }

  /**
   * 删除用户ID
   */
  removeUserId(): void {
    localStorage.removeItem('userId');
  }

  /**
   * 设置邮箱
   */
  setEmail(email: string): void {
    localStorage.setItem('email', email);
  }

  /**
   * 获取邮箱
   */
  getEmail(): string | null {
    return localStorage.getItem('email');
  }

  /**
   * 删除邮箱
   */
  removeEmail(): void {
    localStorage.removeItem('email');
  }

  /**
   * 设置baby_id
   */
  setBabyId(babyId: number): void {
    localStorage.setItem('baby_id', babyId.toString());
  }

  /**
   * 获取baby_id
   */
  getBabyId(): number | null {
    const babyId = localStorage.getItem('baby_id');
    return babyId ? parseInt(babyId, 10) : null;
  }

  /**
   * 清除baby_id
   */
  clearBabyId(): void {
    localStorage.removeItem('baby_id');
  }

  /**
   * 删除baby_id
   */
  removeBabyId(): void {
    localStorage.removeItem('baby_id');
  }

  /**
   * 设置缓存数据
   */
  setItem(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.error('Failed to set item to localStorage:', e);
    }
  }

  /**
   * 获取缓存数据
   */
  getItem(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.error('Failed to get item from localStorage:', e);
      return null;
    }
  }

  /**
   * 删除缓存数据
   */
  removeItem(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.error('Failed to remove item from localStorage:', e);
    }
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    try {
      localStorage.clear();
    } catch (e) {
      console.error('Failed to clear localStorage:', e);
    }
  }

  /**
   * 检查是否已登录
   */
  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

export const storage = new Storage();
