import { BarChart3 } from 'lucide-react';

import type { RiskLevel } from '@/lib/supabase/pia';
import { RISK_LEVEL_ORDER, RISK_LEVEL_STYLES } from '@/features/automatedPIA/constants/riskLevel';
import { SectionCard } from '@/components/ui';


export const RiskDistribution = ({ counts }: { counts: Record<RiskLevel, number> }) => {
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

  return (
    <SectionCard 
      icon={BarChart3} 
      title="Risk Overview"
    >
      {total === 0 ? (
        <p className="text-sm text-text-secondary">No analyzed PIAs yet.</p>
      ) : (
        <>
          <ul className="flex flex-col gap-4">
            {[...RISK_LEVEL_ORDER].reverse().map((level) => (
              <li key={level} className="flex flex-col gap-1">
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">{RISK_LEVEL_STYLES[level].label}</span>
                  <span className="font-medium text-text-primary">{counts[level]}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
                  <div
                    className={`h-full rounded-full ${RISK_LEVEL_STYLES[level].bar}`}
                    style={{ width: `${(counts[level] / total) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-text-muted">
            Uses the final level once reviewed, otherwise the higher of the computed and AI levels.
          </p>
        </>
      )}
    </SectionCard>
  );
};