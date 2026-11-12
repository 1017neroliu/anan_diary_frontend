/**
 * types/index.ts — 与后端 REST API 严格对齐的类型定义
 *
 * 同步自 ad-backend/internal/handlers/*.go 和 internal/models/*.go
 * 修改之前需同时更新后端对应结构体。
 */

// ==================== 枚举常量 ====================

export const ROLE_OPTIONS = [
  { value: '爸爸', label: '爸爸', icon: '👨' },
  { value: '妈妈', label: '妈妈', icon: '👩' },
  { value: '爷爷', label: '爷爷', icon: '👴' },
  { value: '奶奶', label: '奶奶', icon: '👵' },
  { value: '姥姥', label: '姥姥', icon: '👵' },
  { value: '姥爷', label: '姥爷', icon: '👴' },
  { value: '哥哥', label: '哥哥', icon: '👦' },
  { value: '姐姐', label: '姐姐', icon: '👧' },
];

/** 角色枚举（与后端 binding oneof 对齐） */
export type Role =
  | '爸爸' | '妈妈' | '爷爷' | '奶奶'
  | '姥姥' | '姥爷' | '哥哥' | '姐姐';

export const ROLE_ICONS: Record<string, string> = {
  '爸爸': '👨',
  '妈妈': '👩',
  '爷爷': '👴',
  '奶奶': '👵',
  '姥姥': '👵',
  '姥爷': '👴',
  '哥哥': '👦',
  '姐姐': '👧',
  '其他': '👤',
};

// ==================== 统一 API 响应 ====================

/** 后端统一响应格式 */
export interface APIResponse<T = any> {
  code: number;
  message: string;
  data?: T;
}

// ==================== 用户 ====================

/** users 表 */
export interface User {
  id: number;
  email: string;
  name?: string;
  role: Role;
  /** 登录响应携带的当前宝宝 ID（可选） */
  baby_id?: number | null;
  created_at?: string;
  updated_at?: string;
}

/** GET /auth/me 返回的字段 */
export interface CurrentUserResponse {
  id: number;
  email: string;
  role: string;
  name?: string;
}

// ==================== 认证 ====================

/** POST /auth/register 请求 */
export interface RegisterRequest {
  email: string;
  password: string;
  role: Role;
  name: string;
  baby_id: string;
  /** 宝宝昵称（首次建档必填；凭出生证编号加入已有家庭时可留空） */
  baby_name?: string;
  /** 宝宝出生日期 YYYY-MM-DD（首次建档必填；加入已有家庭时可留空） */
  birth_date?: string;
}

/** POST /auth/register 响应 data 字段 */
export interface RegisterResponse {
  token: string;
  user_id: number;
  email: string;
  name: string;
  role: string;
  baby_id: number;
  message: string;
}

/** POST /auth/login 请求 */
export interface LoginRequest {
  email: string;
  password: string;
}

/** POST /auth/login 响应 data 字段 */
export interface LoginResponse {
  token: string;
  user_id: number;
  email: string;
  role: string;
  baby_id: number | null;
  has_baby: boolean;
}

// ==================== 宝宝 ====================

/** POST /baby 请求 */
export interface CreateBabyRequest {
  name: string;
  birth_date: string;
  baby_id: string;
  user_email?: string;
  user_name?: string;
  user_role?: string;
}

/** PUT /baby/:id 请求（出生证编号是身份键，不允许修改） */
export interface UpdateBabyRequest {
  name: string;
  birth_date: string;
}

/** PUT /growth-record/:id 请求（content/tags/media 可编辑，宝宝不可换） */
export interface UpdateRecordRequest {
  content: string;
  tags?: string[];
  media?: MediaItem[];
}

/** babies 表 */
export interface Baby {
  id: number;
  user_id: number;
  name: string;
  birth_date: string;
  baby_id: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
  family_members?: FamilyMember[];
}

// ==================== 家庭成员 ====================

/** family_members 表 */
export interface FamilyMember {
  id: number;
  baby_id: number;
  user_id?: number | null;
  name: string;
  role: Role;
  is_paid: boolean;
  created_at: string;
  updated_at: string;
}

// ==================== 成长记录 ====================

export interface MediaItem {
  type: 'image' | 'video';
  url: string;
}

/** growth_records 表 */
export interface GrowthRecord {
  id: number;
  baby_id: number;
  user_id: number;
  content: string;
  tags: string[];
  media?: MediaItem[];
  /** 上游联表查询注入的额外字段 */
  member_name?: string;
  member_role?: string;
  created_at: string;
}

/** POST /growth-record 请求 */
export interface CreateRecordRequest {
  baby_id: number;
  content: string;
  tags?: string[];
  media?: MediaItem[];
}

// ==================== 邀请码 ====================

/** invitations 表 */
export interface Invitation {
  id: number;
  code: string;
  baby_id: number;
  created_by: number;
  status: 'active' | 'expired' | 'revoked';
  max_uses: number;
  used_count: number;
  reason?: string;
  created_at: string;
  updated_at: string;
}

/** POST /invitation/join 请求 */
export interface JoinFamilyRequest {
  baby_id: number;
  code: string;
  role: Role;
  name: string;
  reason?: string;
}

// ==================== 审批 ====================

/** membership_approvals 表 */
export interface MembershipApproval {
  id: number;
  baby_id: number;
  user_id?: number;
  role: string;
  name: string;
  reason?: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  reviewed_by?: number;
  reviewed_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// ==================== 权限 ====================

/** user_permissions 表 */
export interface Permission {
  id: number;
  user_id: number;
  baby_id: number;
  permission: string;
  created_at?: string;
  updated_at?: string;
}