import type { BadgeColor, BadgeVariant } from '@/components/ui/Badge';
import type { RiskLevel } from '@/lib/supabase/pia';


export const RISK_LEVEL_ORDER: RiskLevel[] = ['low', 'medium', 'high', 'critical'];

export interface RiskLevelConfig {
  label: string;
  badge: { color: BadgeColor; variant: BadgeVariant };
  bar: string;
  dot: string;
}

const NOT_ASSESSED: RiskLevelConfig = {
  label: 'Not assessed',
  badge: { color: 'neutral', variant: 'soft' },
  bar: 'bg-neutral',   // adjust to whatever neutral token you use
  dot: 'bg-neutral',
};

export const RISK_LEVEL_STYLES: Record<RiskLevel, RiskLevelConfig> = {
  low: {
    label: 'Low',
    badge: { color: 'success', variant: 'soft' },
    bar: 'bg-success',
    dot: 'bg-success',
  },
  medium: {
    label: 'Medium',
    badge: { color: 'warning', variant: 'soft' },
    bar: 'bg-warning',
    dot: 'bg-warning',
  },
  high: {
    label: 'High',
    badge: { color: 'danger', variant: 'soft' },
    bar: 'bg-error',
    dot: 'bg-error',
  },
  critical: {
    label: 'Critical',
    badge: { color: 'danger', variant: 'solid' },
    bar: 'bg-error',
    dot: 'bg-error ring-2 ring-error/25',
  },
};

export const BREAKDOWN_ROWS = [
  { key: 'sensitivity', label: 'Data sensitivity',    max: 30 },
  { key: 'exposure',    label: 'Exposure',            max: 30 },
  { key: 'gaps',        label: 'Control gaps',        max: 40 },
  { key: 'mitigation',  label: 'Mitigation credit',   max: 5  },
] as const;

export const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 } as const;

export const getRiskLevelConfig = (level: string | null | undefined): RiskLevelConfig => {
  if (!level) return NOT_ASSESSED;
  return RISK_LEVEL_STYLES[level as RiskLevel] ?? { ...NOT_ASSESSED, label: level };
};

export const getRiskLevelRank = (level: string | null | undefined): number =>
  level ? RISK_LEVEL_ORDER.indexOf(level as RiskLevel) : -1;