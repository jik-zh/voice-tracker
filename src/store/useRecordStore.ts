import { create } from 'zustand';
import type { RecordItem, RecordType, TaskStatus } from '@/types';
import { supabase } from '@/lib/supabase';

// 数据库行类型
interface RecordRow {
  id: string;
  type: RecordType;
  content: string;
  status: TaskStatus;
  date: string;
  category: string;
  created_at: string;
  updated_at: string;
}

function rowToItem(row: RecordRow): RecordItem {
  return {
    id: row.id,
    type: row.type,
    content: row.content,
    status: row.status,
    date: row.date,
    category: row.category,
    createdAt: new Date(row.created_at).getTime(),
    updatedAt: new Date(row.updated_at).getTime(),
  };
}

function todayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

interface RecordState {
  records: RecordItem[];
  loading: boolean;
  error: string | null;
  fetchRecords: () => Promise<void>;
  addRecord: (content: string, type: RecordType, category: string, status?: TaskStatus) => Promise<void>;
  updateRecord: (id: string, patch: Partial<Omit<RecordItem, 'id' | 'createdAt'>>) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
  toggleStatus: (id: string) => Promise<void>;
  clearRecords: () => void;
}

export const useRecordStore = create<RecordState>((set, get) => ({
  records: [],
  loading: false,
  error: null,

  fetchRecords: async () => {
    set({ loading: true, error: null });
    const { data, error } = await supabase
      .from('records')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      set({ loading: false, error: error.message });
      return;
    }
    set({ records: (data as RecordRow[]).map(rowToItem), loading: false });
  },

  addRecord: async (content, type, category, status = 'pending') => {
    const { data, error } = await supabase
      .from('records')
      .insert({
        type,
        content: content.trim(),
        status: type === 'reflection' ? 'done' : status,
        date: todayStr(),
        category,
      })
      .select()
      .single();
    if (error) {
      set({ error: error.message });
      throw error;
    }
    const item = rowToItem(data as RecordRow);
    set((state) => ({ records: [item, ...state.records] }));
  },

  updateRecord: async (id, patch) => {
    const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.content !== undefined) update.content = patch.content;
    if (patch.status !== undefined) update.status = patch.status;
    if (patch.category !== undefined) update.category = patch.category;
    if (patch.type !== undefined) update.type = patch.type;

    // 乐观更新
    set((state) => ({
      records: state.records.map((r) =>
        r.id === id ? { ...r, ...patch, updatedAt: Date.now() } : r,
      ),
    }));

    const { error } = await supabase.from('records').update(update).eq('id', id);
    if (error) {
      set({ error: error.message });
      // 回滚：重新拉取
      await get().fetchRecords();
      throw error;
    }
  },

  deleteRecord: async (id) => {
    const prev = get().records;
    set((state) => ({ records: state.records.filter((r) => r.id !== id) }));
    const { error } = await supabase.from('records').delete().eq('id', id);
    if (error) {
      set({ error: error.message, records: prev });
      throw error;
    }
  },

  toggleStatus: async (id) => {
    const record = get().records.find((r) => r.id === id);
    if (!record) return;
    const newStatus: TaskStatus = record.status === 'done' ? 'pending' : 'done';
    await get().updateRecord(id, { status: newStatus });
  },

  clearRecords: () => set({ records: [], error: null }),
}));
