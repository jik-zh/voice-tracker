import { useMemo, useState } from 'react';
import { Check, Pencil, Trash2, X, ListTodo, BookHeart, Search, Filter } from 'lucide-react';
import { useRecordStore } from '@/store/useRecordStore';
import type { RecordItem, RecordType, TaskStatus } from '@/types';
import { friendlyDate, weekdayCn, todayStr } from '@/lib/date';
import { cn } from '@/lib/utils';

type TypeFilter = 'all' | RecordType;
type StatusFilter = 'all' | TaskStatus;

export default function RecordTable() {
  const records = useRecordStore((s) => s.records);
  const toggleStatus = useRecordStore((s) => s.toggleStatus);
  const deleteRecord = useRecordStore((s) => s.deleteRecord);
  const updateRecord = useRecordStore((s) => s.updateRecord);

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [keyword, setKeyword] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (typeFilter !== 'all' && r.type !== typeFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (keyword && !r.content.includes(keyword)) return false;
      return true;
    });
  }, [records, typeFilter, statusFilter, keyword]);

  // 按日期分组
  const grouped = useMemo(() => {
    const map = new Map<string, RecordItem[]>();
    filtered.forEach((r) => {
      if (!map.has(r.date)) map.set(r.date, []);
      map.get(r.date)!.push(r);
    });
    return Array.from(map.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [filtered]);

  const startEdit = (r: RecordItem) => {
    setEditingId(r.id);
    setEditContent(r.content);
  };

  const confirmEdit = () => {
    if (editingId && editContent.trim()) {
      updateRecord(editingId, { content: editContent.trim() });
    }
    setEditingId(null);
    setEditContent('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  if (records.length === 0) {
    return (
      <div className="card flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-light">
          <ListTodo className="h-7 w-7 text-primary" />
        </div>
        <p className="font-serif text-lg text-txt">还没有任何记录</p>
        <p className="mt-1 text-sm text-txt-secondary">去工作台用语音录第一条吧</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 筛选栏 */}
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <div className="flex items-center gap-2 text-sm text-txt-secondary">
          <Filter className="h-4 w-4" />
          <span>筛选</span>
        </div>

        {/* 类型筛选 */}
        <div className="flex gap-1.5">
          {([
            { v: 'all', label: '全部' },
            { v: 'task', label: '任务' },
            { v: 'reflection', label: '反思' },
          ] as { v: TypeFilter; label: string }[]).map((opt) => (
            <button
              key={opt.v}
              onClick={() => setTypeFilter(opt.v)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium transition-all',
                typeFilter === opt.v
                  ? 'bg-primary text-white'
                  : 'bg-surface-alt text-txt-secondary hover:text-txt',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* 状态筛选 */}
        <div className="flex gap-1.5">
          {([
            { v: 'all', label: '全部状态' },
            { v: 'pending', label: '待办' },
            { v: 'done', label: '已完成' },
          ] as { v: StatusFilter; label: string }[]).map((opt) => (
            <button
              key={opt.v}
              onClick={() => setStatusFilter(opt.v)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium transition-all',
                statusFilter === opt.v
                  ? 'bg-accent text-white'
                  : 'bg-surface-alt text-txt-secondary hover:text-txt',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* 关键词搜索 */}
        <div className="relative ml-auto">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-txt-muted" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索内容…"
            className="w-44 rounded-full border border-border bg-surface py-1.5 pl-9 pr-3 text-sm text-txt placeholder:text-txt-muted focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      {/* 按日期分组的列表 */}
      <div className="space-y-5">
        {grouped.length === 0 && (
          <div className="card px-6 py-12 text-center text-sm text-txt-secondary">
            没有匹配的记录
          </div>
        )}
        {grouped.map(([date, items]) => (
          <div key={date} className="animate-slide-up">
            <div className="mb-2 flex items-baseline gap-2 px-1">
              <span className="font-serif text-base text-txt">{friendlyDate(date)}</span>
              <span className="text-xs text-txt-muted">{weekdayCn(date)}</span>
              {date === todayStr() && (
                <span className="rounded-full bg-accent-light px-2 py-0.5 text-xs text-accent">
                  今日
                </span>
              )}
              <span className="text-xs text-txt-muted">· {items.length} 条</span>
            </div>

            <div className="card divide-y divide-border overflow-hidden">
              {items.map((r) => (
                <div
                  key={r.id}
                  className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-alt/50"
                >
                  {/* 完成状态/类型图标 */}
                  {r.type === 'task' ? (
                    <button
                      onClick={() => toggleStatus(r.id)}
                      className={cn(
                        'flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition-all',
                        r.status === 'done'
                          ? 'border-success bg-success text-white'
                          : 'border-border hover:border-success',
                      )}
                      aria-label="切换完成状态"
                    >
                      {r.status === 'done' && <Check className="h-3 w-3" strokeWidth={3} />}
                    </button>
                  ) : (
                    <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center">
                      <BookHeart className="h-4 w-4 text-accent" />
                    </span>
                  )}

                  {/* 内容 */}
                  <div className="min-w-0 flex-1">
                    {editingId === r.id ? (
                      <input
                        autoFocus
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') confirmEdit();
                          if (e.key === 'Escape') cancelEdit();
                        }}
                        className="w-full rounded-lg border border-primary bg-surface px-2 py-1 text-sm text-txt focus:outline-none"
                      />
                    ) : (
                      <p
                        className={cn(
                          'truncate text-sm',
                          r.status === 'done' && r.type === 'task'
                            ? 'text-txt-muted line-through'
                            : 'text-txt',
                        )}
                      >
                        {r.content}
                      </p>
                    )}
                  </div>

                  {/* 分类标签 */}
                  <span
                    className={cn(
                      'chip hidden flex-shrink-0 sm:inline-flex',
                      r.type === 'task' ? 'bg-primary-light text-primary' : 'bg-accent-light text-accent',
                    )}
                  >
                    {r.category}
                  </span>

                  {/* 操作按钮 */}
                  <div className="flex flex-shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    {editingId === r.id ? (
                      <>
                        <button
                          onClick={confirmEdit}
                          className="rounded-md p-1.5 text-success hover:bg-success/10"
                          aria-label="确认"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="rounded-md p-1.5 text-txt-muted hover:bg-surface-alt"
                          aria-label="取消"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEdit(r)}
                          className="rounded-md p-1.5 text-txt-secondary hover:bg-surface-alt hover:text-primary"
                          aria-label="编辑"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deleteRecord(r.id)}
                          className="rounded-md p-1.5 text-txt-secondary hover:bg-accent/10 hover:text-accent"
                          aria-label="删除"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
