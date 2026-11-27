import { Skeleton } from '@/components/ui/Skeleton';

const FIELD_COUNT = 7;

export const ProfileSkeleton = () => (
  <div role="status" aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading profile…</span>

    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {Array.from({ length: FIELD_COUNT }, (_, i) => (
        <div key={i} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-24" />   {/* label */}
          <Skeleton className="h-10 w-full" /> {/* input */}
        </div>
      ))}
    </div>

    <Skeleton className="mt-5 h-10 w-32" />    {/* save button */}
  </div>
);