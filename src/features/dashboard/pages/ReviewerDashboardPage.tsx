import { useMemo, type CSSProperties } from 'react';

import { Button } from '@/components/ui';
import type { SubmittedPIA } from '@/lib/supabase/pia';
import { RecentActivityWidget, useRecentActivity } from '@/features/activityLog';
import { useAuth } from '@/features/auth';

import { getOpenQueue, getQueueStats } from '../adminStats';
import { QueueTable } from '../components/QueueTable';
import { useReviewQueue } from '../../automatedPIA/hooks/useReviewQueue';

// Stable reference while loading so the memos below don't recompute on every render
const NO_ITEMS: SubmittedPIA[] = [];

const delay = (ms: number) => ({ '--enter-delay': `${ms}ms` }) as CSSProperties;

export const ReviewerDashboardPage = () => {

  const { user } = useAuth();
  const activity = useRecentActivity(user?.id, { limit: 10, includeActor: true });

  const { data, isLoading, isError, refetch } = useReviewQueue();

  const items = data ?? NO_ITEMS;
  const queue = useMemo(() => getOpenQueue(items), [items]);
  const stats = useMemo(() => getQueueStats(items), [items]);

  const summary =
    stats.overdue > 0
      ? `${stats.overdue} overdue · ${stats.pending} waiting to be picked up`
      : `Nothing overdue · ${stats.pending} waiting to be picked up`;

  return (
    <div className="mx-auto flex flex-col gap-6 pt-6">
      <header className="animate-enter">
        <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
        {!isLoading && !isError && (
          <p className="mt-1 text-sm text-text-secondary">{summary}</p>
        )}
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2" style={delay(80)}>
          {isLoading ? (
            <div className="rounded-md border border-border bg-surface p-8 text-center text-sm text-text-secondary">
              Loading review queue…
            </div>
          ) : isError ? (
            <div className="rounded-md border border-border bg-surface p-8 text-center text-sm text-text-secondary">
              <p>Couldn’t load the review queue.</p>
              <Button size="sm" variant="outlined" label="Try again" onClick={() => refetch()} className="mt-3" />
            </div>
          ) : (
            <QueueTable items={queue} />
          )}
        </div>
        <div className="flex flex-col gap-6" style={delay(160)}>
          <RecentActivityWidget data={activity.data ?? []} />
        </div>
      </div>
    </div>
  );
};