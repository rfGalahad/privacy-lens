import { ChevronLeft, ChevronRight } from 'lucide-react';

import { getPageRange } from '@/utils/pagination';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Pages shown on each side of the current page. Default: 1 */
  siblings?: number;
  className?: string;
}

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring';

const navButton =
  `inline-flex size-7 items-center justify-center rounded-md text-text-secondary transition-colors cursor-pointer ` +
  `hover:text-text-primary disabled:pointer-events-none disabled:opacity-40 ` +
  `motion-reduce:transition-none ${focusRing}`;

const numberBase =
  `inline-flex h-7 min-w-7 items-center justify-center rounded-md px-1 text-xs transition-colors cursor-pointer ` +
  `underline-offset-4 hover:underline motion-reduce:transition-none ${focusRing}`;

export const Pagination = ({
  page,
  totalPages,
  onPageChange,
  siblings = 1,
  className = '',
}: PaginationProps) => {

  if (totalPages <= 1) return null;

  const items = getPageRange(page, totalPages, siblings);

  return (
    <nav aria-label="Pagination" className={`flex items-center ${className}`}>
      <button
        type="button"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
        className={navButton}
      >
        <ChevronLeft aria-hidden className="size-3.5" />
      </button>

      {/* Numbers on sm+, compact "Page X of Y" on mobile */}
      <ul className="hidden items-center gap-0.5 sm:flex">
        {items.map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <button
                type="button"
                aria-label={`Page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => onPageChange(item)}
                className={`${numberBase} ${
                  item === page
                    ? 'font-bold text-text-primary'
                    : 'font-medium text-text-muted hover:text-text-primary'
                }`}
              >
                {item}
              </button>
            </li>
          ) : (
            <li
              key={item}
              aria-hidden
              className="inline-flex h-7 min-w-7 items-center justify-center text-xs text-text-muted"
            >
              …
            </li>
          ),
        )}
      </ul>
      <span className="px-2 text-xs text-text-secondary sm:hidden">
        Page {page} of {totalPages}
      </span>

      <button
        type="button"
        aria-label="Next page"
        disabled={page === totalPages}
        onClick={() => onPageChange(page + 1)}
        className={navButton}
      >
        <ChevronRight aria-hidden className="size-3.5" />
      </button>
    </nav>
  );
};