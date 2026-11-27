import Alert from '@/components/feedback/Alert';
import { SectionCard, Toggle } from '@/components/ui';
import type { MOCK_AI_USAGE } from '@/lib/supabase/pia';
import { Cpu } from 'lucide-react';
import { useState } from 'react';


export const AiControlCard = ({ usage }: { usage: typeof MOCK_AI_USAGE }) => {

  const [enabled, setEnabled] = useState(usage.aiEnabled);

  const handleToggle = (next: boolean) => {
    const message = next ? 'Turn AI analysis back on for all users?' : 'Turn AI analysis OFF for all users?';
    if (window.confirm(message)) setEnabled(next); // later: update app_settings
  };

  const stats = [
    ['Calls today', usage.callsToday],
    ['Calls this month', usage.callsThisMonth],
    ['Failed this month', usage.failedThisMonth],
    ['Tokens in (month)', usage.tokensInThisMonth.toLocaleString()],
    ['Tokens out (month)', usage.tokensOutThisMonth.toLocaleString()],
  ];

  return (
    <SectionCard icon={Cpu} title="AI Usage and Control">
      <div className="flex items-center justify-between gap-3 rounded-lg bg-surface p-3">
        <div>
          <p className="text-sm font-medium text-text-primary">AI analysis</p>
          <p className="text-xs text-text-secondary">Kill switch for all users</p>
        </div>
        <Toggle checked={enabled} onChange={handleToggle} label="AI analysis enabled" />
      </div>

      {!enabled && (
        <Alert variant="warning" className="mt-3" title="AI is off">
          New submissions will fail until you turn it back on.
        </Alert>
      )}

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-text-muted">{label}</dt>
            <dd className="text-lg font-semibold tabular-nums text-text-primary">{value}</dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  );
};