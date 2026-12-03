import type { SubmittedPIA } from '@/lib/supabase/pia';
import { DAY_MS, daysBetween } from '@/utils/date';
import { getRiskLevelRank } from '../automatedPIA/constants/riskLevel';

//-----------------------------------------------------------
// CONSTANTS 
//-----------------------------------------------------------

export const SLA_DAYS = 3;

//-----------------------------------------------------------
// HELPERS 
//-----------------------------------------------------------

const isOpen = (s: SubmittedPIA) => s.status !== 'review_completed';

export const isOverdue = (s: SubmittedPIA, now = Date.now()) =>
  isOpen(s) && daysBetween(s.submittedAt, now) > SLA_DAYS;

export const getOpenQueue = (items: SubmittedPIA[]) =>
  items.filter(isOpen).sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));

export const getQueueStats = (items: SubmittedPIA[], now = Date.now()) => {
  let pending = 0, inReview = 0, overdue = 0;
  let completedThisWeek = 0, completedCount = 0, turnaroundSum = 0;

  for (const s of items) {
    if (s.status === 'review_completed') {
      if (!s.completedAt) continue;
      completedCount += 1;
      turnaroundSum += (Date.parse(s.completedAt) - Date.parse(s.submittedAt)) / DAY_MS;
      if (daysBetween(s.completedAt, now) <= 7) completedThisWeek += 1;
      continue;
    }
    if (s.status === 'pending_review') pending += 1;
    else if (s.status === 'in_review') inReview += 1;
    if (isOverdue(s, now)) overdue += 1;
  }

  return {
    pending,
    inReview,
    overdue,
    completedThisWeek,
    avgTurnaroundDays: completedCount ? turnaroundSum / completedCount : null,
  };
};

export const getWorkload = (items: SubmittedPIA[], now = Date.now()) => {
  const byReviewer = new Map<string, { name: string; inReview: number; completed30d: number }>();
  for (const s of items) {
    if (!s.reviewer) continue;
    const row = byReviewer.get(s.reviewer) ?? { name: s.reviewer, inReview: 0, completed30d: 0 };
    if (s.status === 'in_review') row.inReview += 1;
    else if (s.status === 'review_completed' && s.completedAt && daysBetween(s.completedAt, now) <= 30) {
      row.completed30d += 1;
    }
    byReviewer.set(s.reviewer, row);
  }
  return [...byReviewer.values()];
};

/** How often AI and the rules-based score agree, and how often reviewers change the AI's level. */
export const getAgreement = (items: SubmittedPIA[]) => {
  let aiMatchesComputed = 0, aiHigher = 0, reviewed = 0, finalChangedFromAi = 0;
  for (const s of items) {
    if (s.aiLevel === s.computedLevel) aiMatchesComputed += 1;
    else if (getRiskLevelRank(s.aiLevel) > getRiskLevelRank(s.computedLevel)) aiHigher += 1;
    if (s.finalLevel !== null) {
      reviewed += 1;
      if (s.finalLevel !== s.aiLevel) finalChangedFromAi += 1;
    }
  }
  return { analyzed: items.length, aiMatchesComputed, aiHigher, reviewed, finalChangedFromAi };
};

export const getAdminDashboard = (items: SubmittedPIA[], now = Date.now()) => ({
  stats: getQueueStats(items, now),
  queue: getOpenQueue(items),
  workload: getWorkload(items, now),
  agreement: getAgreement(items),
});