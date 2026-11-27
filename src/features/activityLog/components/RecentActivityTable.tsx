import { useMemo, type CSSProperties } from 'react'
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

import Badge from '@/components/ui/Badge';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'; // adjust path
import { formatDate } from '@/utils/date';
import { getActivityEvent } from '../activityEvent';
import type { ActivityLog } from '@/lib/supabase/activityLog';

const COLUMNS: DataTableColumn<ActivityLog>[] = [
  {
    key: 'project',
    header: 'Project',
    className: 'font-medium text-text-primary',
    sortValue: (event) => event.targetLabel,
    cell: (event) => {
      const to = event.type === 'draft' ? '/users/pias/new' : `/users/pias/${event.targetId}`;
      return (
        <Link
          to={to}
          className="inline-flex items-center gap-1 transition-colors after:absolute after:inset-0 after:rounded-md focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-focus-ring group-hover:text-accent motion-reduce:transition-none"
        >
          {event.targetLabel}
          <ArrowUpRight
            aria-hidden
            className="h-4 w-4 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100 motion-reduce:transition-none [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100"
          />
        </Link>
      );
    },
  },
  {
    key: 'activity',
    header: 'Activity',
    sortValue: (event) => event.description,
    cell: (event) => event.description,
  },
  {
    key: 'status',
    header: 'Status',
    sortValue: (event) => getActivityEvent(event.type).label,
    cell: (event) => {
      const { label, color, icon: Icon } = getActivityEvent(event.type);
      return <Badge color={color} size="md" leftIcon={<Icon />}>{label}</Badge>;
    },
  },
  // "User" column removed: every row now belongs to the same user.
  {
    key: 'date',
    header: 'Date',
    sortValue: (event) => event.createdAt,
    cell: (event) => formatDate(event.createdAt),
  },
];

const STAGGER_MS = 40;
const MAX_STAGGERED = 8;

interface RecentActivityTableProps {
  items: ActivityLog[];
  userId: string; // actorId of the user whose PIA activity to show
}

export const RecentActivityTable = ({ items, userId }: RecentActivityTableProps) => {
  const userPiaActivity = useMemo(
    () => items.filter((e) => e.actorId === userId || e.subjectUserId === userId,),
    [items, userId],
  );

  return (
    <DataTable
      columns={COLUMNS}
      data={userPiaActivity}
      defaultSort={{ key: 'date', direction: 'desc' }}
      getRowKey={(event) => event.id}
      getRowProps={(_, index) => ({
        className: 'enter-row-fade',
        style: { '--enter-delay': `${Math.min(index, MAX_STAGGERED) * STAGGER_MS}ms` } as CSSProperties,
      })}
      emptyMessage="No recent activity yet."
      itemLabel="activities"
    />
  );
};