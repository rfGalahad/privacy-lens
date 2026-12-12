// ---------- Loading ----------

import { Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

const CardShell = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col rounded-md border border-border bg-surface">{children}</div>
);

const CardHeaderSkeleton = ({ titleWidth }: { titleWidth: string }) => (
  <div className="flex items-center justify-between border-b border-border px-5 py-4">
    <div className="flex items-center gap-3">
      <Skeleton className="size-5 rounded-full" />
      <Skeleton className={cn('h-5', titleWidth)} />
    </div>
    <Skeleton className="h-5 w-16 rounded-full" />
  </div>
);

const MetricRowSkeleton = () => (
  <div className="flex flex-col gap-2">
    <div className="flex items-center justify-between">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-4 w-12" />
    </div>
    <Skeleton className="h-1.5 w-full rounded-full" />
  </div>
);

export const PIADetailsSkeleton = () => (
  <div role="status" aria-busy="true" className="mx-auto flex flex-col gap-6 pt-6">
    <span className="sr-only">Loading PIA…</span>

    {/* Title + meta */}
    <div className="flex flex-col gap-2">
      <Skeleton className="h-8 w-80 max-w-full" />
      <Skeleton className="h-4 w-44" />
    </div>

    {/* Status banner: icon + title + 1–2 lines */}
    <div className="flex gap-3 rounded-md border border-border bg-surface p-4">
      <Skeleton className="size-5 shrink-0 rounded-full" />
      <div className="flex w-full flex-col gap-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-full max-w-2xl" />
      </div>
    </div>

    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Computed score */}
      <CardShell>
        <CardHeaderSkeleton titleWidth="w-44" />
        <div className="flex flex-col gap-5 p-5">
          <Skeleton className="h-3 w-3/4" />
          <div className="flex flex-col gap-3">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-2 w-full rounded-full" />
          </div>
          <div className="flex flex-col gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <MetricRowSkeleton key={i} />
            ))}
          </div>
        </div>
      </CardShell>

      {/* AI assessment */}
      <CardShell>
        <CardHeaderSkeleton titleWidth="w-40" />
        <div className="flex flex-col gap-4 p-5">
          <div className="flex flex-col gap-2.5">
            {['w-full', 'w-full', 'w-full', 'w-full', 'w-full', 'w-2/3'].map((w, i) => (
              <Skeleton key={i} className={cn('h-4', w)} />
            ))}
          </div>
          <div className="flex gap-2 border-t border-border pt-4">
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-32 rounded-full" />
          </div>
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      </CardShell>
    </div>

    <div className="flex items-center justify-between rounded-md border border-border bg-surface px-5 py-4">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="size-4 rounded-full" />
    </div>

    {/* Collapsed "Submitted answers" panel */}
    <div className="flex items-center justify-between rounded-md border border-border bg-surface px-5 py-4">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="size-4 rounded-full" />
    </div>
  </div>
);