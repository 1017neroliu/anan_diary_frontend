/**
 * record.api.ts — 成长记录领域 API
 * 对应后端路由：/api/growth-record/*
 */
import apiClient from './api';
import type {
  APIResponse,
  CreateRecordRequest,
  GrowthRecord,
  MediaItem,
  UpdateRecordRequest,
} from '../types';

export const recordAPI = {
  /** 获取时光轴记录 */
  getTimeline: (babyId: number) =>
    apiClient.get<APIResponse<GrowthRecord[]>>('/growth-record/timeline', {
      params: { baby_id: babyId },
    }),

  /** 创建成长记录 */
  create: (data: CreateRecordRequest) =>
    apiClient.post<APIResponse<GrowthRecord>>('/growth-record', data),

  /** 编辑成长记录（content/tags/media） */
  update: (id: number, data: UpdateRecordRequest) =>
    apiClient.put<APIResponse<GrowthRecord>>(`/growth-record/${id}`, data),

  /** 删除成长记录 */
  delete: (id: number) =>
    apiClient.delete<APIResponse>(`/growth-record/${id}`),

  /** 上传媒体文件（图片/视频） */
  uploadMedia: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    // 不手动设 Content-Type：axios 传 FormData 时会自动带上 boundary，
    // 手动设 multipart/form-data（无 boundary）会导致后端 c.FormFile 解析失败。
    return apiClient.post<APIResponse<MediaItem>>(
      '/growth-record/media',
      formData,
    );
  },

  /** 获取记录的媒体文件 */
  getMedia: (id: number) =>
    apiClient.get<APIResponse<MediaItem[]>>(`/growth-record/${id}/media`),
};