/**
 * api.ts — 统一 axios 实例
 *
 * 职责：
 * - 根据 VITE_API_BASE_URL 或 window.location.hostname 推断 baseURL
 * - 请求拦截器自动注入 Authorization header
 * - 响应拦截器统一处理 401 跳转与业务错误
 *
 * 领域 API 封装在各自 *.api.ts 文件中（auth.api.ts、baby.api.ts 等）。
 * 不要在此文件添加业务 API 方法。
 */
import axios, { AxiosInstance, AxiosError } from 'axios';
import type { APIResponse } from '../types';
import { getToken, clearAuth } from './token';

/** 计算 API baseURL */
function getBaseURL(): string {
  const envUrl = (import.meta as any).env?.VITE_API_BASE_URL;
  if (envUrl) return envUrl;

  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:8080/api';
  }
  // 局域网 IP 或生产环境 — 同 IP 不同端口
  return `http://${hostname}:8080/api`;
}

export const baseURL = getBaseURL();

const apiClient: AxiosInstance = axios.create({
  baseURL,
  timeout: 15000,
  // 不设默认 Content-Type：axios 会对普通对象自动用 application/json，
  // 对 FormData 自动用 multipart/form-data（带 boundary）。
  // 若在此设 application/json，会污染 FormData 上传导致后端解析失败。
});

// ----- 请求拦截 — 自动注入 token -----
apiClient.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ----- 响应拦截 — 统一 401 / 业务错误 -----
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<APIResponse>) => {
    if (!error.response) {
      return Promise.reject(new Error('网络错误，请检查连接'));
    }

    const { status, data } = error.response;
    const message = data?.message || `请求失败（${status}）`;

    if (status === 401) {
      clearAuth();
      // 防止多次跳转
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(new Error(message));
  },
);

export default apiClient;