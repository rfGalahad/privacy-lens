import type { LucideIcon } from 'lucide-react';
import { Ban, Circle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { BadgeColor } from '@/components/ui/Badge';
import type { SubscriptionStatus } from '@/lib/supabase/subscriptions';

export interface SubscriptionStatusConfig {
  label: string;
  color: BadgeColor;
  icon: LucideIcon;
  /** Lead-in shown before expiresAt, e.g. "Renews on". Null = don't show the date. */
  dateLabel: string | null;
  /** Shown when there is no date to display. */
  note: string | null;
}

const FALLBACK_STATUS: SubscriptionStatusConfig = {
  label: 'Unknown',
  color: 'neutral',
  icon: Circle,
  dateLabel: null,
  note: null,
};

export const SUBSCRIPTION_STATUS_STYLES: Record<SubscriptionStatus, SubscriptionStatusConfig> = {
  active:    { label: 'Active',    color: 'success', icon: CheckCircle2, dateLabel: 'Renews on',      note: 'No expiry date.' },
  pending:   { label: 'Pending',   color: 'info',    icon: Clock,        dateLabel: null,             note: 'This subscription has not started yet.' },
  cancelled: { label: 'Cancelled', color: 'warning', icon: Ban,          dateLabel: 'Access ends on', note: null },
  expired:   { label: 'Expired',   color: 'danger',  icon: XCircle,      dateLabel: 'Expired on',     note: null },
};

export const getSubscriptionStatus = (
  status: string | null | undefined,
): SubscriptionStatusConfig => {
  if (!status) return FALLBACK_STATUS;
  return (
    SUBSCRIPTION_STATUS_STYLES[status as SubscriptionStatus] ?? { ...FALLBACK_STATUS, label: status }
  );
};