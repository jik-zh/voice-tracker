import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import type { RecordItem } from '@/types';
import { categoryDistribution } from '@/lib/stats';

interface CategoryPieProps {
  records: RecordItem[];
}

const COLORS = ['#2D5F4E', '#E89B3C', '#5BAE7F', '#D4882A', '#7BA89A', '#C4856B'];

export default function CategoryPie({ records }: CategoryPieProps) {
  const data = categoryDistribution(records);

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center gap-2">
        <PieIcon className="h-4 w-4 text-primary" />
        <h3 className="font-serif text-base text-txt">任务分类分布</h3>
      </div>

      {data.length === 0 ? (
        <div className="flex h-48 items-center justify-center text-sm text-txt-muted">
          暂无数据
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <div className="h-44 w-44 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={70}
                  paddingAngle={3}
                  stroke="rgb(var(--surface))"
                  strokeWidth={2}
                >
                  {data.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'rgb(var(--surface))',
                    border: '1px solid rgb(var(--border))',
                    borderRadius: '12px',
                    fontSize: '13px',
                    color: 'rgb(var(--text))',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* 图例列表 */}
          <div className="flex-1 space-y-2">
            {data.map((slice, i) => {
              const total = data.reduce((s, d) => s + d.value, 0);
              const pct = Math.round((slice.value / total) * 100);
              return (
                <div key={slice.name} className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 flex-shrink-0 rounded-sm"
                    style={{ background: COLORS[i % COLORS.length] }}
                  />
                  <span className="flex-1 text-sm text-txt">{slice.name}</span>
                  <span className="text-sm font-medium text-txt">{slice.value}</span>
                  <span className="w-9 text-right text-xs text-txt-muted">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
