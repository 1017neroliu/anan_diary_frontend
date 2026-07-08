/**
 * age.ts — 宝宝年龄计算工具
 * 职责单一：给定出生日期，返回年龄相关信息（天数、月数、年龄字符串等）。
 */
import dayjs from 'dayjs';

export interface BabyAge {
  /** 出生日期 YYYY-MM-DD */
  birthDate: string;
  /** 总天数 */
  days: number;
  /** 总月数（≈ days / 30） */
  months: number;
  /** 整年数 */
  years: number;
  /** 人类可读年龄，如 "3个月"、"1岁2个月"、"15天" */
  display: string;
}

/**
 * 计算宝宝年龄
 * 只计算日期差，忽略具体时间（出生当天算第 0 天）
 */
export function calculateBabyAge(birthDate: string): BabyAge {
  const birth = dayjs(birthDate).startOf('day');
  const now = dayjs().startOf('day');
  const days = now.diff(birth, 'day');
  const months = now.diff(birth, 'month');
  const years = now.diff(birth, 'year');
  const remainingMonths = months - years * 12;

  let display: string;
  if (years > 0) {
    display = remainingMonths > 0
      ? `${years}岁${remainingMonths}个月`
      : `${years}岁`;
  } else if (months > 0) {
    display = `${months}个月`;
  } else {
    display = `${days}天`;
  }

  return { birthDate, days, months, years, display };
}

/** 得到宝宝出生距今的天数（用于包裹在 useMemo 里的纯计算） */
export function babyAgeInDays(birthDate: string): number {
  return dayjs().startOf('day').diff(dayjs(birthDate).startOf('day'), 'day');
}

/** 得到宝宝出生距今的月数 */
export function babyAgeInMonths(birthDate: string): number {
  return dayjs().startOf('day').diff(dayjs(birthDate).startOf('day'), 'month');
}