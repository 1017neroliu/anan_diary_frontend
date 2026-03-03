export interface User {
  id: number;
  email: string;
  name?: string;  // 用户姓名
  role: string;   // 爸爸/妈妈/爷爷/奶奶/姥姥/姥爷/哥哥/姐姐
  baby_id?: number | null;  // 宝宝ID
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
  media?: MediaItem[];  // 媒体文件
  member_name?: string;  // 家庭成员名字
  member_role?: string;  // 家庭成员角色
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
