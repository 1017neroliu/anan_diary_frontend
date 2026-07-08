/**
 * AuthContext 测试用例
 * 测试重点：验证 refreshUser 函数不会导致无限循环调用 /api/auth/me
 * @jest-environment jsdom
 */
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck — vi.mock hoisting 与 TS 类型推断冲突，测试运行时由 vitest 管理类型

import { renderHook, waitFor } from '@testing-library/react';
import { act } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';
import { MemoryRouter } from 'react-router-dom';

/* ======= mock 块（vi.mock hoisted 到最顶层） ======= */

vi.mock('../services/token', () => ({
  getToken: vi.fn(),
  getEmail: vi.fn(),
  getUserId: vi.fn(),
  setToken: vi.fn(),
  setUserId: vi.fn(),
  setEmail: vi.fn(),
  clearAuth: vi.fn(),
}));

vi.mock('../services/baby-storage', () => ({
  setBabyId: vi.fn(),
  clearBabyId: vi.fn(),
  getBabyId: vi.fn(),
}));

vi.mock('../services/auth.api', () => ({
  authAPI: {
    getCurrentUser: vi.fn(),
    login: vi.fn(),
  },
}));

/* ======= 在 vi.mock 之后获取引用 ======= */
import * as tokenModule from '../services/token';
import * as babyStorageModule from '../services/baby-storage';
import { authAPI } from '../services/auth.api';

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // 辅助：构造 /auth/me 成功响应
  const mockMeSuccess = (role = '妈妈') =>
    authAPI.getCurrentUser.mockResolvedValue({
      data: {
        code: 200,
        data: { id: 1, email: 'test@example.com', name: '测试用户', role },
      },
    });

  describe('initAuth', () => {
    it('登录后应刷新用户信息', async () => {
      tokenModule.getToken.mockReturnValue('mock-token');
      tokenModule.getEmail.mockReturnValue('test@example.com');
      tokenModule.getUserId.mockReturnValue(1);
      mockMeSuccess('妈妈');

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MemoryRouter>
          <AuthProvider>{children}</AuthProvider>
        </MemoryRouter>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.user).toEqual({
          id: 1,
          email: 'test@example.com',
          role: '妈妈',
        });
      });

      // 验证 getCurrentUser 被调用了一次
      expect(authAPI.getCurrentUser).toHaveBeenCalledTimes(1);
    });

    it('未登录时不应刷新用户信息', async () => {
      tokenModule.getToken.mockReturnValue(null);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MemoryRouter>
          <AuthProvider>{children}</AuthProvider>
        </MemoryRouter>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // 验证 getCurrentUser 没有被调用
      expect(authAPI.getCurrentUser).not.toHaveBeenCalled();
    });
  });

  describe('refreshUser 循环调用测试', () => {
    it('refreshUser 不应导致无限循环调用', async () => {
      tokenModule.getToken.mockReturnValue('mock-token');
      tokenModule.getEmail.mockReturnValue('test@example.com');
      tokenModule.getUserId.mockReturnValue(1);
      mockMeSuccess('妈妈');

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MemoryRouter>
          <AuthProvider>{children}</AuthProvider>
        </MemoryRouter>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.user).not.toBeNull();
      });

      // 清除 initAuth 阶段的调用记录
      authAPI.getCurrentUser.mockClear();

      // 主动调用 refreshUser
      await act(async () => {
        await result.current.refreshUser();
      });

      // 验证只调用了一次
      expect(authAPI.getCurrentUser).toHaveBeenCalledTimes(1);
    });
  });

  describe('logout 测试', () => {
    it('logout 应清除用户状态并导航到登录页', async () => {
      tokenModule.getToken.mockReturnValue('mock-token');
      tokenModule.getEmail.mockReturnValue('test@example.com');
      tokenModule.getUserId.mockReturnValue(1);
      mockMeSuccess('妈妈');

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MemoryRouter>
          <AuthProvider>{children}</AuthProvider>
        </MemoryRouter>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.user).not.toBeNull();
      });

      // 确保初始只调用了 1 次（initAuth）
      expect(authAPI.getCurrentUser).toHaveBeenCalledTimes(1);

      // 调用 logout
      await act(async () => {
        result.current.logout();
      });

      // logout 不应该再次调用 refreshUser
      expect(authAPI.getCurrentUser).toHaveBeenCalledTimes(1);
      expect(result.current.user).toBeNull();
      // 应清除认证凭据与 baby_id
      expect(tokenModule.clearAuth).toHaveBeenCalled();
      expect(babyStorageModule.clearBabyId).toHaveBeenCalled();
    });
  });
});