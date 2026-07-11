// 日期工具函数

export function todayStr(): string {
  const d = new Date();
  return formatDate(d);
}

export function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

// 获取最近 n 天的日期数组（含今天，从早到晚）
export function recentDays(n: number): string[] {
  const today = new Date();
  const arr: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    arr.push(formatDate(addDays(today, -i)));
  }
  return arr;
}

// 友好的日期显示
export function friendlyDate(s: string): string {
  const d = parseDate(s);
  const today = new Date();
  const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = Math.round((todayDate.getTime() - target.getTime()) / 86400000);
  if (diff === 0) return '今天';
  if (diff === 1) return '昨天';
  if (diff === 2) return '前天';
  if (diff < 7 && diff > 0) return `${diff}天前`;
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

// 星期几（中文）
export function weekdayCn(s: string): string {
  const d = parseDate(s);
  return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
}
