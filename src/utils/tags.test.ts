/**
 * tags.test.ts — 标签工具测试
 */
import { describe, it, expect } from 'vitest';
import { getTagColor, categorizeTags, suggestMilestoneForDay } from './tags';

describe('getTagColor', () => {
  it('空标签应返回蓝色', () => {
    expect(getTagColor()).toBe('blue');
    expect(getTagColor([])).toBe('blue');
  });

  it('里程碑标签应返回对应颜色', () => {
    expect(getTagColor(['满月'])).toBe('cyan');
    expect(getTagColor(['百日'])).toBe('gold');
    expect(getTagColor(['周岁'])).toBe('volcano');
    expect(getTagColor(['第一次笑'])).toBe('green');
    expect(getTagColor(['翻身'])).toBe('orange');
  });

  it('普通标签应返回蓝色', () => {
    expect(getTagColor(['吃饭'])).toBe('blue');
    expect(getTagColor(['睡觉', '玩耍'])).toBe('blue');
  });

  it('混合标签优先里程碑颜色', () => {
    expect(getTagColor(['吃饭', '满月'])).toBe('cyan');
  });
});

describe('categorizeTags', () => {
  it('应正确分类里程碑和普通标签', () => {
    const result = categorizeTags(['满月', '吃饭', '睡觉', '翻身']);
    expect(result.milestones).toEqual(['满月', '翻身']);
    expect(result.normal).toEqual(['吃饭', '睡觉']);
  });

  it('空数组应返回两组空', () => {
    const result = categorizeTags([]);
    expect(result.milestones).toEqual([]);
    expect(result.normal).toEqual([]);
  });
});

describe('suggestMilestoneForDay', () => {
  it('第 0 天建议出生', () => {
    expect(suggestMilestoneForDay(0)).toContain('出生');
  });

  it('第 7 天建议第一周', () => {
    expect(suggestMilestoneForDay(7)).toContain('第一周');
  });

  it('第 100 天建议百日', () => {
    expect(suggestMilestoneForDay(100)).toContain('百日');
  });

  it('第 365 天建议周岁', () => {
    expect(suggestMilestoneForDay(365)).toContain('周岁');
  });

  it('未知天数应返回空数组', () => {
    expect(suggestMilestoneForDay(50)).toEqual([]);
  });
});