/**
 * tags.ts — 标签工具函数
 * 职责：标签颜色映射、分组、建议标签等纯函数。
 */

/** 里程碑标签 → 颜色映射 */
const MILESTONE_COLORS: Record<string, string> = {
  '第一次抬头': 'green',
  '第一次笑': 'green',
  '翻身': 'orange',
  '爬行': 'orange',
  '走路': 'orange',
  '说话': 'orange',
  '满月': 'cyan',
  '百日': 'gold',
  '百日快乐': 'gold',
  '百天': 'gold',
  '周岁': 'volcano',
  '第一周': 'blue',
  '第二周': 'blue',
  '第三周': 'blue',
  '满月快乐': 'cyan',
  '生日快乐': 'volcano',
};

/** 默认标签颜色 */
const DEFAULT_TAG_COLOR = 'blue';

/**
 * 根据标签内容获取颜色
 * 如果标签列表中匹配到里程碑，取里程碑颜色；否则返回默认蓝色。
 */
export function getTagColor(tags?: string[]): string {
  if (!tags || tags.length === 0) return DEFAULT_TAG_COLOR;

  for (const tag of tags) {
    if (MILESTONE_COLORS[tag]) {
      return MILESTONE_COLORS[tag];
    }
  }
  return DEFAULT_TAG_COLOR;
}

/**
 * 将标签分为"里程碑"和"普通"两组
 */
export function categorizeTags(tags: string[]): {
  milestones: string[];
  normal: string[];
} {
  const milestoneKeys = new Set(Object.keys(MILESTONE_COLORS));
  const milestones: string[] = [];
  const normal: string[] = [];

  for (const tag of tags) {
    if (milestoneKeys.has(tag)) {
      milestones.push(tag);
    } else {
      normal.push(tag);
    }
  }

  return { milestones, normal };
}

/**
 * 根据天数获取建议的里程碑标签
 */
export function suggestMilestoneForDay(days: number): string[] {
  const suggestions: Record<number, string[]> = {
    0: ['出生'],
    7: ['第一周'],
    14: ['第二周'],
    21: ['第三周'],
    30: ['满月'],
    100: ['百日'],
    365: ['周岁'],
  };
  return suggestions[days] ?? [];
}