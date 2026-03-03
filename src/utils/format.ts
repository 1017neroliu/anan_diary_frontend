import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

// 扩展dayjs
dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

/**
 * 格式化日期为可读字符串
 */
export const formatDate = (dateString: string, format: string = 'YYYY-MM-DD') => {
  return dayjs(dateString).format(format);
};

/**
 * 格式化为本地时间字符串
 */
export const formatLocalTime = (dateString: string) => {
  return dayjs(dateString).format('YYYY-MM-DD HH:mm:ss');
};

/**
 * 相对时间（如：3分钟前、1小时前）
 */
export const timeAgo = (dateString: string) => {
  return dayjs(dateString).fromNow();
};

/**
 * 获取今天的日期字符串 (YYYY-MM-DD)
 */
export const getTodayString = () => {
  return dayjs().format('YYYY-MM-DD');
};

/**
 * 获取本周开始日期
 */
export const getWeekStart = () => {
  return dayjs().startOf('week').format('YYYY-MM-DD');
};

/**
 * 获取本月开始日期
 */
export const getMonthStart = () => {
  return dayjs().startOf('month').format('YYYY-MM-DD');
};

/**
 * 计算宝宝年龄
 * 只计算日期差，忽略具体时间（出生当天算第 0 天）
 */
export const calculateBabyAge = (birthDate: string) => {
  const birth = dayjs(birthDate).startOf('day');
  const now = dayjs().startOf('day');
  const years = now.diff(birth, 'year');
  const months = now.diff(birth, 'month');
  const days = now.diff(birth, 'day');

  return { years, months, days, birth: birth.format('YYYY-MM-DD') };
};

/**
 * 根据标签获取颜色
 */
export const getTagColor = (tags?: string[]) => {
  if (!tags || tags.length === 0) return 'blue';

  const milestoneColors: Record<string, string> = {
    '第一次抬头': 'green',
    '第一次笑': 'green',
    '翻身': 'orange',
    '爬行': 'orange',
    '满月': 'cyan',
    '百日': 'gold',
    '百日快乐': 'gold',
    '第一周': 'blue',
    '第二周': 'blue',
    '第三周': 'blue',
  };

  for (const tag of tags) {
    if (milestoneColors[tag]) {
      return milestoneColors[tag];
    }
  }

  return 'blue';
};

/**
 * 验证邮箱格式
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * 验证密码强度
 */
export const isPasswordStrong = (password: string): boolean => {
  return password.length >= 6;
};
