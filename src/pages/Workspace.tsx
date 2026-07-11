import { useState } from 'react';
import VoiceRecorder from '@/components/VoiceRecorder';
import RecordForm from '@/components/RecordForm';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useRecordStore } from '@/store/useRecordStore';
import { todayStr, friendlyDate, weekdayCn } from '@/lib/date';
import { Check, BookHeart } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Workspace() {
  const lang = useSettingsStore((s) => s.lang);
  const records = useRecordStore((s) => s.records);
  const toggleStatus = useRecordStore((s) => s.toggleStatus);
  const [formContent, setFormContent] = useState('');

  const today = todayStr();
  const todayRecords = records.filter((r) => r.date === today);
  const todayTasks = todayRecords.filter((r) => r.type === 'task');
  const todayDone = todayTasks.filter((r) => r.status === 'done').length;

  const handleTranscript = (text: string) => {
    setFormContent(text);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* 日期与今日概览 */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-serif text-xl text-txt">{friendlyDate(today)}</p>
          <p className="text-sm text-txt-muted">{weekdayCn(today)} · 今日记录</p>
        </div>
        {todayTasks.length > 0 && (
          <div className="rounded-xl bg-primary-light px-4 py-2 text-center">
            <p className="font-serif text-lg font-bold text-primary">
              {todayDone}
              <span className="text-sm font-normal">/{todayTasks.length}</span>
            </p>
            <p className="text-xs text-primary/70">已完成任务</p>
          </div>
        )}
      </div>

      {/* 语音录入 */}
      <VoiceRecorder lang={lang} onTranscript={handleTranscript} />

      {/* 快捷录入表单 */}
      <RecordForm
        initialContent={formContent}
        onContentChange={setFormContent}
      />

      {/* 今日记录预览 */}
      {todayRecords.length > 0 && (
        <div className="space-y-3">
          <h2 className="px-1 font-serif text-base text-txt">今日记录</h2>
          <div className="space-y-2">
            {todayRecords.map((r) => (
              <div
                key={r.id}
                className="card flex items-center gap-3 px-4 py-2.5"
              >
                {r.type === 'task' ? (
                  <button
                    onClick={() => toggleStatus(r.id)}
                    className={cn(
                      'flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition-all',
                      r.status === 'done'
                        ? 'border-success bg-success text-white'
                        : 'border-border hover:border-success',
                    )}
                  >
                    {r.status === 'done' && <Check className="h-3 w-3" strokeWidth={3} />}
                  </button>
                ) : (
                  <BookHeart className="h-4 w-4 flex-shrink-0 text-accent" />
                )}
                <p
                  className={cn(
                    'flex-1 truncate text-sm',
                    r.status === 'done' && r.type === 'task'
                      ? 'text-txt-muted line-through'
                      : 'text-txt',
                  )}
                >
                  {r.content}
                </p>
                <span
                  className={cn(
                    'chip flex-shrink-0',
                    r.type === 'task' ? 'bg-primary-light text-primary' : 'bg-accent-light text-accent',
                  )}
                >
                  {r.category}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
