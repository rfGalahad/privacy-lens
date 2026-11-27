import { useEffect, useMemo, useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';

import { usePagination } from '@/hooks/usePagination';
import { compareValues, type SortDirection, type SortValue } from '@/utils/sort';

import { Button } from './Button';
import { PaginationFooter } from './PaginationFooter';

// ---------------------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------------------

export interface DataTableColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Makes the column sortable. Return the value to compare (string, number or date string). */
  sortValue?: (row: T) => SortValue;
  className?: string;
  headerClassName?: string;
}

interface SortState {
  key: string;
  direction: SortDirection;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  getRowKey: (row: T) => string;
  emptyMessage?: string;
  pageSize?: number;
  pageSizeOptions?: number[];
  itemLabel?: string;
  /** Initial sort. Without it, rows keep the order of `data` until a header is clicked. */
  defaultSort?: SortState;
  getRowProps?: (row: T, index: number) => ComponentProps<'tr'>;

  /** Adds a checkbox column. */
  selectable?: boolean;
  /** Controlled selection (row keys). Omit to let the table manage it internally. */
  selectedKeys?: ReadonlySet<string>;
  onSelectionChange?: (keys: Set<string>) => void;
  /** Return false to disable a row's checkbox (e.g. the signed-in admin). Defaults to all rows. */
  isRowSelectable?: (row: T) => boolean;
  /** Accessible name for a row's checkbox, e.g. `Select ${row.fullName}`. */
  getRowLabel?: (row: T) => string;

  /** Show skeleton rows while the first load is in flight. */
  isPending?: boolean;
  /** Show an error row with a retry button instead of the data. */
  isError?: boolean;
  error?: unknown;
  onRetry?: () => void;
}

const ariaSort = (active: boolean, direction?: SortDirection) =>
  !active ? 'none' : direction === 'asc' ? 'ascending' : 'descending';

//-----------------------------------------------------------
// SELECT CHECKBOX
//-----------------------------------------------------------

interface SelectCheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  onChange: () => void;
  label: string;
}

const SelectCheckbox = ({
  checked,
  indeterminate = false,
  disabled,
  onChange,
  label,
}: SelectCheckboxProps) => {
  const active = checked || indeterminate;

  return (
    <span
      className={`relative inline-flex size-4 shrink-0 items-center justify-center ${
        disabled ? "opacity-40" : ""
      }`}
    >
      <input
        type="checkbox"
        ref={(el) => {
          if (el) el.indeterminate = indeterminate;
        }}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        aria-label={label}
        className={[
          "peer size-4 cursor-pointer appearance-none rounded-sm border transition-colors duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
          "disabled:cursor-not-allowed",
          active
            ? "border-accent bg-accent enabled:hover:border-accent-hover enabled:hover:bg-accent-hover"
            : "border-input-border bg-input-bg enabled:hover:border-input-border-hover focus-visible:border-input-border-focus",
        ].join(" ")}
      />

      {active && (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-4 text-[#020d1c]"
        >
          {indeterminate ? (
            <path
              d="M4.5 8h7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M4 8.5l2.5 2.5L12 5.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
      )}
    </span>
  );
};

//-----------------------------------------------------------
// DATA TABLE
//-----------------------------------------------------------

export function DataTable<T>({
  columns,
  data,
  getRowKey,
  emptyMessage = 'No results found.',
  pageSize,
  pageSizeOptions,
  itemLabel = 'results',
  defaultSort,
  getRowProps,
  selectable = false,
  selectedKeys,
  onSelectionChange,
  isRowSelectable,
  getRowLabel,
  isPending = false,
  isError = false,
  error,
  onRetry,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<SortState | null>(defaultSort ?? null);

  // Selection: controlled when `selectedKeys` is passed, otherwise internal.
  const [internalSelected, setInternalSelected] = useState<ReadonlySet<string>>(() => new Set());
  const rawSelected = selectedKeys ?? internalSelected;

  // Keys that can currently be selected (still in `data` and selectable).
  const validKeys = useMemo(
    () => new Set(data.filter((row) => isRowSelectable?.(row) ?? true).map(getRowKey)),
    [data, isRowSelectable, getRowKey],
  );

  // Derived, not synced: stale keys (filtered out, deleted, refetched) are ignored,
  // so a bulk action never touches rows the person can't see.
  const selected = useMemo<ReadonlySet<string>>(() => {
    if (!selectable) return rawSelected;
    const kept = [...rawSelected].filter((key) => validKeys.has(key));
    return kept.length === rawSelected.size ? rawSelected : new Set(kept);
  }, [selectable, rawSelected, validKeys]);

  const updateSelection = (next: Set<string>) => {
    if (selectedKeys === undefined) setInternalSelected(next);
    onSelectionChange?.(next);
  };

  // Sort before paginating. The sorted array gets a new identity whenever `data`
  // or the sort changes, so usePagination returns to page 1 automatically.
  const sorted = useMemo(() => {
    if (!sort) return data;
    const getValue = columns.find((c) => c.key === sort.key)?.sortValue;
    if (!getValue) return data;
    return [...data].sort((a, b) => compareValues(getValue(a), getValue(b), sort.direction));
  }, [data, columns, sort]);

  const pagination = usePagination(sorted, { pageSize, pageSizeOptions });
  const { rows } = pagination;

  // Controlled mode only: tell the parent when its keys went stale.
  // This calls a prop callback, not setState, so it's what effects are meant for.
  useEffect(() => {
    if (selectedKeys !== undefined && selected.size !== selectedKeys.size) {
      onSelectionChange?.(new Set(selected));
    }
  }, [selected, selectedKeys, onSelectionChange]);

  // Header checkbox acts on the current page only.
  const pageKeys = useMemo(
    () => rows.filter((row) => isRowSelectable?.(row) ?? true).map(getRowKey),
    [rows, isRowSelectable, getRowKey],
  );
  const allOnPage = pageKeys.length > 0 && pageKeys.every((key) => selected.has(key));
  const someOnPage = pageKeys.some((key) => selected.has(key));

  const toggleAllOnPage = () => {
    const next = new Set(selected);
    if (allOnPage) pageKeys.forEach((key) => next.delete(key));
    else pageKeys.forEach((key) => next.add(key));
    updateSelection(next);
  };

  const toggleRow = (key: string) => {
    const next = new Set(selected);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    updateSelection(next);
  };

  // asc → desc → off
  const toggleSort = (key: string) =>
    setSort((prev) => {
      if (prev?.key !== key) return { key, direction: 'asc' };
      if (prev.direction === 'asc') return { key, direction: 'desc' };
      return null;
    });

  const columnCount = columns.length + (selectable ? 1 : 0);
  const skeletonRows = Math.min(pageSize ?? 5, 10);
  const showFooter = !isPending && !isError;
  const errorDetail = error instanceof Error ? error.message : null;

  return (
    <div className="overflow-hidden rounded-md border border-border bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase text-text-muted">
            <tr>
              {selectable && (
                <th scope="col" className="w-10 px-4 py-3">
                  <SelectCheckbox
                    checked={allOnPage}
                    indeterminate={someOnPage && !allOnPage}
                    disabled={pageKeys.length === 0}
                    onChange={toggleAllOnPage}
                    label="Select all rows on this page"
                  />
                </th>
              )}

              {columns.map((col) => {
                const active = sort?.key === col.key;
                const Icon = !active ? ChevronsUpDown : sort.direction === 'asc' ? ArrowUp : ArrowDown;

                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={col.sortValue ? ariaSort(active, sort?.direction) : undefined}
                    className={`px-4 py-3 font-medium ${col.headerClassName ?? ''}`}
                  >
                    {col.sortValue ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className={`-mx-1 inline-flex items-center gap-1 rounded px-1 uppercase transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring motion-reduce:transition-none ${
                          active ? 'text-text-primary' : ''
                        }`}
                      >
                        {col.header}
                        <Icon aria-hidden className={`size-3 ${active ? '' : 'opacity-50'}`} />
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody aria-busy={isPending || undefined}>
            {isError ? (
              <tr>
                <td colSpan={columnCount} className="px-4 py-10">
                  <div role="alert" className="flex flex-col items-center gap-3 text-center">
                    <p className="text-sm text-text-primary">
                      Couldn’t load {itemLabel.toLowerCase()}.
                      {errorDetail && (
                        <span className="mt-1 block text-text-secondary">{errorDetail}</span>
                      )}
                    </p>
                    {onRetry && (
                      <Button size="sm" variant="outlined" label="Try again" onClick={onRetry} />
                    )}
                  </div>
                </td>
              </tr>
            ) : isPending ? (
              Array.from({ length: skeletonRows }, (_, i) => (
                <tr key={i} className="border-b border-border last:border-b-0">
                  <td colSpan={columnCount} className="px-4 py-3">
                    <div className="h-5 w-full animate-pulse rounded bg-surface-2 motion-reduce:animate-none" />
                    {i === 0 && <span className="sr-only">Loading {itemLabel.toLowerCase()}…</span>}
                  </td>
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columnCount} className="px-4 py-10 text-center text-text-secondary">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row, index) => {
                const { className, ...rowProps } = getRowProps?.(row, index) ?? {};
                const key = getRowKey(row);
                const isSelected = selectable && selected.has(key);
                const canSelect = isRowSelectable?.(row) ?? true;

                return (
                  <tr
                    key={key}
                    {...rowProps}
                    data-selected={isSelected || undefined}
                    className={`group relative border-b border-border last:border-b-0 hover:bg-surface-2 data-selected:bg-surface-2 ${className ?? ''}`}
                  >
                    {selectable && (
                      <td className="w-10 px-4 py-3">
                        <SelectCheckbox
                          checked={isSelected}
                          disabled={!canSelect}
                          onChange={() => toggleRow(key)}
                          label={getRowLabel?.(row) ?? 'Select row'}
                        />
                      </td>
                    )}

                    {columns.map((col) => (
                      <td key={col.key} className={`px-4 py-3 ${col.className ?? 'text-text-secondary'}`}>
                        {col.cell(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showFooter && (
        <PaginationFooter
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={pagination.setPage}
          pageSize={pagination.pageSize}
          pageSizeOptions={pagination.pageSizeOptions}
          onPageSizeChange={pagination.setPageSize}
          start={pagination.start}
          count={rows.length}
          total={pagination.total}
          itemLabel={itemLabel}
          className="border-t border-border px-4 py-3"
        />
      )}
    </div>
  );
}