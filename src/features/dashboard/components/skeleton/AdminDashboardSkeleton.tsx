import { Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";


export const CardSkeleton = ({ className, rows = 0 }: { className?: string; rows?: number }) => (
  <div className={cn('rounded-md border border-border bg-surface p-6', className)}>
    <Skeleton className="h-4 w-1/3" />
    {rows > 0 && (
      <div className="mt-5 flex flex-col gap-3">
        {Array.from({ length: rows }, (_, i) => (
          <Skeleton key={i} className="h-4 w-full" />
        ))}
      </div>
    )}
  </div>
);

export const StatCardSkeleton = ({ compact = false }: { compact?: boolean }) => (
  <div className="rounded-md border border-border bg-surface p-4">
    <div className="flex items-center justify-between">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-5 w-5 rounded-full" />
    </div>
    <Skeleton className="mt-3 h-8 w-16" />
    {!compact && <Skeleton className="mt-3 h-3 w-3/4" />}
  </div>
);

export const AdminDashboardSkeleton = () => (
  <div
    role="status"
    aria-busy="true"
    aria-live="polite"
    className="mx-auto flex flex-col gap-8 py-6"
  >
    <span className="sr-only">Loading dashboard…</span>

    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Admin Dashboard</h1>
        <Skeleton className="mt-2 h-4 w-64" />
      </div>
      <Skeleton className="h-7 w-28 rounded-full" />
    </header>

    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-[repeat(3,minmax(0,1.4fr))_repeat(2,minmax(0,1fr))]">
      <StatCardSkeleton />
      <StatCardSkeleton />
      <StatCardSkeleton />
      <StatCardSkeleton compact />
      <StatCardSkeleton compact />
    </section>

    <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <div className="flex flex-col gap-6 lg:col-span-8">
        <CardSkeleton rows={6} />
        <CardSkeleton rows={3} />
        <CardSkeleton rows={3} />
      </div>
      <div className="flex flex-col gap-6 lg:col-span-4">
        <CardSkeleton rows={4} />
        <CardSkeleton rows={5} />
      </div>
    </section>
  </div>
);