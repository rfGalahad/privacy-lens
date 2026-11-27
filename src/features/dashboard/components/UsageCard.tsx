import { Sparkles } from 'lucide-react';
import type { MOCK_USAGE } from '../mockDashboard';
import { ResultSection } from '@/features/automatedPIA/components/results/ResultSection';



const Meter = ({ label, used, limit }: { label: string; used: number; limit: number }) => {
  const percent = Math.min(100, (used / limit) * 100);
  const nearLimit = percent >= 80;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-sm">
        <span className="text-text-secondary">{label}</span>
        <span className="font-medium text-text-primary">{limit - used} left</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
        <div className={`h-full rounded-full ${nearLimit ? 'bg-warning' : 'bg-accent'}`} style={{ width: `${percent}%` }} />
      </div>
      <span className="text-xs text-text-muted">{used} of {limit} used</span>
    </div>
  );
};

export const UsageCard = ({ usage }: { usage: typeof MOCK_USAGE }) => (
  <ResultSection icon={Sparkles} title="AI Analyses">
    <div className="flex flex-col gap-4">
      <Meter label="Today" used={usage.usedToday} limit={usage.dailyLimit} />
      <Meter label="This month" used={usage.usedThisMonth} limit={usage.monthlyLimit} />
    </div>
  </ResultSection>
);