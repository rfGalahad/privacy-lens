import { Badge } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { PIAListRow, RiskLevel } from '@/lib/supabase/pia';
import { RISK_LEVEL_STYLES } from '../../constants/riskLevel';

type Layout = 'inline' | 'stacked';

const Indicator = ({
  label,
  level,
  layout,
}: {
  label: string;
  level: RiskLevel;
  layout: Layout;
}) => {
  const { label: levelLabel, dot } = RISK_LEVEL_STYLES[level];

  return (
    <span
      className={cn(
        'flex items-center gap-2 whitespace-nowrap text-xs',
        layout === 'stacked' && 'justify-between',
      )}
    >
      <span className="text-text-muted">{label}</span>
      <span className="inline-flex items-center gap-1.5 font-medium text-text-primary">
        <span aria-hidden className={cn('h-2 w-2 shrink-0 rounded-full', dot)} />
        {levelLabel}
      </span>
    </span>
  );
};

export const RiskSummary = ({
  pia,
  layout = 'stacked',
}: {
  pia: PIAListRow;
  /** "inline" for table cells, "stacked" for grid cards. */
  layout?: Layout;
}) => {
  // Admin decision made: the only filled, colored element
  if (pia.finalLevel) {
    const { label, badge } = RISK_LEVEL_STYLES[pia.finalLevel];

    return layout === 'inline' ? (
      <Badge {...badge} size="md" className="uppercase">
        {label}
      </Badge>
    ) : (
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-text-muted">Final risk</span>
        <Badge {...badge} size="md" className="uppercase">
          {label}
        </Badge>
      </div>
    );
  }

  if (!pia.computedLevel || !pia.aiLevel) {
    return <span className="text-xs text-text-muted">Not analyzed yet</span>;
  }

  // Awaiting review: quiet dots + text
  return (
    <div
      className={
        layout === 'inline'
          ? 'flex flex-wrap items-center gap-x-4 gap-y-1'
          : 'flex flex-col gap-1.5'
      }
    >
      <Indicator label="Score" level={pia.computedLevel} layout={layout} />
      <Indicator label="AI" level={pia.aiLevel} layout={layout} />
    </div>
  );
};