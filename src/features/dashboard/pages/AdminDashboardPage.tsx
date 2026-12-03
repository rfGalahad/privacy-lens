import { useMemo } from 'react';
import { Clock, Eye, AlertTriangle, CheckCircle2, Timer } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

import {
  isSubmitted,
  listPIAs,
  type SubmittedPIA,
} from '@/lib/supabase/pia';
import { getAIUsage } from '@/lib/supabase/ai';
import { Badge, Button } from '@/components/ui';
import { RecentActivityWidget, useActivityLog } from '@/features/activityLog';

import { getAgreement, getOpenQueue, getQueueStats, getWorkload } from '../adminStats';
import { AdminDashboardSkeleton, CardSkeleton } from '../components/skeleton/AdminDashboardSkeleton';
import { AdminStatCard } from '../components/AdminStatCard';
import { QueueTable } from '../components/QueueTable';
import { ReviewerWorkload } from '../components/ReviewerWorkload';
import { AgreementCard } from '../components/AgreementCard';
import { AiControlCard } from '../components/AIControlCard';

//-----------------------------------------------------------
// CONSTANTS
//-----------------------------------------------------------

const NO_ITEMS: SubmittedPIA[] = [];

//-----------------------------------------------------------
// PAGE
//-----------------------------------------------------------

export const AdminDashboardPage = () => {

  const activity = useActivityLog(10);

  const pias = useQuery({
    queryKey: ['pia-list', 'all'],
    queryFn: () => listPIAs(),
  });

  const usage = useQuery({
    queryKey: ['ai-usage'],
    queryFn: getAIUsage,
  });

  const items = useMemo(
    () => (pias.data ? pias.data.filter(isSubmitted) : NO_ITEMS),
    [pias.data],
  );
     
  const data = useMemo(() => ({
    stats: getQueueStats(items),
    queue: getOpenQueue(items),
    workload: getWorkload(items),
    agreement: getAgreement(items),
  }), [items]);

  const { stats } = data;

  const aiEnabled = usage.data?.aiEnabled ?? true;

  if (pias.isLoading) {
    return <AdminDashboardSkeleton/>
  }

  if (pias.isError) {
    return (
      <div className="mx-auto flex flex-col items-start gap-3 py-6">
        <h1 className="text-2xl font-bold text-text-primary">Admin Dashboard</h1>
        <p className="text-text-secondary">Couldn’t load the dashboard.</p>
        <Button size="sm" variant="outlined" label="Try again" onClick={() => pias.refetch()} />
      </div>
    );
  }

  const overdueSummary =
    stats.overdue > 0
      ? `${stats.overdue} overdue · ${stats.pending} waiting to be picked up`
      : `Nothing overdue · ${stats.pending} waiting to be picked up`;

  return (
    <div className="mx-auto flex flex-col gap-8 py-6">
      {/* HEADER */}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-text-secondary">{overdueSummary}</p>
        </div>
        <a href="#ai-control" className="focus-visible:outline-2 focus-visible:outline-accent rounded-full">
          <Badge
            variant="outline"
            size="md"
            dot
            color={aiEnabled ? 'success' : 'danger'}
          >
            AI analysis {aiEnabled ? 'on' : 'off'}
          </Badge>
        </a>
      </header>

      {/* OVERVIEW: primary (needs attention) vs secondary (performance) */}
      <section aria-label="Overview" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-[repeat(3,minmax(0,1.4fr))_repeat(2,minmax(0,1fr))]">
        <AdminStatCard
          label="Overdue"
          value={stats.overdue}
          icon={AlertTriangle}
          tone={stats.overdue > 0 ? 'danger' : 'neutral'}
          description="Past their due date and not yet completed."
        />
        <AdminStatCard
          label="Pending"
          value={stats.pending}
          icon={Clock}
          description="Submitted and waiting to be picked up."
        />
        <AdminStatCard
          label="In review"
          value={stats.inReview}
          icon={Eye}
          description="Currently being reviewed by an admin."
        />
        <AdminStatCard
          compact
          label="Completed (7d)"
          value={stats.completedThisWeek}
          icon={CheckCircle2}
        />
        <AdminStatCard
          compact
          label="Avg turnaround"
          value={stats.avgTurnaroundDays === null ? '—' : `${stats.avgTurnaroundDays.toFixed(1)}d`}
          icon={Timer}
        />
      </section>

      {/* WORK: queue is the hero */}
      <section aria-label="Work" className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-8">
          <QueueTable items={data.queue} />
          <AgreementCard data={data.agreement} />
          {usage.data ? (
            <AiControlCard usage={usage.data} />
          ) : usage.isError ? (
            <section id="ai-control" className="rounded-md border border-border bg-surface p-6 text-sm text-text-secondary">
              <div className="flex items-center justify-between gap-3">
                <p>Couldn’t load AI usage.</p>
                <Button size="sm" variant="outlined" label="Try again" onClick={() => usage.refetch()} />
              </div>
            </section>
          ) : (
            <div id="ai-control" role="status" aria-busy="true">
              <span className="sr-only">Loading AI usage…</span>
              <CardSkeleton rows={3} />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-6 lg:col-span-4">
          <ReviewerWorkload rows={data.workload} />
          <RecentActivityWidget data={activity.data ?? []} />
        </div>
      </section>
    </div>
  );
};