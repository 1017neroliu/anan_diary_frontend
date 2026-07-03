import axios, { AxiosInstance, AxiosError } from 'axios';
import type {
  APIResponse, LoginResponse, RegisterRequest, LoginRequest,
  CreateBabyRequest, CreateRecordRequest, GrowthRecord, Baby, User,
  Invitation, JoinFamilyRequest, MembershipApproval
} from '../types';

// API 基础 URL
const BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8080/api';

// 创建 axios 实例
const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加 token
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
      const message = data?.message || `请求失败：${status}`;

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

// 认证 API
export const authAPI = {
  // 注册
  register: (data: RegisterRequest) =>
    apiClient.post<APIResponse<User>>('/auth/register', data),

  // 登录
  login: (data: LoginRequest) =>
    apiClient.post<APIResponse<LoginResponse>>('/auth/login', data),
};

// 宝宝 API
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

// 成长记录 API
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

// 邀请码 API
export const invitationAPI = {
  // 生成邀请码
  generate: (babyId: number) =>
    apiClient.post<APIResponse<{ code: string; baby_id: number; message: string }>>('/invitation/generate', { baby_id: babyId }),

  // 获取宝宝的活跃邀请码
  getActive: (babyId: number) =>
    apiClient.get<APIResponse<Invitation>>(`/invitation/${babyId}/code`),

  // 获取宝宝的所有邀请码列表
  getList: (babyId: number) =>
    apiClient.get<APIResponse<Invitation[]>>(`/invitation/${babyId}/codes`),

  // 撤销邀请码
  revoke: (babyId: number) =>
    apiClient.post<APIResponse<{ message: string }>>(`/invitation/revoke/${babyId}`),

  // 使用邀请码加入家庭
  join: (data: JoinFamilyRequest) =>
    apiClient.post<APIResponse<{ approval_id: number; message: string }>>('/invitation/join', data),
};

// 审批 API
export const approvalAPI = {
  // 获取宝宝的待审批列表
  getPending: (babyId: number) =>
    apiClient.get<APIResponse<MembershipApproval[]>>(`/approval/${babyId}`),

  // 获取审批详情
  getDetail: (id: number) =>
    apiClient.get<APIResponse<MembershipApproval>>(`/approval/detail/${id}`),

  // 批准申请
  approve: (id: number, notes?: string) =>
    apiClient.post<APIResponse<{ message: string }>>(`/approval/detail/${id}/approve`, { notes }),

  // 拒绝申请
  reject: (id: number, notes?: string) =>
    apiClient.post<APIResponse<{ message: string }>>(`/approval/detail/${id}/reject`, { notes }),

  // 取消我的申请
  cancel: (id: number) =>
    apiClient.post<APIResponse<{ message: string }>>(`/approval/detail/${id}/cancel`),

  // 获取我的申请列表
  getMyApprovals: () =>
    apiClient.get<APIResponse<MembershipApproval[]>>('/approval/my'),
};

export default apiClient;
