/**
 * stats.api.ts — 统计领域 API
 * 对应后端路由：/api/stats/*
 */
import apiClient from './api';
import type { APIResponse } from '../types';

/** 贡献榜条目 */
export interface Contribution {
  user_id: number;
  name: string;
  role: string;
  record_count: number;
}

export const statsAPI = {
  /** 贡献榜 */
  getRanking: (babyId: number) =>
    apiClient.get<APIResponse<Contribution[]>>(`/stats/baby/${babyId}/ranking`),

  /** 成员贡献明细 */
  getMemberContributions: (babyId: number) =>
    apiClient.get<APIResponse<Contribution[]>>(`/stats/baby/${babyId}/members`),

  /** 成员高光 */
  getMemberHighlight: (babyId: number) =>
    apiClient.get<APIResponse>(`/stats/baby/${babyId}/highlight`),
};