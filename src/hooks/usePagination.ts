import { useState } from 'react';

interface UsePaginationOptions {
  /** Initial rows per page. Default: first of pageSizeOptions */
  pageSize?: number;
  pageSizeOptions?: number[];
}

const DEFAULT_PAGE_SIZES = [10, 25, 50];

export function usePagination<T>(
  data: T[],
  { pageSize: initialPageSize, pageSizeOptions = DEFAULT_PAGE_SIZES }: UsePaginationOptions = {},
) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize ?? pageSizeOptions[0]);
  const [prevData, setPrevData] = useState(data);

  // Reset to page 1 when the data changes (e.g. filters).
  if (data !== prevData) {
    setPrevData(data);
    setPage(1);
  }

  const total = data.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const rows = data.slice(start, start + pageSize);

  // Make sure a custom pageSize shows up in the dropdown.
  const sizes = pageSizeOptions.includes(pageSize)
    ? pageSizeOptions
    : [...pageSizeOptions, pageSize].sort((a, b) => a - b);

  const changePageSize = (next: number) => {
    setPageSize(next);
    setPage(1);
  };

  return {
    rows,
    total,
    start,
    page: currentPage,
    totalPages,
    setPage,
    pageSize,
    setPageSize: changePageSize,
    pageSizeOptions: sizes,
  };
}