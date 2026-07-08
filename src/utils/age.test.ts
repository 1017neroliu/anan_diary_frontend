/**
 * age.test.ts — 宝宝年龄计算测试
 */
import { describe, it, expect } from 'vitest';
import { calculateBabyAge, babyAgeInDays } from './age';

describe('calculateBabyAge', () => {
  it('出生当天应为 "0天"', () => {
    const today = new Date().toISOString().slice(0, 10);
    const result = calculateBabyAge(today);
    expect(result.days).toBe(0);
    expect(result.display).toBe('0天');
  });

  it('一天前应为 "1天"', () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const result = calculateBabyAge(yesterday);
    expect(result.days).toBe(1);
    expect(result.display).toContain('天');
  });

  it('约30天前应显示月', () => {
    const past = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
    const result = calculateBabyAge(past);
    expect(result.months).toBeGreaterThanOrEqual(0);
    expect(result.days).toBeGreaterThanOrEqual(30);
  });

  it('约一年前应显示岁', () => {
    const past = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10);
    const result = calculateBabyAge(past);
    expect(result.years).toBeGreaterThanOrEqual(1);
  });
});

describe('babyAgeInDays', () => {
  it('今天出生应为 0', () => {
    const today = new Date().toISOString().slice(0, 10);
    expect(babyAgeInDays(today)).toBe(0);
  });

  it('昨天应为 1', () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    expect(babyAgeInDays(yesterday)).toBe(1);
  });
});