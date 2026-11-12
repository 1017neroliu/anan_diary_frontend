/**
 * baby.api.ts — 宝宝档案领域 API
 * 对应后端路由：/api/baby/*
 */
import apiClient from './api';
import type { APIResponse, Baby, CreateBabyRequest, UpdateBabyRequest } from '../types';

export const babyAPI = {
  /** 获取当前宝宝 */
  getCurrent: () => apiClient.get<APIResponse<Baby>>('/baby/current'),

  /** 获取宝宝列表 */
  getList: () => apiClient.get<APIResponse<Baby[]>>('/baby'),

  /** 创建宝宝档案 */
  create: (data: CreateBabyRequest) =>
    apiClient.post<APIResponse<Baby>>('/baby', data),

  /** 更新宝宝档案（昵称、出生日期） */
  update: (id: number, data: UpdateBabyRequest) =>
    apiClient.put<APIResponse<Baby>>(`/baby/${id}`, data),

  /** 获取宝宝详情（含家庭成员） */
  getById: (id: number) => apiClient.get<APIResponse<Baby>>(`/baby/${id}`),

  /** 删除宝宝档案 */
  delete: (id: number) => apiClient.delete<APIResponse>(`/baby/${id}`),

  /** 上传宝宝头像（multipart/form-data） */
  uploadAvatar: (id: number, file: File) => {
    const formData = new FormData();
    formData.append('avatar', file);
    // 不手动设 Content-Type：axios 传 FormData 时会自动带上 boundary。
    return apiClient.post<APIResponse<{ avatar_url: string }>>(
      `/baby/${id}/avatar`,
      formData,
    );
  },
};