import { useListFilters } from '@/hooks/useListFilters';
import { TableFilters } from '@/components/ui';

import { PIAListTable } from '../components/list';
import { AssignReviewerDialog } from '../components/review';
import { useReviewQueue, useAssignReviewerDialog  } from '../hooks';
import { DEFAULTS, NO_ITEMS, SEARCH, FILTERS, searchBy, sortBy, match } from '../constants/reviewQueueFilters';


//-----------------------------------------------------------
// PAGE
//-----------------------------------------------------------

export const ReviewQueuePage = () => {

  const assign = useAssignReviewerDialog();

  // FETCH REVIEW QUEUE
  const { 
    data, 
    isLoading, 
    isError, 
    error, 
    refetch 
  } = useReviewQueue();

  // HANDLE FILTERS
  const { form, items, isDirty, reset } = useListFilters({
    items: data ?? NO_ITEMS,
    defaultValues: DEFAULTS,
    searchBy,
    match,
    sortBy,
  });

  
  return (
    <div className="mx-auto flex flex-col gap-6">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-text-primary">Review Queue</h1>
      </div>

      {/* FILTERS */}
      <TableFilters
        form={form}
        isDirty={isDirty}
        onReset={reset}
        search={SEARCH}
        filters={FILTERS}
      />

      {/* TABLE */}
      <PIAListTable
        items={items}
        onAssign={assign.onAssign}
        isPending={isLoading}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
        emptyMessage={isDirty ? 'No PIAs match your filters.' : 'No PIAs in the review queue.'}
      />

      {/* ASSIGN REVIEWER - DIALOG */}
      {assign.target && (
        <AssignReviewerDialog
          open={assign.open}
          onClose={assign.close}
          piaId={assign.target.id}
          piaTitle={assign.target.projectName}
          ownerId={assign.target.ownerId}
          currentReviewerId={assign.target.reviewerId}
          currentReviewerName={assign.target.reviewer}
        />
      )}
    </div>
  );
};