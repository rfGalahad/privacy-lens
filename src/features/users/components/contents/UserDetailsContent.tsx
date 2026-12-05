import type { ReactNode } from 'react';
import { formatDate } from '@/utils/date';
import type { PrivacyLensUserRow } from '@/lib/supabase/users';
import { PlanBadge, RoleBadges } from '../UserBadges';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

interface UserDetailsContentProps {
  user: PrivacyLensUserRow;
}

//-----------------------------------------------------------
// SUB-COMPONENTS
//-----------------------------------------------------------

const DetailRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="grid grid-cols-[7rem_1fr] items-start gap-4 py-3 text-sm">
    <dt className="text-text-secondary">{label}</dt>
    <dd className="min-w-0 wrap-break-word text-text-primary">{children}</dd>
  </div>
);

//-----------------------------------------------------------
// CONTENT
//-----------------------------------------------------------

export const UserDetailsContent = ({ user }: UserDetailsContentProps) => (
  <dl className="divide-y divide-border border-y border-border">
    <DetailRow label="Roles">
      <RoleBadges roles={user.roles} />
    </DetailRow>
    <DetailRow label="Plan">
      <PlanBadge plan={user.plan} />
    </DetailRow>
    <DetailRow label="Subscribed">
      {user.subscribedAt ? formatDate(user.subscribedAt) : '—'}
    </DetailRow>
    <DetailRow label="Added">{formatDate(user.createdAt)}</DetailRow>
    <DetailRow label="User ID">
      <span className="font-mono text-xs">{String(user.userId)}</span>
    </DetailRow>
  </dl>
);

export default UserDetailsContent;