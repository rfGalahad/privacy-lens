import { useMemo, type CSSProperties } from 'react';
import { ClipboardCheck, Eye, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

import { useListFilters } from '@/hooks/useListFilters';
import { formatDate } from '@/utils/date';
import { Badge, Button, DataTable, IconButton } from '@/components/ui';
import type { DataTableColumn } from '@/components/ui/DataTable';
import { isSubmitted, listPIAs, type SubmittedPIA } from '@/lib/supabase/pia';

import { getRiskLevelConfig, getRiskLevelRank, RISK_LEVEL_ORDER, RISK_LEVEL_STYLES } from '../constants/riskLevel';
import { REVIEW_STATUS_OPTIONS } from '../constants/reviewFilter';
import { getPIAStatus } from '../constants/piaStatus';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

// Submitted + analyzed: guarantees submittedAt, computedLevel and aiLevel are non-null
type Submission = SubmittedPIA;

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const NO_ITEMS: Submission[] = [];

const RISK_OPTIONS = RISK_LEVEL_ORDER.map((value) => ({
  value,
  label: RISK_LEVEL_STYLES[value].label,
}));

const DEFAULTS = {
  search: '',
  status: '',
  aiRisk: '',
  computedRisk: '',
};

const STAGGER_MS = 40;
const MAX_STAGGERED = 8;

const searchBy = (s: Submission) =>
  `${s.projectName} ${s.department} ${s.submittedBy}`;

// Filters read the same fields the columns display.
const match = {
  status: (s: Submission, v: string) => s.status === v,
  aiRisk: (s: Submission, v: string) => s.aiLevel === v,
  computedRisk: (s: Submission, v: string) => s.computedLevel === v,
};

const sortBy = (a: Submission, b: Submission) =>
  b.submittedAt.localeCompare(a.submittedAt);

//-----------------------------------------------------------
// COLUMNS
//-----------------------------------------------------------

const COLUMNS: DataTableColumn<Submission>[] = [
  {
    key: 'project',
    header: 'Project',
    className: 'font-medium text-text-primary',
    sortValue: (s) => s.projectName,
    cell: (s) => s.projectName,
  },
  {
    key: 'department',
    header: 'Department',
    sortValue: (s) => s.department,
    cell: (s) => s.department,
  },
  {
    key: 'submittedBy',
    header: 'Submitted by',
    sortValue: (s) => s.submittedBy,
    cell: (s) => s.submittedBy,
  },
  {
    key: 'submittedAt',
    header: 'Submitted',
    sortValue: (s) => s.submittedAt,
    cell: (s) => formatDate(s.submittedAt),
  },
  {
    key: 'computedRisk',
    header: 'Computed Risk',
    sortValue: (s) => getRiskLevelRank(s.computedLevel),
    cell: (s) => {
      const { label, badge } = getRiskLevelConfig(s.computedLevel);
      return (
        <Badge color={badge.color} variant={badge.variant} dot size="md">
          {label}
        </Badge>
      );
    },
  },
  {
    key: 'aiRisk',
    header: 'AI risk',
    sortValue: (s) => getRiskLevelRank(s.aiLevel),
    cell: (s) => {
      const { label, badge } = getRiskLevelConfig(s.aiLevel);
      return (
        <Badge color={badge.color} variant={badge.variant} size="md">
          {label}
        </Badge>
      );
    },
  },
  {
    key: 'status',
    header: 'Status',
    sortValue: (s) => getPIAStatus(s.status).label,
    cell: (s) => {
      const { label, color, icon: Icon } = getPIAStatus(s.status);
      return (
        <Badge color={color} size="md" leftIcon={<Icon />}>
          {label}
        </Badge>
      );
    },
  },
  {
    key: 'actions',
    header: '',
    className: 'text-right',
    cell: (s) => {
      const isCompleted = s.status === 'review_completed';
      const action = isCompleted ? 'View' : 'Review';
      return (
        <IconButton
          size="sm"
          icon={isCompleted ? Eye : ClipboardCheck}
          label={action}
          to={`/admin/pia/${s.id}`}
        />
      );
    },
  },
];

//-----------------------------------------------------------
// PAGE
//-----------------------------------------------------------

export const PIAManagementPage = () => {

  // No ownerId: RLS lets admins read every PIA (owners would only get their own)
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['pia-list', 'all'],
    queryFn: () => listPIAs(),
  });

  const queue = useMemo(() => (data ? data.filter(isSubmitted) : NO_ITEMS), [data]);

  const { form, items, isDirty, reset } = useListFilters({
    items: queue,
    defaultValues: DEFAULTS,
    searchBy,
    match,
    sortBy,
  });

  return (
    <div className="mx-auto flex w-full flex-col gap-6 pt-6">
      {/* HEADER */}
      <h1 className="text-2xl font-bold text-text-primary">PIA Projects</h1>

      {/* FILTERS */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1">
          <form.AppField name="search">
            {(field) => (
              <field.TextField
                label="Search"
                type="search"
                size="sm"
                placeholder="Search by project, department or submitter"
              />
            )}
          </form.AppField>
        </div>

        <div className="w-full sm:w-44">
          <form.AppField name="status">
            {(field) => (
              <field.ComboBox
                label="Status"
                size="sm"
                placeholder="All statuses"
                options={REVIEW_STATUS_OPTIONS}
              />
            )}
          </form.AppField>
        </div>

        <div className="w-full sm:w-44">
          <form.AppField name="aiRisk">
            {(field) => (
              <field.ComboBox
                label="AI risk"
                size="sm"
                placeholder="All AI levels"
                options={RISK_OPTIONS}
              />
            )}
          </form.AppField>
        </div>

        <div className="w-full sm:w-44">
          <form.AppField name="computedRisk">
            {(field) => (
              <field.ComboBox
                label="Computed risk"
                size="sm"
                placeholder="All computed levels"
                options={RISK_OPTIONS}
              />
            )}
          </form.AppField>
        </div>

        {isDirty && (
          <Button
            size="sm"
            variant="outlined"
            label="Clear"
            prefixIcon={X}
            onClick={reset}
          />
        )}
      </div>

      {/* TABLE */}
      {isLoading ? (
        <div className="rounded-md border border-border bg-surface p-8 text-center text-sm text-text-secondary">
          Loading submissions…
        </div>
      ) : isError ? (
        <div className="rounded-md border border-border bg-surface p-8 text-center text-sm text-text-secondary">
          <p>Couldn’t load submissions.</p>
          <Button size="sm" variant="outlined" label="Try again" onClick={() => refetch()} className="mt-3" />
        </div>
      ) : (
        <DataTable
          columns={COLUMNS}
          data={items}
          defaultSort={{ key: 'submittedAt', direction: 'desc' }}
          getRowKey={(s) => s.id}
          getRowProps={(_, index) => ({
            className: 'enter-row-fade',
            style: {
              '--enter-delay': `${Math.min(index, MAX_STAGGERED) * STAGGER_MS}ms`,
            } as CSSProperties,
          })}
          emptyMessage="No submissions match this filter."
          itemLabel="Submissions"
        />
      )}
    </div>
  );
};