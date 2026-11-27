import type { RiskLevel, SubmittedPIA } from '@/lib/supabase/pia';
import { RISK_LEVEL_ORDER } from '../automatedPIA/constants/riskLevel';

const DAY_MS = 86_400_000;
export const SLA_DAYS = 3;

export const daysBetween = (fromIso: string, to = Date.now()) =>
  Math.floor((to - new Date(fromIso).getTime()) / DAY_MS);

const rank = (level: RiskLevel) => RISK_LEVEL_ORDER.indexOf(level);
const higherLevel = (a: RiskLevel, b: RiskLevel) => (rank(a) >= rank(b) ? a : b);

const isOpen = (s: SubmittedPIA) => s.status !== 'review_completed';

export const queueLevel = (s: SubmittedPIA) =>
  s.finalLevel ?? higherLevel(s.computedLevel, s.aiLevel);

export const getOpenQueue = (items: SubmittedPIA[]) =>
  items.filter(isOpen).sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));

export const isOverdue = (s: SubmittedPIA) => isOpen(s) && daysBetween(s.submittedAt) > SLA_DAYS;

export const getQueueStats = (items: SubmittedPIA[]) => {
  const completed = items.filter(
    (s): s is SubmittedPIA & { completedAt: string } =>
      s.status === 'review_completed' && s.completedAt !== null,
  );
  const turnaroundDays = completed.map(
    (s) => (new Date(s.completedAt).getTime() - new Date(s.submittedAt).getTime()) / DAY_MS,
  );

  return {
    pending: items.filter((s) => s.status === 'pending_review').length,
    inReview: items.filter((s) => s.status === 'in_review').length,
    overdue: items.filter(isOverdue).length,
    completedThisWeek: completed.filter((s) => daysBetween(s.completedAt) <= 7).length,
    avgTurnaroundDays: turnaroundDays.length
      ? turnaroundDays.reduce((sum, d) => sum + d, 0) / turnaroundDays.length
      : null,
  };
};

export const getOpenRiskCounts = (items: SubmittedPIA[]): Record<RiskLevel, number> => {
  const counts: Record<RiskLevel, number> = { low: 0, medium: 0, high: 0, critical: 0 };
  for (const s of getOpenQueue(items)) counts[queueLevel(s)] += 1;
  return counts;
};

export const getWorkload = (items: SubmittedPIA[]) => {
  const byReviewer = new Map<string, { inReview: number; completed30d: number }>();
  for (const s of items) {
    if (!s.reviewer) continue;
    const entry = byReviewer.get(s.reviewer) ?? { inReview: 0, completed30d: 0 };
    if (s.status === 'in_review') entry.inReview += 1;
    if (s.status === 'review_completed' && s.completedAt && daysBetween(s.completedAt) <= 30) {
      entry.completed30d += 1;
    }
    byReviewer.set(s.reviewer, entry);
  }
  return [...byReviewer.entries()].map(([name, counts]) => ({ name, ...counts }));
};

/** How often AI and the rules-based score agree, and how often reviewers change the AI's level. */
export const getAgreement = (items: SubmittedPIA[]) => {
  const reviewed = items.filter((s) => s.finalLevel !== null);
  return {
    analyzed: items.length,
    aiMatchesComputed: items.filter((s) => s.aiLevel === s.computedLevel).length,
    aiHigher: items.filter((s) => rank(s.aiLevel) > rank(s.computedLevel)).length,
    reviewed: reviewed.length,
    finalChangedFromAi: reviewed.filter((s) => s.finalLevel !== s.aiLevel).length,
  };
};