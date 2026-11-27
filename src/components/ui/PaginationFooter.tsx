import { Pagination } from './Pagination';

interface PaginationFooterProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  pageSizeOptions: number[];
  onPageSizeChange: (size: number) => void;
  /** Zero-based index of the first visible item. */
  start: number;
  /** Number of items currently visible. */
  count: number;
  total: number;
  itemLabel?: string;
  className?: string;
}

export const PaginationFooter = ({
  page,
  totalPages,
  onPageChange,
  pageSize,
  pageSizeOptions,
  onPageSizeChange,
  start,
  count,
  total,
  itemLabel = 'results',
  className = '',
}: PaginationFooterProps) => {
  if (total === 0) return null;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 text-sm text-text-secondary ${className}`}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <label className="flex items-center gap-2">
          <span>Rows per page</span>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="rounded-md border border-border bg-surface px-2 py-1 text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <p aria-live="polite">
          {start + 1}–{start + count} of {total} {itemLabel}
        </p>
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
    </div>
  );
};