import axios, { AxiosInstance, AxiosError } from 'axios';
import type { APIResponse, LoginResponse, RegisterRequest, LoginRequest, CreateBabyRequest, CreateRecordRequest, GrowthRecord, Baby, User } from '../types';

// API基础URL
const BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8080/api';

// 创建axios实例
const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 处理错误
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError<APIResponse>) => {
    if (error.response) {
      const { status, data } = error.response;
      const message = data?.message || `请求失败: ${status}`;

      if (status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        localStorage.removeItem('email');
        window.location.href = '/login';
      }

      return Promise.reject(new Error(message));
    } else if (error.request) {
      return Promise.reject(new Error('网络错误，请检查连接'));
    } else {
      return Promise.reject(new Error('请求失败'));
    }
  }
);

// 认证API
export const authAPI = {
  // 注册
  register: (data: RegisterRequest) =>
    apiClient.post<APIResponse<User>>('/auth/register', data),

  // 登录
  login: (data: LoginRequest) =>
    apiClient.post<APIResponse<LoginResponse>>('/auth/login', data),
};

// 宝宝API
export const babyAPI = {
  // 获取当前宝宝
  getCurrent: () =>
    apiClient.get<APIResponse<Baby>>('/baby/current'),

  // 获取宝宝列表
  getList: () =>
    apiClient.get<APIResponse<Baby[]>>('/baby'),

  // 创建宝宝
  create: (data: CreateBabyRequest) =>
    apiClient.post<APIResponse<Baby>>('/baby', data),

  // 获取宝宝详情
  getById: (id: number) =>
    apiClient.get<APIResponse<Baby>>(`/baby/${id}`),

  // 删除宝宝
  delete: (id: number) =>
    apiClient.delete<APIResponse>(`/baby/${id}`),
};

// 成长记录API
export const recordAPI = {
  // 获取时光轴
  getTimeline: (babyId: number) =>
    apiClient.get<APIResponse<GrowthRecord[]>>(`/growth-record/timeline?baby_id=${babyId}`),

  // 创建记录
  create: (data: CreateRecordRequest) =>
    apiClient.post<APIResponse<any>>('/growth-record', data),

  // 删除记录
  delete: (id: number) =>
    apiClient.delete<APIResponse>(`/growth-record/${id}`),
};

export default apiClient;
