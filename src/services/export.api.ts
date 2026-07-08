/**
 * export.api.ts — 导出领域 API
 * 对应后端路由：/api/export/*
 */
import apiClient from './api';
import type { APIResponse } from '../types';

export const exportAPI = {
  /** 导出预览（JSON） */
  getPreview: (babyId: number) =>
    apiClient.get<APIResponse>('/export/preview', { params: { baby_id: babyId } }),

  /**
   * 导出 PDF（二进制 Blob，直接下载）
   * 因返回类型为 blob，不走响应拦截器的 JSON 解析路径
   */
  exportPDF: async (babyId: number): Promise<Blob> => {
    const response = await apiClient.get('/export/pdf', {
      params: { baby_id: babyId },
      responseType: 'blob',
    });
    return response.data;
  },
};