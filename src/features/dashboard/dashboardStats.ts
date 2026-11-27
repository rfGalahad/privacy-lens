import type { RiskLevel } from '@/lib/supabase/pia';
import type { PIAListItem } from '../automatedPIA/components/list/mockPias';
import { RISK_LEVEL_ORDER } from '../automatedPIA/constants/riskLevel';



const DAY_MS = 86_400_000;
export const REVIEW_SLA_DAYS = 3;

/** Final level once reviewed, otherwise the higher of the computed and AI levels. */
export const effectiveLevel = (pia: PIAListItem): RiskLevel | null => {
  if (pia.finalLevel) return pia.finalLevel;
  if (!pia.computedLevel || !pia.aiLevel) return null;
  return RISK_LEVEL_ORDER.indexOf(pia.computedLevel) >= RISK_LEVEL_ORDER.indexOf(pia.aiLevel)
    ? pia.computedLevel
    : pia.aiLevel;
};

export const daysSince = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / DAY_MS);

export const getStatusCounts = (items: PIAListItem[]) => ({
  total: items.length,
  draft: items.filter((p) => p.status === 'draft').length,
  waiting: items.filter((p) => p.status === 'pending_review').length,
  completed: items.filter((p) => p.status === 'review_completed').length,
});

export const getRiskCounts = (items: PIAListItem[]): Record<RiskLevel, number> => {
  const counts: Record<RiskLevel, number> = { low: 0, medium: 0, high: 0, critical: 0 };
  for (const pia of items) {
    const level = effectiveLevel(pia);
    if (level) counts[level] += 1;
  }
  return counts;
};

export type ProjectKind = 'draft' | 'high_risk' | 'slow_review';

export interface ProjectItem {
  pia: PIAListItem;
  kind: ProjectKind;
  message: string;
}

export const getProjectItems = (items: PIAListItem[]): ProjectItem[] => {
  const result: ProjectItem[] = [];

  for (const pia of items) {
    if (pia.status === 'draft') {
      result.push({ pia, kind: 'draft', message: 'Draft not submitted. Finish the form to get your assessment.' });
    } else if (pia.status === 'review_completed' && (pia.finalLevel === 'high' || pia.finalLevel === 'critical')) {
      result.push({ pia, kind: 'high_risk', message: `Final risk is ${pia.finalLevel}. Review the recommendations and plan your actions.` });
    } else if (pia.status === 'pending_review' && daysSince(pia.updatedAt) > REVIEW_SLA_DAYS) {
      result.push({ pia, kind: 'slow_review', message: `Waiting ${daysSince(pia.updatedAt)} days, longer than the usual 1 to ${REVIEW_SLA_DAYS}.` });
    }
  }

  return result;
};