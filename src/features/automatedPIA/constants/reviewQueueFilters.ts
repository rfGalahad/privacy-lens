import type { TableFilterConfig, TableSearchConfig } from "@/components/ui";
import type { PIAListRow } from "@/lib/supabase/pia";
import { PIA_STATUS_OPTIONS } from "./piaStatus";


export const DEFAULTS = { search: '', status: '' };
export const NO_ITEMS: PIAListRow[] = [];

export const SEARCH: TableSearchConfig = {
  placeholder: 'Search by project or department',
};

export const FILTERS: TableFilterConfig[] = [
  {
    name: 'status',
    label: 'Status',
    placeholder: 'All statuses',
    options: PIA_STATUS_OPTIONS,
    className: 'w-full sm:w-56',
  },
];

export const match = { status: (p: PIAListRow, v: string) => p.status === v };
export const searchBy = (p: PIAListRow) => `${p.projectName} ${p.department}`;
export const sortBy = (a: PIAListRow, b: PIAListRow) => b.updatedAt.localeCompare(a.updatedAt);

