import type { LucideIcon } from 'lucide-react';
import { Microscope, ClipboardCheck, Circle } from 'lucide-react';
import type { BadgeColor } from '@/components/ui/Badge';
import type { PrivacyLensRole } from '@/lib/supabase/users';

export interface RoleBadgeConfig {
  label: string;
  color: BadgeColor;
  icon: LucideIcon;
}

const FALLBACK_ROLE: RoleBadgeConfig = {
  label: 'Unknown',
  color: 'neutral',
  icon: Circle,
};

export const ROLE_STYLES: Record<PrivacyLensRole, RoleBadgeConfig> = {
  analyst:  { label: 'Analyst',  color: 'info',    icon: Microscope     },
  reviewer: { label: 'Reviewer', color: 'warning', icon: ClipboardCheck },
};

export const ROLE_ORDER: PrivacyLensRole[] = ['analyst', 'reviewer'];

export const ROLE_OPTIONS = ROLE_ORDER.map((value) => ({
  value,
  label: ROLE_STYLES[value].label,
}));

export const getRole = (role: string | null | undefined): RoleBadgeConfig => {
  if (!role) return FALLBACK_ROLE;
  return ROLE_STYLES[role as PrivacyLensRole] ?? { ...FALLBACK_ROLE, label: role };
};