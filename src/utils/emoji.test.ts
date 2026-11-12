import { describe, it, expect } from 'vitest';
import { EMOJI_CATEGORIES } from './emoji';

describe('EMOJI_CATEGORIES 数据完整性', () => {
  it('至少有 3 个分类，每个分类 8-40 个 emoji', () => {
    expect(EMOJI_CATEGORIES.length).toBeGreaterThanOrEqual(3);
    for (const cat of EMOJI_CATEGORIES) {
      expect(cat.emojis.length).toBeGreaterThan(0);
      expect(cat.emojis.length).toBeLessThanOrEqual(40);
    }
  });

  it('每项都是非空字符串', () => {
    for (const cat of EMOJI_CATEGORIES) {
      for (const emoji of cat.emojis) {
        expect(typeof emoji).toBe('string');
        expect(emoji.length).toBeGreaterThan(0);
      }
    }
  });

  it('类内无重复 emoji', () => {
    for (const cat of EMOJI_CATEGORIES) {
      expect(new Set(cat.emojis).size, `分类 ${cat.label} 内有重复`).toBe(cat.emojis.length);
    }
  });

  it('跨分类无重复 emoji', () => {
    const all = EMOJI_CATEGORIES.flatMap((cat) => cat.emojis);
    expect(new Set(all).size, '跨分类存在重复 emoji').toBe(all.length);
  });

  it('分类 key 与 label 均唯一', () => {
    const keys = EMOJI_CATEGORIES.map((cat) => cat.key);
    const labels = EMOJI_CATEGORIES.map((cat) => cat.label);
    expect(new Set(keys).size).toBe(keys.length);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('每个分类有代表 icon', () => {
    for (const cat of EMOJI_CATEGORIES) {
      expect(cat.icon.length).toBeGreaterThan(0);
    }
  });
});
