import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number | string;
  unit?: string;
  hint?: string;
  trend?: 'up' | 'down' | 'flat';
  variant?: 'primary' | 'accent' | 'success';
}

export default function StatCard({
  icon: Icon,
  label,
  value,
  unit,
  hint,
  variant = 'primary',
}: StatCardProps) {
  const styles = {
    primary: { bg: 'bg-primary-light', text: 'text-primary', ring: 'ring-primary/20' },
    accent: { bg: 'bg-accent-light', text: 'text-accent', ring: 'ring-accent/20' },
    success: { bg: 'bg-success/15', text: 'text-success', ring: 'ring-success/20' },
  }[variant];

  return (
    <div className="card animate-fade-in p-5">
      <div className="flex items-start justify-between">
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', styles.bg)}>
          <Icon className={cn('h-5 w-5', styles.text)} />
        </div>
      </div>
      <div className="mt-3">
        <div className="flex items-baseline gap-1">
          <span className="font-serif text-3xl font-bold text-txt">{value}</span>
          {unit && <span className="text-sm text-txt-muted">{unit}</span>}
        </div>
        <p className="mt-0.5 text-sm text-txt-secondary">{label}</p>
        {hint && <p className="mt-1 text-xs text-txt-muted">{hint}</p>}
      </div>
    </div>
  );
}
