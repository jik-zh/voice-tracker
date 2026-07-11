import type { RecordItem } from '@/types';
import { todayStr, recentDays, parseDate, addDays, formatDate } from './date';

// 今日任务数
export function todayTaskCount(records: RecordItem[]): number {
  const today = todayStr();
  return records.filter((r) => r.type === 'task' && r.date === today).length;
}

// 今日已完成任务数
export function todayDoneCount(records: RecordItem[]): number {
  const today = todayStr();
  return records.filter((r) => r.type === 'task' && r.date === today && r.status === 'done').length;
}

// 今日完成率
export function todayCompletionRate(records: RecordItem[]): number {
  const total = todayTaskCount(records);
  if (total === 0) return 0;
  return Math.round((todayDoneCount(records) / total) * 100);
}

// 本周反思数
export function weekReflectionCount(records: RecordItem[]): number {
  const days = recentDays(7);
  const set = new Set(days);
  return records.filter((r) => r.type === 'reflection' && set.has(r.date)).length;
}

// 连续打卡天数（有任务或反思的连续天数，从今天往回数）
export function streakDays(records: RecordItem[]): number {
  const dates = new Set(records.map((r) => r.date));
  let streak = 0;
  let cursor = new Date();
  // 如果今天没记录，从昨天开始算也可以保持连续性
  if (!dates.has(formatDate(cursor))) {
    cursor = addDays(cursor, -1);
  }
  while (dates.has(formatDate(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

// 近7天任务完成趋势
export interface TrendPoint {
  date: string;
  label: string;
  total: number;
  done: number;
}

export function weekTrend(records: RecordItem[]): TrendPoint[] {
  const days = recentDays(7);
  return days.map((date) => {
    const dayRecords = records.filter((r) => r.type === 'task' && r.date === date);
    const done = dayRecords.filter((r) => r.status === 'done').length;
    const d = parseDate(date);
    const label = `${d.getMonth() + 1}/${d.getDate()}`;
    return { date, label, total: dayRecords.length, done };
  });
}

// 反思热力图数据（近30天）
export interface HeatPoint {
  date: string;
  count: number;
}

export function reflectionHeatmap(records: RecordItem[], days = 30): HeatPoint[] {
  const recent = recentDays(days);
  return recent.map((date) => ({
    date,
    count: records.filter((r) => r.type === 'reflection' && r.date === date).length,
  }));
}

// 任务分类分布
export interface CategorySlice {
  name: string;
  value: number;
}

export function categoryDistribution(records: RecordItem[]): CategorySlice[] {
  const map = new Map<string, number>();
  records.forEach((r) => {
    map.set(r.category, (map.get(r.category) || 0) + 1);
  });
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}
