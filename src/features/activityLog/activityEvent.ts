import {
  Circle,
  CheckCircle2,
  Clock,
  FileEdit,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UserMinus,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import type { BadgeColor } from '@/components/ui';
import type {
  ActivityType,
  PiaActivityType,
  UserActivityType,
} from '@/lib/supabase/activityLog';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export interface ActivityEventConfig {
  label: string;
  color: BadgeColor;
  icon: LucideIcon;
}

//-----------------------------------------------------------
// FALLBACK
//-----------------------------------------------------------

const FALLBACK_EVENT: ActivityEventConfig = {
  label: 'Unknown',
  color: 'neutral',
  icon: Circle,
};

//-----------------------------------------------------------
// PIA EVENTS (analyst + admin)
//-----------------------------------------------------------

const PIA_EVENT_STYLE: Record<PiaActivityType, ActivityEventConfig> = {
  draft:            { label: 'Draft',          color: 'neutral', icon: FileEdit     },
  submitted:        { label: 'Submitted',      color: 'info',    icon: Send         },
  in_review:        { label: 'In review',      color: 'info',    icon: Search       },
  pending_review:   { label: 'Pending review', color: 'warning', icon: Clock        },
  review_completed: { label: 'Completed',      color: 'success', icon: CheckCircle2 },
  deleted:          { label: 'Deleted',        color: 'danger',  icon: Trash2       },
};

//-----------------------------------------------------------
// USER MANAGEMENT EVENTS (admin only)
//-----------------------------------------------------------

const USER_EVENT_STYLE: Record<UserActivityType, ActivityEventConfig> = {
  user_added:        { label: 'User added',   color: 'success', icon: UserPlus    },
  user_removed:      { label: 'User removed', color: 'danger',  icon: UserMinus   },
  user_role_changed: { label: 'Role changed', color: 'warning', icon: ShieldCheck },
};

//-----------------------------------------------------------
// COMBINED
//-----------------------------------------------------------

export const ACTIVITY_EVENT_STYLE: Record<ActivityType, ActivityEventConfig> = {
  ...PIA_EVENT_STYLE,
  ...USER_EVENT_STYLE,
};

export const getActivityEvent = (type: string): ActivityEventConfig =>
  ACTIVITY_EVENT_STYLE[type as ActivityType] ?? { ...FALLBACK_EVENT, label: type };