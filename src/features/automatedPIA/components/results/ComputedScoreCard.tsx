import type { CSSProperties } from 'react';
import { Gauge } from 'lucide-react';

import type { PIAAnalysis } from '@/lib/supabase/pia';
import { Badge, SectionCard } from '@/components/ui';

import { BREAKDOWN_ROWS, getRiskLevelConfig } from '../../constants/riskLevel';


export const ComputedScoreCard = ({ analysis }: { analysis: PIAAnalysis }) => {

  const { score, level, breakdown } = analysis;
  const config = getRiskLevelConfig(level);

  console.log("ANALYSIS", analysis);
  return (
    <SectionCard 
      icon={Gauge} 
      title="Computed Risk Score" 
      actions={
        <Badge {...config.badge} className="uppercase">
          {config.label}
        </Badge>
      }
      enterDelay={30}
    >
      <p className="mb-4 text-xs text-text-muted">
        Calculated from your form answers using fixed rules. The same answers always give the same score.
      </p>

      <div className="flex items-baseline gap-2">
        <span className="font-display text-5xl font-bold text-text-primary">{score}</span>
        <span className="text-sm text-text-secondary">/ 100</span>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-2">
        <div
          className={`enter-bar h-full rounded-full ${config.bar}`}
          style={{
            width: `${Math.min(100, Math.max(0, score))}%`,
            '--enter-delay': '200ms',
          } as CSSProperties}
        />

      </div>

      <ul className="mt-6 flex flex-col gap-3">
        {BREAKDOWN_ROWS.map(({ key, label, max }, index) => {
          const value = breakdown[key];
          const isCredit = key === 'mitigation';
          const width = Math.min(100, (Math.abs(value) / max) * 100);
          return (
            <li key={key} className="flex flex-col gap-1">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">
                  {label}
                </span>
                <span className="text-text-primary">
                  {value > 0 ? `+${value}` : value} <span className="text-text-muted">/ {isCredit ? `−${max}` : max}</span>
                </span>
              </div>
              
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                <div
                  className={`enter-bar h-full rounded-full ${isCredit ? 'bg-success' : 'bg-accent'}`}
                  style={{
                    width: `${width}%`,
                    '--enter-delay': `${300 + index * 60}ms`,
                  } as CSSProperties}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </SectionCard>
  );
};