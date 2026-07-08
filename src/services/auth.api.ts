/**
 * auth.api.ts — 认证领域 API
 * 对应后端路由：/api/auth/*
 */
import apiClient from './api';
import type {
  APIResponse,
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  CurrentUserResponse,
} from '../types';

export const authAPI = {
  /** 注册 */
  register: (data: RegisterRequest) =>
    apiClient.post<APIResponse<RegisterResponse>>('/auth/register', data),

  /** 登录 */
  login: (data: LoginRequest) =>
    apiClient.post<APIResponse<LoginResponse>>('/auth/login', data),

  /** 获取当前用户 */
  getCurrentUser: () =>
    apiClient.get<APIResponse<CurrentUserResponse>>('/auth/me'),
};