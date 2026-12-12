import type { ComponentType, ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

export interface FilterOption {
  value: string;
  label: string;
}

export interface TableFilterConfig {
  name: string;
  label: string;
  placeholder?: string;
  options: FilterOption[];
  className?: string;
}

export interface TableSearchConfig {
  name?: string;
  label?: string;
  placeholder?: string;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface TableFiltersForm {
  AppField: ComponentType<{
    name: any;
    children: (field: any) => ReactNode;
  }>;
}

/* eslint-enable @typescript-eslint/no-explicit-any */
interface TableFiltersProps {
  form: TableFiltersForm;
  isDirty: boolean;
  onReset: () => void;
  search?: TableSearchConfig | false;
  filters?: TableFilterConfig[];
  actions?: ReactNode;
}

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const TableFilters = ({
  form,
  isDirty,
  onReset,
  search = {},
  filters = [],
  actions,
}: TableFiltersProps) => (
  <div className="flex flex-wrap items-end gap-3">
    {search !== false && (
      <div className="min-w-56 flex-1">
        <form.AppField name={search.name ?? 'search'}>
          {(field) => (
            <field.TextField
              label={search.label ?? 'Search'}
              type="search"
              size="sm"
              placeholder={search.placeholder}
            />
          )}
        </form.AppField>
      </div>
    )}

    {filters.map((filter) => (
      <div key={filter.name} className={filter.className ?? 'w-full sm:w-44'}>
        <form.AppField name={filter.name}>
          {(field) => (
            <field.ComboBox
              label={filter.label}
              size="sm"
              placeholder={filter.placeholder}
              options={filter.options}
            />
          )}
        </form.AppField>
      </div>
    ))}

    {isDirty && (
      <Button size="sm" variant="outlined" label="Clear" prefixIcon={X} onClick={onReset} />
    )}

    {actions}
  </div>
);