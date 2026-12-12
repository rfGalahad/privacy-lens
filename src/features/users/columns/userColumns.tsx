import { Eye, Trash2 } from 'lucide-react';
import { IconButton } from '@/components/ui';
import type { DataTableColumn } from '@/components/ui/DataTable';
import type { UserRow } from '@/lib/supabase/users';
import { formatDate } from '@/utils/date';
import { PlanBadge, RoleBadges } from '../components/UserBadges';
import { getRole } from '../constants/roles';
import { getPlanRank } from '../../subscription/constants/plans';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

interface ColumnHandlers {
  onView: (user: UserRow) => void;
  onDelete: (user: UserRow) => void;
}

//-----------------------------------------------------------
// COLUMNS
//-----------------------------------------------------------

export const getUserColumns = ({ 
  onView, 
  onDelete 
}: ColumnHandlers): DataTableColumn<UserRow>[] => [
  {
    key: 'name',
    header: 'Name',
    sortValue: (u) => u.fullName,
    cell: (u) => (
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface-3 text-xs font-semibold text-text-secondary"
        >
          {u.initials}
        </span>
        <div className="min-w-0">
          <div className="truncate font-medium text-text-primary">{u.fullName}</div>
          <div className="truncate text-sm text-text-secondary">{u.email}</div>
        </div>
      </div>
    ),
  },
  {
    key: 'roles',
    header: 'Roles',
    sortValue: (u) => u.roles.map((r) => getRole(r).label).join(', '),
    cell: (u) => <RoleBadges roles={u.roles} />,
  },
  {
    key: 'plan',
    header: 'Plan',
    sortValue: (u) => getPlanRank(u.plan),
    cell: (u) => <PlanBadge plan={u.plan} />,
  },
  {
    key: 'subscribedAt',
    header: 'Subscribed',
    sortValue: (u) => u.subscribedAt ?? '',
    cell: (u) => (u.subscribedAt ? formatDate(u.subscribedAt) : '—'),
  },
  {
    key: 'createdAt',
    header: 'Added',
    sortValue: (u) => u.createdAt,
    cell: (u) => formatDate(u.createdAt),
  },
  {
    key: 'actions',
    header: '',
    className: 'text-right',
    cell: (user) => (
      <div className="flex items-center justify-end gap-1">
        <IconButton
          size="sm"
          icon={Eye}
          variant="ghost"
          label={`View ${user.fullName}`}
          onClick={() => onView(user)}
        />
        <IconButton
          size="sm"
          icon={Trash2}
          variant="danger"
          label={`Delete ${user.fullName}`}
          onClick={() => onDelete(user)}
        />
      </div>
    ),
  },
];
