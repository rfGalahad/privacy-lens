import type { CSSProperties } from 'react';
import { Eye, FilePenLine, UserPlus } from 'lucide-react';

import { 
  Badge, 
  DataTable,
  IconButton 
} from '@/components/ui';
import type { DataTableColumn } from '@/components/ui/DataTable';
import type { PIAListRow } from '@/lib/supabase/pia';
import { formatDate } from '@/utils/date';
import { useMemo } from 'react';
import { useRolePath } from '@/features/auth/hooks/useRolePath';

import { RiskSummary } from './RiskSummary';
import { getPIAStatus } from '../../constants/piaStatus';
import { useAuth } from '@/features/auth';
import type { UserRole } from '@/features/auth/roles';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

type PIAListTableProps = {
  items: PIAListRow[];
  onAssign?: (pia: PIAListRow) => void;
  isPending?: boolean;
  isError?: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyMessage?: string;
};

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const ASSIGNABLE = ['pending_review', 'in_review'];

const buildColumns = (
  detailTo: (id: string) => string,
  role: UserRole| null | undefined,
  onAssign?: (pia: PIAListRow) => void
): DataTableColumn<PIAListRow>[] => [
  {
    key: 'project',
    header: 'Project',
    className: 'font-medium text-text-primary',
    sortValue: (pia) => pia.projectName,
    cell: (pia) => pia.projectName,
  },
  {
    key: 'department',
    header: 'Department',
    sortValue: (pia) => pia.department,
    cell: (pia) => pia.department,
  },
  {
    key: 'status',
    header: 'Status',
    sortValue: (pia) => getPIAStatus(pia.status).label,
    cell: (pia) => {
      const { label, color, icon: Icon } = getPIAStatus(pia.status);
      return (
        <Badge color={color} size="md" leftIcon={<Icon />}>
          {label}
        </Badge>
      );
    },
  },
  {
    key: 'risk',
    header: 'Risk',
    cell: (pia) => <RiskSummary pia={pia} layout="inline" />,
  },
  ...(onAssign
    ? [{
        key: 'reviewer',
        header: 'Reviewer',
        sortValue: (pia: PIAListRow) => pia.reviewer ?? '',
        cell: (pia: PIAListRow) => pia.reviewer ?? 'Unassigned',
      }]
    : []),
  {
    key: 'updated',
    header: 'Updated',
    sortValue: (pia) => pia.updatedAt,
    cell: (pia) => formatDate(pia.updatedAt),
  },
  {
    key: 'actions',
    header: '',
    className: 'text-right',
    cell: (pia) => {
      const isDraft = role === 'analyst' && pia.status === 'draft';
      return (
        <div className="flex items-center justify-end gap-1">
          {onAssign && ASSIGNABLE.includes(pia.status) && (
            <IconButton
              size="sm"
              icon={UserPlus}
              label={pia.reviewer ? 'Reassign reviewer' : 'Assign reviewer'}
              onClick={() => onAssign(pia)}
            />
          )}
          <IconButton
            size="sm"
            icon={isDraft ? FilePenLine : Eye}
            label={isDraft ? 'Continue draft' : 'Review'}
            to={detailTo(pia.id)}
          />
        </div>
      );
    },
  },
];

const STAGGER_MS = 40;
const MAX_STAGGERED = 8;

const detailPath = (role: string | null | undefined, id: string) =>
  role === 'analyst' ? `pias/${id}` : `pia/${id}`;

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const PIAListTable = ({
  items,
  onAssign,
  isPending,
  isError,
  error,
  onRetry,
  emptyMessage = 'No PIAs found.',
}: PIAListTableProps) => {

  const rolePath = useRolePath();
  const { user } = useAuth();
  const role = user?.activeRole;

  const columns = useMemo(
    () => buildColumns((id) => rolePath(detailPath(role, id)), role, onAssign),
    [rolePath, role, onAssign]
  );


  return (
    <DataTable
      columns={columns}
      data={items}
      defaultSort={{ key: 'updated', direction: 'desc' }}
      getRowKey={(pia) => pia.id}
      getRowProps={(_, index) => ({
        className: 'enter-row-fade',
        style: { '--enter-delay': `${Math.min(index, MAX_STAGGERED) * STAGGER_MS}ms` } as CSSProperties,
      })}
      emptyMessage={emptyMessage}
      itemLabel="PIA Projects"
      isPending={isPending}
      isError={isError}
      error={error}
      onRetry={onRetry}
    />
  );
};