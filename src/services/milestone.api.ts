/**
 * milestone.api.ts — 里程碑领域 API
 * 对应后端路由：/api/milestone/*
 */
import apiClient from './api';
import type { APIResponse } from '../types';

export interface Milestone {
  id: number;
  name: string;
  days_offset: number;
}

export const milestoneAPI = {
  /** 获取里程碑列表 */
  getList: () => apiClient.get<APIResponse<Milestone[]>>('/milestone'),

  /** 检查里程碑 */
  check: () => apiClient.get<APIResponse>('/milestone/check'),
};