export type SortDirection = 'asc' | 'desc';
export type SortValue = string | number | null | undefined;

/** Empty values always sort last, whichever direction is active. */
export const compareValues = (a: SortValue, b: SortValue, direction: SortDirection) => {
  const aEmpty = a == null || a === '';
  const bEmpty = b == null || b === '';
  if (aEmpty && bEmpty) return 0;
  if (aEmpty) return 1;
  if (bEmpty) return -1;

  const result =
    typeof a === 'number' && typeof b === 'number'
      ? a - b
      : String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });

  return direction === 'asc' ? result : -result;
};