import type { CSSProperties } from 'react'

import Badge from '@/components/ui/Badge';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'; // adjust path
import { formatDate } from '@/utils/date';
import { getActivityEvent } from '../activityEvent';
import type { ActivityLog } from '@/lib/supabase/activityLog';

const COLUMNS: DataTableColumn<ActivityLog>[] = [
  {
    key: 'target',
    header: 'Target', // was "Project"; now covers PIA projects and users
    className: 'font-medium text-text-primary',
    sortValue: (event) => event.targetLabel,
    cell: (event) => event.targetLabel,
  },
  {
    key: 'activity',
    header: 'Activity',
    sortValue: (event) => event.description,
    cell: (event) => event.description,
  },
  {
    key: 'type',
    header: 'Type',
    sortValue: (event) => getActivityEvent(event.type).label,
    cell: (event) => {
      const { label, color, icon: Icon } = getActivityEvent(event.type);
      return <Badge color={color} size="md" leftIcon={<Icon />}>{label}</Badge>;
    },
  },
  {
    key: 'actor',
    header: 'User',
    sortValue: (event) => event.actorName,
    cell: (event) => event.actorName,
  },
  {
    key: 'date',
    header: 'Date',
    sortValue: (event) => event.createdAt,
    cell: (event) => formatDate(event.createdAt),
  },
];

const STAGGER_MS = 40;
const MAX_STAGGERED = 8;

export const ActivityLogTable = ({ items }: { items: ActivityLog[] }) => (
  <DataTable
    columns={COLUMNS}
    data={items}
    defaultSort={{ key: 'date', direction: 'desc' }}
    getRowKey={(event) => event.id}
    getRowProps={(_, index) => ({
      className: 'enter-row-fade',
      style: { '--enter-delay': `${Math.min(index, MAX_STAGGERED) * STAGGER_MS}ms` } as CSSProperties,
    })}
    emptyMessage="No recent activity matches your filters."
    itemLabel="activities"
  />
);