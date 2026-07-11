import { CheckCircle2, Flame, BookHeart, Target } from 'lucide-react';
import StatCard from '@/components/StatCard';
import TrendChart from '@/components/TrendChart';
import ReflectionHeatmap from '@/components/ReflectionHeatmap';
import CategoryPie from '@/components/CategoryPie';
import { useRecordStore } from '@/store/useRecordStore';
import {
  todayTaskCount,
  todayCompletionRate,
  streakDays,
  weekReflectionCount,
} from '@/lib/stats';

export default function Dashboard() {
  const records = useRecordStore((s) => s.records);

  const taskCount = todayTaskCount(records);
  const completion = todayCompletionRate(records);
  const streak = streakDays(records);
  const weekReflection = weekReflectionCount(records);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* 指标卡片 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={Target}
          label="今日任务"
          value={taskCount}
          unit="项"
          variant="primary"
          hint={`${completion}% 完成率`}
        />
        <StatCard
          icon={CheckCircle2}
          label="今日完成率"
          value={completion}
          unit="%"
          variant="success"
          hint={completion >= 80 ? '表现出色' : completion >= 50 ? '继续加油' : '开始行动吧'}
        />
        <StatCard
          icon={Flame}
          label="连续打卡"
          value={streak}
          unit="天"
          variant="accent"
          hint={streak > 0 ? '保持势头' : '今天开始记录'}
        />
        <StatCard
          icon={BookHeart}
          label="本周反思"
          value={weekReflection}
          unit="篇"
          variant="primary"
          hint="近7天累计"
        />
      </div>

      {/* 图表区 */}
      <div className="grid gap-4 lg:grid-cols-2">
        <TrendChart records={records} />
        <ReflectionHeatmap records={records} />
      </div>

      <CategoryPie records={records} />
    </div>
  );
}
