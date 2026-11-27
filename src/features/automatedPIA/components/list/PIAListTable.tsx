import type { CSSProperties } from 'react';
import { Eye, FilePenLine } from 'lucide-react';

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


type RolePath = (path: string) => string;

const buildColumns = (rolePath: RolePath): DataTableColumn<PIAListRow>[] => [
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
    cell: (pia) => (
      <IconButton
        size="sm"
        icon={pia.status === 'draft' ? FilePenLine : Eye}
        label={pia.status === 'draft' ? 'Continue draft' : 'View'}
        to={rolePath(`pias/${pia.id}`)}
      />
    ),
  },
];

const STAGGER_MS = 40;
const MAX_STAGGERED = 8;

export const PIAListTable = ({ items }: { items: PIAListRow[] }) => {

  const rolePath = useRolePath();
  const columns = useMemo(() => buildColumns(rolePath), [rolePath]);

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
      emptyMessage="No PIAs match your filters."
      itemLabel="PIA Projects"
    />
  );
};