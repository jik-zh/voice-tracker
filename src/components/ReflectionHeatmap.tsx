import { CalendarHeart } from 'lucide-react';
import type { RecordItem } from '@/types';
import { reflectionHeatmap } from '@/lib/stats';
import { friendlyDate } from '@/lib/date';
import { cn } from '@/lib/utils';

interface ReflectionHeatmapProps {
  records: RecordItem[];
  days?: number;
}

export default function ReflectionHeatmap({ records, days = 35 }: ReflectionHeatmapProps) {
  const data = reflectionHeatmap(records, days);
  const maxCount = Math.max(1, ...data.map((d) => d.count));

  const colorFor = (count: number) => {
    if (count === 0) return 'bg-surface-alt';
    const ratio = count / maxCount;
    if (ratio > 0.75) return 'bg-accent';
    if (ratio > 0.5) return 'bg-accent/70';
    if (ratio > 0.25) return 'bg-accent/45';
    return 'bg-accent/25';
  };

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center gap-2">
        <CalendarHeart className="h-4 w-4 text-accent" />
        <h3 className="font-serif text-base text-txt">反思热力图</h3>
        <span className="ml-auto text-xs text-txt-muted">近{days}天</span>
      </div>

      {/* 热力网格 */}
      <div className="grid grid-flow-col grid-rows-7 gap-1.5" style={{ gridAutoColumns: 'minmax(0, 1fr)' }}>
        {data.map((d) => (
          <div
            key={d.date}
            className={cn(
              'group relative aspect-square rounded-md transition-all hover:ring-2 hover:ring-accent/40',
              colorFor(d.count),
            )}
            title={`${friendlyDate(d.date)}: ${d.count} 条反思`}
          >
            {d.count > 0 && (
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white">
                {d.count}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* 图例 */}
      <div className="mt-4 flex items-center justify-end gap-1.5 text-xs text-txt-muted">
        <span>少</span>
        <span className="h-3 w-3 rounded-sm bg-surface-alt" />
        <span className="h-3 w-3 rounded-sm bg-accent/25" />
        <span className="h-3 w-3 rounded-sm bg-accent/45" />
        <span className="h-3 w-3 rounded-sm bg-accent/70" />
        <span className="h-3 w-3 rounded-sm bg-accent" />
        <span>多</span>
      </div>
    </div>
  );
}
