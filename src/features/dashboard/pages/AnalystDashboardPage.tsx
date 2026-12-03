import { useMemo, type CSSProperties } from 'react';
import { useQuery } from '@tanstack/react-query';

import { Button } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { listPIAs, type PIAListRow } from '@/lib/supabase/pia';
import { RecentActivityWidget, useRecentActivity } from '@/features/activityLog';

import { getProjectItems } from '../dashboardStats';
import { ProjectList } from '../components/ProjectList';

//-----------------------------------------------------------
// CONSTANTS 
//-----------------------------------------------------------

const NO_ITEMS: PIAListRow[] = [];
const delay = (ms: number) => ({ '--enter-delay': `${ms}ms` }) as CSSProperties;

//-----------------------------------------------------------
// PAGE
//-----------------------------------------------------------

export const AnalystDashboardPage = () => {

  const { user } = useAuth();
  const activity = useRecentActivity(user?.id, { limit: 10 });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['pia-list', user?.id],
    queryFn: () => listPIAs({ ownerId: user!.id }),
    enabled: !!user?.id,
  });

  const projects = useMemo(() => getProjectItems(data ?? NO_ITEMS), [data]);

  return (
    <div className="mx-auto flex flex-col gap-6 pt-6">
      <h1 className="animate-enter text-2xl font-bold text-text-primary">Dashboard</h1>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2" style={delay(80)}>
          {isLoading ? (
            <div className="rounded-md border border-border bg-surface p-8 text-center text-sm text-text-secondary">
              Loading projects…
            </div>
          ) : isError ? (
            <div className="rounded-md border border-border bg-surface p-8 text-center text-sm text-text-secondary">
              <p>Couldn’t load your projects.</p>
              <Button size="sm" variant="outlined" label="Try again" onClick={() => refetch()} className="mt-3" />
            </div>
          ) : (
            <ProjectList items={projects} />
          )}
        </div>
        <div className="flex flex-col gap-6" style={delay(160)}>
          <RecentActivityWidget data={activity.data ?? []} />
        </div>
      </div>
    </div>
  );
};