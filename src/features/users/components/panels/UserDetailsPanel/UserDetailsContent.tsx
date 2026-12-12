import { useState, type ReactNode } from 'react';
import {
  Calendar,
  CalendarPlus,
  Check,
  Copy,
  CreditCard,
  Fingerprint,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { formatDate } from '@/utils/date';
import type { UserRow } from '@/lib/supabase/users';
import { PlanBadge, RoleBadges } from '../../UserBadges';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

interface UserDetailsContentProps {
  user: UserRow;
}

//-----------------------------------------------------------
// SUB-COMPONENTS
//-----------------------------------------------------------

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-2">
    <h3 className="px-1 font-body text-xs font-semibold uppercase tracking-wider text-text-muted">
      {title}
    </h3>
    <dl className="divide-y divide-border overflow-hidden rounded-md border border-border bg-surface">
      {children}
    </dl>
  </section>
);

const DetailRow = ({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: LucideIcon;
  children: ReactNode;
}) => (
  <div className="flex items-start gap-3 px-4 py-3">
    <Icon size={16} strokeWidth={1.9} className="mt-0.5 shrink-0 text-text-muted" />
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <dt className="text-xs text-text-secondary">{label}</dt>
      <dd className="min-w-0 wrap-break-word text-sm font-medium text-text-primary">
        {children}
      </dd>
    </div>
  </div>
);

const Empty = () => <span className="font-normal text-text-muted">Not set</span>;

const CopyableId = ({ value }: { value: string }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable, ignore */
    }
  };

  return (
    <div className="flex items-center gap-2">
      <code className="min-w-0 flex-1 truncate rounded-sm bg-surface-2 px-2 py-1 font-mono text-xs text-text-secondary">
        {value}
      </code>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Copied' : 'Copy user ID'}
        className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-text-muted transition hover:bg-surface-2 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
      >
        {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
      </button>
    </div>
  );
};

//-----------------------------------------------------------
// CONTENT
//-----------------------------------------------------------

export const UserDetailsContent = ({ user }: UserDetailsContentProps) => (
  <div className="flex flex-col gap-6">
    <Section title="Access">
      <DetailRow label="Roles" icon={ShieldCheck}>
        <RoleBadges roles={user.roles} />
      </DetailRow>
      <DetailRow label="Plan" icon={CreditCard}>
        <PlanBadge plan={user.plan} />
      </DetailRow>
    </Section>

    <Section title="Timeline">
      <DetailRow label="Subscribed" icon={Calendar}>
        {user.subscribedAt ? formatDate(user.subscribedAt) : <Empty />}
      </DetailRow>
      <DetailRow label="Added" icon={CalendarPlus}>
        {formatDate(user.createdAt)}
      </DetailRow>
    </Section>

    <Section title="Identifier">
      <DetailRow label="User ID" icon={Fingerprint}>
        <CopyableId value={String(user.userId)} />
      </DetailRow>
    </Section>
  </div>
);

export default UserDetailsContent;