/**
 * approval.api.ts — 审批领域 API
 * 对应后端路由：/api/approval/*
 */
import apiClient from './api';
import type { APIResponse, MembershipApproval } from '../types';

export const approvalAPI = {
  /** 获取宝宝的待审批列表 */
  getPending: (babyId: number) =>
    apiClient.get<APIResponse<MembershipApproval[]>>(`/approval/${babyId}`),

  /** 获取审批详情 */
  getDetail: (id: number) =>
    apiClient.get<APIResponse<MembershipApproval>>(`/approval/detail/${id}`),

  /** 批准申请 */
  approve: (id: number, notes?: string) =>
    apiClient.post<APIResponse<{ message: string }>>(
      `/approval/detail/${id}/approve`,
      { notes },
    ),

  /** 拒绝申请 */
  reject: (id: number, notes?: string) =>
    apiClient.post<APIResponse<{ message: string }>>(
      `/approval/detail/${id}/reject`,
      { notes },
    ),

  /** 取消我的申请 */
  cancel: (id: number) =>
    apiClient.post<APIResponse<{ message: string }>>(
      `/approval/detail/${id}/cancel`,
    ),

  /** 获取我的申请列表 */
  getMyApprovals: () =>
    apiClient.get<APIResponse<MembershipApproval[]>>('/approval/my'),
};