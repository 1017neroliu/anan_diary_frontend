/**
 * permission.api.ts — 用户权限领域 API
 * 对应后端路由：/api/permission/*
 */
import apiClient from './api';
import type { APIResponse, Permission } from '../types';

export const permissionAPI = {
  /** 获取宝宝的家庭成员列表（含权限） */
  getMembers: (babyId: number) =>
    apiClient.get<APIResponse<Permission[]>>(`/permission/${babyId}/members`),

  /** 获取当前用户在宝宝下的权限 */
  getMyPermissions: (babyId: number) =>
    apiClient.get<APIResponse<Permission[]>>(`/permission/my/${babyId}`),

  /** 更新成员权限 */
  update: (babyId: number, data: { user_id: number; permissions: string[] }) =>
    apiClient.put<APIResponse>(`/permission/${babyId}`, data),

  /** 移除家庭成员 */
  removeMember: (userId: number, babyId: number) =>
    apiClient.delete<APIResponse>(`/permission/member/${userId}`, {
      params: { baby_id: babyId },
    }),

  /** 检查权限 */
  check: (type: string, babyId?: number) =>
    apiClient.get<APIResponse<{ allowed: boolean }>>(`/permission/check/${type}`, {
      params: { baby_id: babyId },
    }),

  /** 检查是否是家庭成员 */
  isMember: (babyId: number) =>
    apiClient.get<APIResponse<{ is_member: boolean }>>(`/permission/is-member/${babyId}`),
};