import { useCallback, useState } from 'react';

import { useListFilters } from '@/hooks/useListFilters';
import type { PIAListRow } from '@/lib/supabase/pia';
import { useReviewQueue } from '@/features/automatedPIA/hooks/useReviewQueue';
import { useAuth } from '@/features/auth';

import { PIAListTable } from '../components/list/PIAListTable';
import { PIA_STATUS_STYLES } from '../constants/piaStatus';
import { AssignReviewerDialog } from '../components/review/AssignReviewerDialog';


//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

type PIA = PIAListRow;

//-----------------------------------------------------------
// STATUS
//-----------------------------------------------------------

const STATUS_OPTIONS = (['pending_review', 'in_review'] as const).map((value) => ({
  value,
  label: PIA_STATUS_STYLES[value].label,
}));

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const DEFAULTS = { search: '', status: '' };
const NO_ITEMS: PIA[] = [];
const match = { status: (p: PIA, v: string) => p.status === v };
const searchBy = (p: PIA) => `${p.projectName} ${p.department}`;
const sortBy = (a: PIA, b: PIA) => b.updatedAt.localeCompare(a.updatedAt);

//-----------------------------------------------------------
// PAGE
//-----------------------------------------------------------

export const ReviewQueuePage = () => {

  const { data, isLoading, isError, error, refetch } = useReviewQueue();

  const { form, items, isDirty } = useListFilters({
    items: data ?? NO_ITEMS,
    defaultValues: DEFAULTS,
    searchBy,
    match,
    sortBy,
  });

  const { user } = useAuth();
  const isAdmin = user?.activeRole === 'admin';

  const [target, setTarget] = useState<PIA | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);

  const handleAssign = useCallback((pia: PIA) => {
    setTarget(pia);
    setAssignOpen(true);
  }, []);

  return (
    <div className="mx-auto flex flex-col gap-6 pt-6">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-text-primary">Review Queue</h1>
      </div>

      {/* FILTERS */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1">
          <form.AppField name="search">
            {(field) => (
              <field.TextField
                label="Search"
                type="search"
                size="sm"
                placeholder="Search by project or department"
              />
            )}
          </form.AppField>
        </div>

        <div className="w-full sm:w-56">
          <form.AppField name="status">
            {(field) => (
              <field.ComboBox
                label="Status"
                size="sm"
                placeholder="All statuses"
                options={STATUS_OPTIONS}
              />
            )}
          </form.AppField>
        </div>
      </div>

      {/* TABLE */}
      <PIAListTable
        items={items}
        onAssign={isAdmin ? handleAssign : undefined}
        isPending={isLoading}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
        emptyMessage={isDirty ? 'No PIAs match your filters.' : 'No PIAs in the review queue.'}
      />

      {/* ASSIGN REVIEWER DIALOG */}
      {isAdmin && target && (
        <AssignReviewerDialog
          open={assignOpen}
          onClose={() => setAssignOpen(false)}
          piaId={target.id}
          piaTitle={target.projectName}
          ownerId={target.ownerId}
          currentReviewerId={target.reviewerId}
          currentReviewerName={target.reviewer}
        />
      )}
    </div>
  );
};