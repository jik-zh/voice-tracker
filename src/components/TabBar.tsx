import { Mic, ListTodo, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type TabKey = 'workspace' | 'records' | 'dashboard';

interface TabBarProps {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}

const TABS: { key: TabKey; label: string; icon: typeof Mic }[] = [
  { key: 'workspace', label: '工作台', icon: Mic },
  { key: 'records', label: '记录列表', icon: ListTodo },
  { key: 'dashboard', label: '数据看板', icon: BarChart3 },
];

export default function TabBar({ active, onChange }: TabBarProps) {
  return (
    <nav className="mx-auto max-w-6xl px-5">
      <div className="flex gap-1 rounded-2xl bg-surface-alt p-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = active === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => onChange(tab.key)}
              className={cn(
                'flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-surface text-primary shadow-soft'
                  : 'text-txt-secondary hover:text-txt',
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
