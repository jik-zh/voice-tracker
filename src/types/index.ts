// 记录类型
export type RecordType = 'task' | 'reflection';

// 任务状态
export type TaskStatus = 'pending' | 'done';

// 单条记录
export interface RecordItem {
  id: string;
  type: RecordType;
  content: string;
  status: TaskStatus;
  date: string; // YYYY-MM-DD
  category: string;
  createdAt: number;
  updatedAt: number;
}

// 用户设置
export interface Settings {
  lang: string;
  theme: 'light' | 'dark';
  updatedAt: number;
}

// 分类预设
export const CATEGORIES = ['工作', '学习', '生活', '健康', '其他'] as const;

// LocalStorage 键
export const STORAGE_KEYS = {
  records: 'voice-tracker:records',
  settings: 'voice-tracker:settings',
} as const;
