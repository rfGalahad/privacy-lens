import type { CSSProperties } from 'react';
import { PaginationFooter } from '@/components/ui/PaginationFooter';
import { usePagination } from '@/hooks/usePagination';
import type { PIAListRow } from '@/lib/supabase/pia';
import { PIAGridCard } from './PIAGridCard';


//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const GRID_PAGE_SIZES = [6, 12, 24];
const STAGGER_MS = 40;
const MAX_STAGGERED = 8;

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const PIAGrid = ({ items }: { items: PIAListRow[] }) => {

  const pagination = usePagination(items, { pageSizeOptions: GRID_PAGE_SIZES });

  if (items.length === 0) {
    return (
      <div className="rounded-md border border-border bg-surface px-4 py-10 text-center text-sm text-text-secondary">
        No PIAs match your filters.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {pagination.rows.map((pia, index) => (
          <div
            key={pia.id}
            className="enter-row *:h-full"
            style={{ '--enter-delay': `${Math.min(index, MAX_STAGGERED) * STAGGER_MS}ms` } as CSSProperties}
          >
            <PIAGridCard pia={pia} />
          </div>
        ))}
      </div>

      <PaginationFooter
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        pageSize={pagination.pageSize}
        pageSizeOptions={pagination.pageSizeOptions}
        onPageSizeChange={pagination.setPageSize}
        start={pagination.start}
        count={pagination.rows.length}
        total={pagination.total}
        itemLabel="PIAs"
      />
    </div>
  );
};