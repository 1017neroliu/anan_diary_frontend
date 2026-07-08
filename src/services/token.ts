/**
 * token.ts — 本地 token 与用户凭据的管理唯一入口
 *
 * 所有 token / userId / email 的读写都必须经过此模块，
 * 禁止在组件或页面中直接调用 localStorage.getItem('token')。
 */

const TOKEN_KEY = 'token';
const USER_ID_KEY = 'userId';
const EMAIL_KEY = 'email';

/** 获取 JWT token */
export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

/** 保存 JWT token */
export function setToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch (e) {
    console.error('Failed to save token', e);
  }
}

/** 删除 JWT token */
export function removeToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignored
  }
}

/** 获取用户 ID */
export function getUserId(): number | null {
  try {
    const v = localStorage.getItem(USER_ID_KEY);
    return v ? parseInt(v, 10) : null;
  } catch {
    return null;
  }
}

/** 保存用户 ID */
export function setUserId(id: number): void {
  try {
    localStorage.setItem(USER_ID_KEY, String(id));
  } catch (e) {
    console.error('Failed to save userId', e);
  }
}

/** 删除用户 ID */
export function removeUserId(): void {
  try {
    localStorage.removeItem(USER_ID_KEY);
  } catch {
    // ignored
  }
}

/** 获取邮箱 */
export function getEmail(): string | null {
  try {
    return localStorage.getItem(EMAIL_KEY);
  } catch {
    return null;
  }
}

/** 保存邮箱 */
export function setEmail(email: string): void {
  try {
    localStorage.setItem(EMAIL_KEY, email);
  } catch (e) {
    console.error('Failed to save email', e);
  }
}

/** 删除邮箱 */
export function removeEmail(): void {
  try {
    localStorage.removeItem(EMAIL_KEY);
  } catch {
    // ignored
  }
}

/** 清除所有认证凭据（登出时调用） */
export function clearAuth(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_ID_KEY);
    localStorage.removeItem(EMAIL_KEY);
  } catch {
    // ignored
  }
}

/** 检查是否已登录 */
export function isAuthenticated(): boolean {
  return !!getToken();
}