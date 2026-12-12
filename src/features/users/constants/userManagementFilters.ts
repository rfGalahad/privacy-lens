import type { UserRole, UserRow } from "@/lib/supabase/users";
import { getRole, ROLE_OPTIONS } from "./roles";
import type { TableFilterConfig } from "@/components/ui/TableFilters";
import { PLAN_OPTIONS } from "@/features/subscription";


export const DEFAULTS = { search: '', role: '', plan: '' };
export const EMPTY: UserRow[] = [];

export const FILTERS: TableFilterConfig[] = [
  { name: 'role', label: 'Role', placeholder: 'All roles', options: ROLE_OPTIONS },
  { name: 'plan', label: 'Plan', placeholder: 'All plans', options: PLAN_OPTIONS },
];

export const searchBy = (u: UserRow) =>
  `${u.fullName} ${u.email} ${u.roles.map((r) => getRole(r).label).join(' ')}`;

export const sortBy = (a: UserRow, b: UserRow) =>
  b.createdAt.localeCompare(a.createdAt);

export const match = {
  role: (u: UserRow, v: string) => u.roles.includes(v as UserRole),
  plan: (u: UserRow, v: string) => u.plan === v,
};




