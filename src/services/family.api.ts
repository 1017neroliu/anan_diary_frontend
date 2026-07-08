/**
 * family.api.ts — 家庭成员领域 API
 * 对应后端路由：/api/family-member/*
 */
import apiClient from './api';
import type { APIResponse, FamilyMember } from '../types';

export const familyAPI = {
  /** 获取宝宝的家庭成员 */
  getList: (id: number) =>
    apiClient.get<APIResponse<FamilyMember[]>>(`/family-member/${id}`),

  /** 添加家庭成员 */
  add: (data: { baby_id: number; name: string; role: string; user_id?: number }) =>
    apiClient.post<APIResponse<FamilyMember>>('/family-member', data),
};