/**
 * bgm.api.ts — 背景音乐领域 API
 * 对应后端路由：/api/bgm/*
 * 家庭成员共享歌单：成员可上传，上传者或管理员可删除。
 */
import apiClient from './api';
import type { APIResponse } from '../types';

export interface BGMItem {
  id: number;
  title: string;
  url: string;
  uploader_id: number;
  uploader_name: string;
  created_at: string;
}

export const bgmAPI = {
  /** 获取歌单 */
  list: (babyId: number) =>
    apiClient.get<APIResponse<BGMItem[]>>(`/bgm/${babyId}`),

  /** 上传音频（multipart/form-data） */
  upload: (babyId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    // 不手动设 Content-Type：axios 传 FormData 时会自动带上 boundary。
    return apiClient.post<APIResponse<BGMItem>>(`/bgm/${babyId}`, formData);
  },

  /** 删除（上传者本人或家庭管理员） */
  remove: (id: number) => apiClient.delete<APIResponse<null>>(`/bgm/${id}`),
};
