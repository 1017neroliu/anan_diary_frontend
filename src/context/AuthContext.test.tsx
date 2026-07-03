/**
 * AuthContext 测试用例
 * 测试重点：验证 refreshUser 函数不会导致无限循环调用 /api/auth/me
 */

import { renderHook, waitFor } from '@testing-library/react';
import { act } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';
import { storage } from '../utils/storage';
import { MemoryRouter } from 'react-router-dom';

// 模拟 fetch API
const mockFetch = vi.fn();
(window as any).fetch = mockFetch;

// 模拟 storage
vi.mock('../utils/storage', () => ({
  storage: {
    getToken: vi.fn(() => 'mock-token'),
    getEmail: vi.fn(() => 'test@example.com'),
    getUserId: vi.fn(() => 1),
    setToken: vi.fn(),
    setUserId: vi.fn(),
    setEmail: vi.fn(),
    removeToken: vi.fn(),
    removeUserId: vi.fn(),
    removeEmail: vi.fn(),
    clearBabyId: vi.fn(),
  },
}));

describe('AuthContext', () => {
  beforeEach(() => {
    // 清除所有 mock 和 storage
    vi.clearAllMocks();
    mockFetch.mockClear();
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('initAuth', () => {
    it('登录后应刷新用户信息', async () => {
      // 设置 storage 模拟已登录状态
      (storage.getToken as any).mockReturnValue('mock-token');
      (storage.getEmail as any).mockReturnValue('test@example.com');
      (storage.getUserId as any).mockReturnValue(1);

      // Mock /api/auth/me 成功响应
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({
          code: 200,
          data: {
            id: 1,
            email: 'test@example.com',
            name: '测试用户',
            role: '妈妈',
          },
        }),
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MemoryRouter>
          <AuthProvider>{children}</AuthProvider>
        </MemoryRouter>
      );

      const { result } = renderHook(() => useAuth(), {
        wrapper,
      });

      // 等待初始化完成
      await waitFor(() => {
        expect(result.current.user).toEqual({
          id: 1,
          email: 'test@example.com',
          name: '测试用户',
          role: '妈妈',
        });
      });

      // 验证 fetch 被调用了一次
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('未登录时不应刷新用户信息', async () => {
      // 清除 storage，模拟未登录状态
      (storage.getToken as any).mockReturnValue(null);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MemoryRouter>
          <AuthProvider>{children}</AuthProvider>
        </MemoryRouter>
      );

      const { result } = renderHook(() => useAuth(), {
        wrapper,
      });

      // 等待初始化完成
      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // 验证 fetch 没有被调用
      expect(mockFetch).not.toHaveBeenCalled();
    });
  });

  describe('refreshUser 循环调用测试', () => {
    it('refreshUser 不应导致无限循环调用', async () => {
      // 设置 storage
      (storage.getToken as any).mockReturnValue('mock-token');
      (storage.getEmail as any).mockReturnValue('test@example.com');
      (storage.getUserId as any).mockReturnValue(1);

      // Mock /api/auth/me 成功响应
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({
          code: 200,
          data: {
            id: 1,
            email: 'test@example.com',
            name: '测试用户',
            role: '妈妈',
          },
        }),
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MemoryRouter>
          <AuthProvider>{children}</AuthProvider>
        </MemoryRouter>
      );

      const { result } = renderHook(() => useAuth(), {
        wrapper,
      });

      // 等待 initAuth 完成
      await waitFor(() => {
        expect(result.current.user).not.toBeNull();
      });

      // 清除之前的调用
      mockFetch.mockClear();

      // 记录调用次数
      const callCount: number[] = [];
      mockFetch.mockImplementation(() => {
        callCount.push(1);
        return Promise.resolve({
          ok: true,
          json: async () => ({
            code: 200,
            data: {
              id: 1,
              email: 'test@example.com',
              name: '测试用户',
              role: '妈妈',
            },
          }),
        });
      });

      // 主动调用 refreshUser
      await act(async () => {
        await result.current.refreshUser();
      });

      // 验证只调用了一次
      expect(callCount.length).toBe(1);
    });
  });

  describe('logout 测试', () => {
    it('logout 应清除用户状态并导航到登录页', async () => {
      // 设置 storage
      (storage.getToken as any).mockReturnValue('mock-token');
      (storage.getEmail as any).mockReturnValue('test@example.com');
      (storage.getUserId as any).mockReturnValue(1);

      // Mock /api/auth/me 成功响应
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({
          code: 200,
          data: {
            id: 1,
            email: 'test@example.com',
            name: '测试用户',
            role: '妈妈',
          },
        }),
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MemoryRouter>
          <AuthProvider>{children}</AuthProvider>
        </MemoryRouter>
      );

      const { result } = renderHook(() => useAuth(), {
        wrapper,
      });

      // 等待初始化完成
      await waitFor(() => {
        expect(result.current.user).not.toBeNull();
      });

      // 确保初始只调用了 1 次（initAuth）
      expect(mockFetch).toHaveBeenCalledTimes(1);

      // 记录 logout 后的调用次数
      const callCountAfterLogout = mockFetch.mock.calls.length;

      // 调用 logout
      await act(async () => {
        result.current.logout();
      });

      // logout 不应该调用 refreshUser
      expect(mockFetch.mock.calls.length).toBe(callCountAfterLogout);
      expect(result.current.user).toBeNull();
    });
  });
});
