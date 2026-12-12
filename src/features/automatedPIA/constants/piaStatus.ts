import type { LucideIcon } from 'lucide-react';
import {
  FileEdit,
  Send,
  Clock,
  CheckCircle2,
  Trash2,
  Search,
  Circle
} from 'lucide-react';
import type { BadgeColor } from '@/components/ui/Badge';
import type { PIAStatus } from '@/lib/supabase/pia';


export interface StatusBadgeConfig {
  label: string;
  color: BadgeColor;
  icon: LucideIcon;
}

const FALLBACK_PIA_STATUS: StatusBadgeConfig = {
  label: 'Unknown',
  color: 'neutral',
  icon: Circle,
};

export const PIA_STATUS_STYLES: Record<PIAStatus, StatusBadgeConfig> = {
  draft:            { label: 'Draft',          color: 'neutral', icon: FileEdit     },
  submitted:        { label: 'Submitted',      color: 'info',    icon: Send         },
  in_review:        { label: 'In review',      color: 'info',    icon: Search       },
  pending_review:   { label: 'Pending Review', color: 'warning', icon: Clock        },
  review_completed: { label: 'Completed',      color: 'success', icon: CheckCircle2 },
  deleted:          { label: 'Deleted',        color: 'danger',  icon: Trash2       },
};

export const PIA_STATUS_OPTIONS = (['pending_review', 'in_review'] as const).map((value) => ({
  value,
  label: PIA_STATUS_STYLES[value].label,
}));

export const getPIAStatus = (status: string | null | undefined): StatusBadgeConfig => {
  if (!status) return FALLBACK_PIA_STATUS;
  return PIA_STATUS_STYLES[status as PIAStatus] ?? { ...FALLBACK_PIA_STATUS, label: status };
};