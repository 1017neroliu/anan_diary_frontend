/**
 * permissions.ts — 权限判断工具函数
 * 不涉及 API 调用，仅做纯逻辑判断。
 */
import { Role } from '../types';

/**
 * 是否为宝宝创建者（管理员）
 * @param babyUserId 宝宝的 user_id（即 babies.user_id）
 * @param currentUserId 当前登录用户 ID
 */
export function isCreator(babyUserId: number, currentUserId: number): boolean {
  return babyUserId === currentUserId;
}

/**
 * 角色是否具有管理权限（爸爸/妈妈/爷爷/奶奶/姥姥/姥爷可管理，哥哥/姐姐视为观察者）
 */
export function canManageByRole(role: Role | string): boolean {
  return ['爸爸', '妈妈', '爷爷', '奶奶', '姥姥', '姥爷'].includes(role);
}

/**
 * 检查当前用户是否能看到某模块
 */
export function canViewRecords(isMember: boolean): boolean {
  return isMember;
}

/**
 * 获取角色的辅助排序权重（用于家庭管理列表排序）
 */
export function roleSortWeight(role: Role | string): number {
  const weights: Record<string, number> = {
    '爸爸': 0,
    '妈妈': 1,
    '爷爷': 2,
    '奶奶': 3,
    '姥姥': 4,
    '姥爷': 5,
    '哥哥': 6,
    '姐姐': 7,
  };
  return weights[role] ?? 99;
}