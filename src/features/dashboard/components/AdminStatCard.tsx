import { useId } from 'react';
import { Info } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

type AdminStatCardProps = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  /** 'danger' draws attention (e.g. Overdue > 0). Defaults to 'neutral'. */
  tone?: 'neutral' | 'danger';
  /** Smaller, quieter card for secondary metrics. */
  compact?: boolean;
};

export const AdminStatCard = ({
  label,
  value,
  icon: Icon,
  description,
  tone = 'neutral',
  compact = false,
}: AdminStatCardProps) => {
  const tipId = useId();
  const isDanger = tone === 'danger';

  return (
    <div
      className={cn(
        'flex flex-col rounded-md border shadow-sm',
        compact ? 'gap-1 p-3' : 'gap-2 p-5',
        isDanger ? 'border-danger/40 bg-danger/5' : 'border-border bg-surface'
      )}
    >
      <div className="flex items-center gap-2">
        <div className={cn('rounded-sm p-1', isDanger ? 'bg-danger/10' : 'bg-surface-2')}>
          <Icon
            className={cn('h-3 w-3', isDanger ? 'text-danger' : 'text-accent')}
            aria-hidden="true"
          />
        </div>
        <p
          className={cn(
            'text-xs font-medium uppercase tracking-wide',
            isDanger ? 'text-danger' : 'text-text-secondary'
          )}
        >
          {label}
        </p>
      </div>

      <div className="flex items-end justify-between gap-3">
        <p
          className={cn(
            'font-semibold tabular-nums',
            compact ? 'text-xl' : 'text-3xl',
            isDanger ? 'text-danger' : 'text-text-primary'
          )}
        >
          {value}
        </p>

        {description && (
          <span className="group relative inline-flex">
            <button
              type="button"
              aria-label={`About ${label}`}
              aria-describedby={tipId}
              className="rounded-full text-text-secondary transition hover:text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <span
              role="tooltip"
              id={tipId}
              className="pointer-events-none absolute right-0 top-full z-10 mt-2 w-48 rounded-md border border-white/20 bg-surface/60 px-3 py-2 text-xs normal-case leading-snug tracking-normal text-text-primary opacity-0 shadow-lg backdrop-blur-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none"
            >
              {description}
            </span>
          </span>
        )}
      </div>
    </div>
  );
};