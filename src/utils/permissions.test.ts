/**
 * permissions.test.ts — 权限判断测试
 */
import { describe, it, expect } from 'vitest';
import { isCreator, canManageByRole, roleSortWeight } from './permissions';

describe('isCreator', () => {
  it('相同 user_id 应返回 true', () => {
    expect(isCreator(1, 1)).toBe(true);
  });

  it('不同 user_id 应返回 false', () => {
    expect(isCreator(1, 2)).toBe(false);
  });
});

describe('canManageByRole', () => {
  it('父母应返回 true', () => {
    expect(canManageByRole('爸爸')).toBe(true);
    expect(canManageByRole('妈妈')).toBe(true);
  });

  it('祖父母应返回 true', () => {
    expect(canManageByRole('爷爷')).toBe(true);
    expect(canManageByRole('奶奶')).toBe(true);
    expect(canManageByRole('姥姥')).toBe(true);
    expect(canManageByRole('姥爷')).toBe(true);
  });

  it('兄弟姐妹应返回 false', () => {
    expect(canManageByRole('哥哥')).toBe(false);
    expect(canManageByRole('姐姐')).toBe(false);
  });
});

describe('roleSortWeight', () => {
  it('爸爸权重为 0（最前）', () => {
    expect(roleSortWeight('爸爸')).toBe(0);
  });

  it('姐姐权重为 7（最后）', () => {
    expect(roleSortWeight('姐姐')).toBe(7);
  });

  it('未知角色为 99', () => {
    expect(roleSortWeight('未知')).toBe(99);
  });
});