/**
 * photo.api.ts — 宝宝照片（家庭相册）领域 API
 * 对应后端路由：/api/photo/*、/api/photo-like/*
 * 照片散布在页面两侧空白区展示，按点赞数加权随机抽样。
 */
import apiClient from './api';
import type { APIResponse } from '../types';

export interface PhotoItem {
  id: number;
  url: string;
  uploader_id: number;
  uploader_name: string;
  like_count: number;
  liked_by_me: boolean;
  created_at: string;
}

export interface UploadPhotosResult {
  uploaded: PhotoItem[];
  failed: { filename: string; reason: string }[];
}

export const photoAPI = {
  /** 获取相册（按上传时间升序） */
  list: (babyId: number) =>
    apiClient.get<APIResponse<PhotoItem[]>>(`/photo/${babyId}`),

  /** 批量上传照片（multipart，字段 photos，可多文件） */
  upload: (babyId: number, files: File[]) => {
    const formData = new FormData();
    files.forEach((f) => formData.append('photos', f));
    return apiClient.post<APIResponse<UploadPhotosResult>>(
      `/photo/${babyId}`,
      formData,
    );
  },

  /** 删除照片（上传者本人或家庭管理员） */
  remove: (id: number) => apiClient.delete<APIResponse<null>>(`/photo/${id}`),

  /** 点赞照片（幂等：重复点赞返回成功） */
  like: (id: number) =>
    apiClient.post<APIResponse<{ liked: boolean }>>(`/photo-like/${id}`),

  /** 取消点赞 */
  unlike: (id: number) =>
    apiClient.delete<APIResponse<{ liked: boolean }>>(`/photo-like/${id}`),
};
