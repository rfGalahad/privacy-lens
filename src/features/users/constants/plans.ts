import type { LucideIcon } from 'lucide-react';
import { Package, Crown, Circle } from 'lucide-react';
import type { BadgeColor } from '@/components/ui/Badge';
import type { PlanName } from '@/lib/supabase/users';

export interface PlanBadgeConfig {
  label: string;
  color: BadgeColor;
  icon: LucideIcon;
}

const FALLBACK_PLAN: PlanBadgeConfig = {
  label: 'Unknown',
  color: 'neutral',
  icon: Circle,
};

export const PLAN_STYLES: Record<PlanName, PlanBadgeConfig> = {
  basic:        { label: 'Basic',        color: 'neutral', icon: Package },
  professional: { label: 'Professional', color: 'info',    icon: Crown   },
};

// Display order, lowest to highest tier.
export const PLAN_ORDER: PlanName[] = ['basic', 'professional'];

export const PLAN_OPTIONS = PLAN_ORDER.map((value) => ({
  value,
  label: PLAN_STYLES[value].label,
}));

export const getPlanRank = (plan: string | null | undefined): number => {
  const index = PLAN_ORDER.indexOf(plan as PlanName);
  return index === -1 ? -1 : index;
};

export const getPlan = (plan: string | null | undefined): PlanBadgeConfig => {
  if (!plan) return FALLBACK_PLAN;
  return PLAN_STYLES[plan as PlanName] ?? { ...FALLBACK_PLAN, label: plan };
};