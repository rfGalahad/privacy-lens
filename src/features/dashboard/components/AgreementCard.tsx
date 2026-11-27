import { SectionCard } from '@/components/ui';
import { Scale } from 'lucide-react';
import type { getAgreement } from '../adminStats';



const percent = (part: number, whole: number) => (whole === 0 ? '—' : `${Math.round((part / whole) * 100)}%`);

const Row = ({ label, value, hint }: { label: string; value: string; hint: string }) => (
  <li className="flex items-center justify-between gap-3">
    <div>
      <p className="text-sm text-text-primary">{label}</p>
      <p className="text-xs text-text-muted">{hint}</p>
    </div>
    <span className="font-display text-2xl font-bold text-text-primary">{value}</span>
  </li>
);

export const AgreementCard = ({ data }: { data: ReturnType<typeof getAgreement> }) => (
  <SectionCard 
    icon={Scale} 
    title="AI Reliability"
  >
    <ul className="flex flex-col gap-4">
      <Row label="AI matches computed score" value={percent(data.aiMatchesComputed, data.analyzed)}
        hint={`${data.aiMatchesComputed} of ${data.analyzed} PIAs`} />
      <Row label="AI rated higher than score" value={percent(data.aiHigher, data.analyzed)}
        hint="Risks the form answers alone don't show" />
      <Row label="Reviewer changed AI level" value={percent(data.finalChangedFromAi, data.reviewed)}
        hint={`${data.finalChangedFromAi} of ${data.reviewed} reviewed PIAs`} />
    </ul>
    <p className="mt-4 text-xs text-text-muted">
      A high "changed" rate means the prompt or scoring needs tuning.
    </p>
  </SectionCard>
);