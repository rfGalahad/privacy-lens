import { useMemo } from 'react';
import { useStore } from '@tanstack/react-form';

import { useAppForm } from '@/lib/form';

//-----------------------------------------------------------
// COLUMNS
//-----------------------------------------------------------

export type FilterValues = { search: string } & Record<string, string>;

type FilterKey<F extends FilterValues> = Exclude<keyof F, 'search'>;

interface UseListFiltersOptions<T, F extends FilterValues> {
  items: T[];
  defaultValues: F;
  /** Text the search box matches against. Omit to disable search. */
  searchBy?: (item: T) => string;
  /** One predicate per filter key. Only runs when that filter has a value. */
  match?: { [K in FilterKey<F>]?: (item: T, value: string) => boolean };
  sortBy?: (a: T, b: T) => number;
}

//-----------------------------------------------------------
// COLUMNS
//-----------------------------------------------------------

export const useListFilters = <T, F extends FilterValues>({
  items,
  defaultValues,
  searchBy,
  match,
  sortBy,
}: UseListFiltersOptions<T, F>) => {

  const form = useAppForm({ defaultValues });
  const filters = useStore(form.store, (s) => s.values) as F;

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const result = items.filter((item) => {
      if (query && searchBy && !searchBy(item).toLowerCase().includes(query)) {
        return false;
      }

      return (Object.keys(match ?? {}) as FilterKey<F>[]).every((key) => {
        const value = filters[key];
        const predicate = match?.[key];
        return !value || !predicate || predicate(item, value);
      });
    });

    return sortBy ? [...result].sort(sortBy) : result;
  }, [items, filters, searchBy, match, sortBy]);

  const isDirty = (Object.keys(defaultValues) as (keyof F)[]).some(
    (key) => filters[key] !== defaultValues[key],
  );

  const reset = () => form.reset(defaultValues);

  return { form, filters, items: filtered, isDirty, reset, total: items.length };
};