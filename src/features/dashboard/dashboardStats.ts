import type { PIAListRow, RiskLevel } from '@/lib/supabase/pia';
import { RISK_LEVEL_ORDER } from '../automatedPIA/constants/riskLevel';
import { daysSince } from '@/utils/date';

//-----------------------------------------------------------
// TYPES 
//-----------------------------------------------------------

export type ProjectItemKind = 'high_risk' | 'draft' | 'slow_review' | 'in_review' | 'other';

export interface ProjectItem {
  pia: PIAListRow;
  kind: ProjectItemKind;
  needsAttention: boolean;
  message?: string;
}

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

export const REVIEW_SLA_DAYS = 3;

const PRIORITY: Record<ProjectItemKind, number> = {
  high_risk: 0,
  slow_review: 1,
  draft: 2,
  in_review: 3,
  other: 4,
};

//-----------------------------------------------------------
// HELPERS 
//-----------------------------------------------------------

/** Final level once reviewed, otherwise the higher of the computed and AI levels. */
export const effectiveLevel = (pia: PIAListRow): RiskLevel | null => {
  if (pia.finalLevel) return pia.finalLevel;
  if (!pia.computedLevel || !pia.aiLevel) return null;
  return RISK_LEVEL_ORDER.indexOf(pia.computedLevel) >= RISK_LEVEL_ORDER.indexOf(pia.aiLevel)
    ? pia.computedLevel
    : pia.aiLevel;
};

export const getStatusCounts = (items: PIAListRow[]) => ({
  total: items.length,
  draft: items.filter((p) => p.status === 'draft').length,
  waiting: items.filter((p) => p.status === 'pending_review').length,
  completed: items.filter((p) => p.status === 'review_completed').length,
});

export const getRiskCounts = (items: PIAListRow[]): Record<RiskLevel, number> => {
  const counts: Record<RiskLevel, number> = { low: 0, medium: 0, high: 0, critical: 0 };
  for (const pia of items) {
    const level = effectiveLevel(pia);
    if (level) counts[level] += 1;
  }
  return counts;
};

const toProjectItem = (pia: PIAListRow): ProjectItem => {
  if (pia.status === 'review_completed' && (pia.finalLevel === 'high' || pia.finalLevel === 'critical')) {
    return {
      pia,
      kind: 'high_risk',
      needsAttention: true,
      message: `Final risk is ${pia.finalLevel}. Review the recommendations and plan your actions.`,
    };
  }

  if (pia.status === 'pending_review') {
    const days = daysSince(pia.updatedAt);
    if (days > REVIEW_SLA_DAYS) {
      return {
        pia,
        kind: 'slow_review',
        needsAttention: true,
        message: `Waiting ${days} days, longer than the usual 1 to ${REVIEW_SLA_DAYS}.`,
      };
    }
    return { pia, kind: 'in_review', needsAttention: false, message: 'Waiting for reviewer.' };
  }

  if (pia.status === 'draft') {
    return {
      pia,
      kind: 'draft',
      needsAttention: true,
      message: 'Draft not submitted. Finish the form to get your assessment.',
    };
  }

  return { pia, kind: 'other', needsAttention: false };
};

export const getProjectItems = (items: PIAListRow[]): ProjectItem[] =>
  items
    .map(toProjectItem)
    .sort((a, b) => PRIORITY[a.kind] - PRIORITY[b.kind]);