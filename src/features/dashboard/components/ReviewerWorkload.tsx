import { Users } from 'lucide-react';

import { SectionCard } from '@/components/ui';


type Row = { 
  name: string; 
  inReview: number; 
  completed30d: number 
};

export const ReviewerWorkload = ({ rows }: { rows: Row[] }) => {
  
  const max = Math.max(1, ...rows.map((row) => row.inReview));

  return (
    <SectionCard icon={Users} title="Reviewer Workload">
      {rows.length === 0 ? (
        <p className="text-sm text-text-secondary">No reviewers have picked up a PIA yet.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {[...rows].sort((a, b) => b.inReview - a.inReview).map((r) => (
            <li key={r.name}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="truncate text-sm font-medium text-text-primary">{r.name}</span>
                <span className="shrink-0 text-xs tabular-nums text-text-secondary">
                  {r.inReview} in review
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${r.name} workload`}
                aria-valuenow={r.inReview}
                aria-valuemax={max}
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface"
              >
                <div className="h-full rounded-full bg-accent" style={{ width: `${(r.inReview / max) * 100}%` }} />
              </div>
              <p className="mt-1 text-xs tabular-nums text-text-muted">{r.completed30d} done (30d)</p>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
};