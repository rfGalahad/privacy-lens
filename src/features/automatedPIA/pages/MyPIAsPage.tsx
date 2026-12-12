import { useState } from 'react';
import { LayoutGrid, List, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { Button } from '@/components/ui';
import { useListFilters } from '@/hooks/useListFilters';
import { useAuth } from '@/features/auth';
import { ROLE_CONFIG } from '@/features/auth/roles';
import { listPIAs, type PIAListRow } from '@/lib/supabase/pia';

import { PIAListTable } from '../components/list/PIAListTable';
import { PIAGrid } from '../components/list/PIAGrid';
import { PIA_STATUS_STYLES } from '../constants/piaStatus';


//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

type PIA = PIAListRow;
type ViewMode = 'grid' | 'list';

//-----------------------------------------------------------
// STATUS
//-----------------------------------------------------------

const STATUS_OPTIONS = Object.entries(PIA_STATUS_STYLES).map(([value, { label }]) => ({
  value,
  label,
}));

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const DEFAULTS = { search: '', status: '' };
const VIEW_KEY = 'pia-list-view';
const NO_ITEMS: PIA[] = [];
const match = { status: (p: PIA, v: string) => p.status === v };
const searchBy = (p: PIA) => `${p.projectName} ${p.department}`;
const sortBy = (a: PIA, b: PIA) => b.updatedAt.localeCompare(a.updatedAt);

const readSavedView = (): ViewMode => {
  try {
    return localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'grid';
  } catch {
    return 'grid';
  }
};

//-----------------------------------------------------------
// PAGE
//-----------------------------------------------------------

export const MyPIAsPage = () => {

  const navigate = useNavigate();
  const [view, setView] = useState<ViewMode>(readSavedView);

  const { user } = useAuth();
  const basePath = user?.activeRole ? ROLE_CONFIG[user.activeRole].basePath : null;

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['pia-list', user?.id],
    queryFn: () => listPIAs({ ownerId: user!.id }),
    enabled: !!user?.id,
  });

  const { form, items, isDirty, reset } = useListFilters({
    items: data ?? NO_ITEMS,
    defaultValues: DEFAULTS,
    searchBy,
    match,
    sortBy,
  });

  const changeView = (next: ViewMode) => {
    setView(next);
    try { localStorage.setItem(VIEW_KEY, next); } catch { /* storage unavailable */ }
  };

  return (
    <div className="mx-auto flex flex-col gap-6 pt-6">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-text-primary">My PIAs</h1>
        <Button
          size="sm"
          label="New PIA"
          color="accent"
          prefixIcon={Plus}
          disabled={!basePath}
          onClick={() => basePath && navigate(`${basePath}/pias/new`)}
        />
      </div>

      {/* TABLE FILTERS */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1">
          <form.AppField name="search">
            {(field) => (
              <field.TextField
                label="Search"
                type="search"
                size='sm'
                placeholder="Search by project or department"
              />
            )}
          </form.AppField>
        </div>

        <div className="w-full sm:w-56">
          <form.AppField name="status">
            {(field) => (
              <field.ComboBox
                label="Status"
                size='sm'
                placeholder="All statuses"
                options={STATUS_OPTIONS}
              />
            )}
          </form.AppField>
        </div>

        <div className="flex gap-2" role="group" aria-label="View mode">
          <Button
            label="Grid"
            size="sm"
            prefixIcon={LayoutGrid}
            variant={view === 'grid' ? 'filled' : 'outlined'}
            onClick={() => changeView('grid')}
          />
          <Button
            label="List"
            size="sm"
            prefixIcon={List}
            variant={view === 'list' ? 'filled' : 'outlined'}
            onClick={() => changeView('list')}
          />
        </div>
      </div>

      {view === 'list' ? (
        <PIAListTable
          items={items}
          isPending={isLoading}
          isError={isError}
          error={error}
          onRetry={() => refetch()}
          emptyMessage={isDirty ? 'No PIAs match your filters.' : 'No PIAs yet.'}
        />
      ) : isLoading ? (
        <div className="rounded-md border border-border bg-surface p-8 text-center text-sm text-text-secondary">
          Loading PIAs…
        </div>
      ) : isError ? (
        <div className="rounded-md border border-border bg-surface p-8 text-center text-sm text-text-secondary">
          <p>Couldn’t load your PIAs.</p>
          <Button size="sm" variant="outlined" label="Try again" onClick={() => refetch()} className="mt-3" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-md border border-border bg-surface p-8 text-center text-sm text-text-secondary">
          <p>{isDirty ? 'No PIAs match your filters.' : 'No PIAs yet.'}</p>
          {isDirty && (
            <Button size="sm" variant="outlined" label="Clear filters" onClick={reset} className="mt-3" />
          )}
        </div>
      ) : (
        <PIAGrid items={items} />
      )}
    </div>
  );
};