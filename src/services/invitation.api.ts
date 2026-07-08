/**
 * invitation.api.ts — 邀请码领域 API
 * 对应后端路由：/api/invitation/*
 */
import apiClient from './api';
import type { APIResponse, Invitation, JoinFamilyRequest } from '../types';

export const invitationAPI = {
  /** 生成邀请码 */
  generate: (babyId: number) =>
    apiClient.post<APIResponse<{ code: string; baby_id: number; message: string }>>(
      '/invitation/generate',
      { baby_id: babyId },
    ),

  /** 获取宝宝的活跃邀请码 */
  getActive: (babyId: number) =>
    apiClient.get<APIResponse<Invitation>>(`/invitation/${babyId}/code`),

  /** 获取宝宝的所有邀请码列表 */
  getList: (babyId: number) =>
    apiClient.get<APIResponse<Invitation[]>>(`/invitation/${babyId}/codes`),

  /** 撤销邀请码 */
  revoke: (babyId: number) =>
    apiClient.post<APIResponse<{ message: string }>>(`/invitation/revoke/${babyId}`),

  /** 使用邀请码加入家庭 */
  join: (data: JoinFamilyRequest) =>
    apiClient.post<APIResponse<{ approval_id: number; message: string }>>(
      '/invitation/join',
      data,
    ),
};