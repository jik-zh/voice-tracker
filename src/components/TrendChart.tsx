import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp } from 'lucide-react';
import type { RecordItem } from '@/types';
import { weekTrend } from '@/lib/stats';

interface TrendChartProps {
  records: RecordItem[];
}

export default function TrendChart({ records }: TrendChartProps) {
  const data = weekTrend(records);

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center gap-2">
        <TrendingUp className="h-4 w-4 text-primary" />
        <h3 className="font-serif text-base text-txt">近7天任务趋势</h3>
      </div>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: 'rgb(var(--text-secondary))', fontSize: 12 }}
              axisLine={{ stroke: 'rgb(var(--border))' }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: 'rgb(var(--text-secondary))', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: 'rgb(var(--surface))',
                border: '1px solid rgb(var(--border))',
                borderRadius: '12px',
                fontSize: '13px',
                color: 'rgb(var(--text))',
              }}
              labelStyle={{ color: 'rgb(var(--text-secondary))' }}
            />
            <Legend
              wrapperStyle={{ fontSize: '12px', color: 'rgb(var(--text-secondary))' }}
              iconType="circle"
            />
            <Line
              type="monotone"
              dataKey="total"
              name="任务总数"
              stroke="rgb(var(--primary))"
              strokeWidth={2.5}
              dot={{ fill: 'rgb(var(--primary))', r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="done"
              name="已完成"
              stroke="rgb(var(--success))"
              strokeWidth={2.5}
              strokeDasharray="5 4"
              dot={{ fill: 'rgb(var(--success))', r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
