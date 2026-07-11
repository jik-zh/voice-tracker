import { useState } from 'react';
import { ListTodo, BookHeart, Send, Sparkles, Loader2 } from 'lucide-react';
import { CATEGORIES, type RecordType } from '@/types';
import { useRecordStore } from '@/store/useRecordStore';
import { cn } from '@/lib/utils';

interface RecordFormProps {
  initialContent?: string;
  onContentChange?: (v: string) => void;
  onSaved?: () => void;
}

export default function RecordForm({ initialContent = '', onContentChange, onSaved }: RecordFormProps) {
  const addRecord = useRecordStore((s) => s.addRecord);
  const [type, setType] = useState<RecordType>('task');
  const [content, setContent] = useState(initialContent);
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [submitting, setSubmitting] = useState(false);

  // 同步外部传入内容（语音识别结果）
  useState(() => {
    if (initialContent) setContent(initialContent);
  });

  const handleContentChange = (v: string) => {
    setContent(v);
    onContentChange?.(v);
  };

  const handleSubmit = async () => {
    if (!content.trim() || submitting) return;
    setSubmitting(true);
    try {
      await addRecord(content, type, category);
      setContent('');
      onContentChange?.('');
      onSaved?.();
    } catch {
      // 错误已在 store 中设置
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-accent" />
        <span className="font-serif text-base text-txt">快捷录入</span>
      </div>

      {/* 类型切换 */}
      <div className="mb-3 flex gap-2">
        <button
          onClick={() => setType('task')}
          className={cn(
            'flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all',
            type === 'task'
              ? 'bg-primary text-white shadow-soft'
              : 'bg-surface-alt text-txt-secondary hover:text-txt',
          )}
        >
          <ListTodo className="h-4 w-4" />
          任务
        </button>
        <button
          onClick={() => setType('reflection')}
          className={cn(
            'flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all',
            type === 'reflection'
              ? 'bg-accent text-white shadow-soft'
              : 'bg-surface-alt text-txt-secondary hover:text-txt',
          )}
        >
          <BookHeart className="h-4 w-4" />
          反思
        </button>
      </div>

      {/* 内容输入 */}
      <textarea
        value={content}
        onChange={(e) => handleContentChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={
          type === 'task'
            ? '今天要完成什么？例如：完成项目报告第三章…'
            : '今天有什么感悟？例如：发现专注力比时长更重要…'
        }
        rows={3}
        className="input w-full resize-none"
      />

      {/* 分类与提交 */}
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-txt-muted">分类</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-sm text-txt focus:border-primary focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <button onClick={handleSubmit} disabled={!content.trim() || submitting} className="btn-primary">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              保存中…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              保存
              <span className="ml-1 hidden text-xs opacity-70 sm:inline">⌘+↵</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
