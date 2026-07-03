// 角色选项配置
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

// 角色图标映射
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

export interface User {
  id: number;
  email: string;
  name?: string;
  role: (typeof ROLE_OPTIONS)[number]['value'];
  baby_id?: number | null;
}

export default User;

export interface UserInfo {
  id: number;
  email: string;
  role: string;
}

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

export interface FamilyMember {
  id: number;
  baby_id: number;
  name: string;
  role: string;
  is_paid: boolean;
  created_at: string;
  updated_at: string;
}

export interface MediaItem {
  type: 'image' | 'video';
  url: string;
}

export interface GrowthRecord {
  id: number;
  baby_id: number;
  user_id: number;
  content: string;
  tags: string[];
  media?: MediaItem[];
  member_name?: string;
  member_role?: string;
  created_at: string;
}

export interface APIResponse<T = any> {
  code: number;
  message: string;
  data?: T;
}

export interface LoginResponse {
  token: string;
  user_id: number;
  email: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreateBabyRequest {
  name: string;
  birth_date: string;
  baby_id: string;
}

export interface CreateRecordRequest {
  baby_id: number;
  content: string;
  tags?: string[];
}

// 邀请码相关类型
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

export interface JoinFamilyRequest {
  baby_id: number;
  code: string;
  role: string;
  name: string;
  reason?: string;
}

export interface MembershipApproval {
  id: number;
  baby_id: number;
  user_id: number;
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
