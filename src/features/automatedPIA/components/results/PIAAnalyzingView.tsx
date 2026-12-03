import { useEffect, useState } from 'react';
import { Gauge, Sparkles } from 'lucide-react';

import { SectionCard } from '@/components/ui';

const STATUS_MESSAGES = [
  'Saving your submission…',
  'Computing your risk score…',
  'Reviewing data flows and legal basis…',
  'Evaluating privacy risks and mitigations…',
  'Preparing your preliminary assessment…',
];

const SkeletonBar = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse rounded-full bg-surface-2 ${className}`} />
);

export const PIAAnalyzingView = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      // Stop on the last message instead of looping
      setMessageIndex((i) => Math.min(i + 1, STATUS_MESSAGES.length - 1));
    }, 2500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col gap-6" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4 rounded-md border border-border bg-surface px-6 py-10 text-center shadow-sm">
        <div className="relative flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-accent/20" />
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-border border-t-accent" />
          <Sparkles className="h-6 w-6 text-accent" />
        </div>

        <div className="flex flex-col gap-1">
          <h2 className="font-display text-lg font-semibold text-text-primary">
            Analyzing your PIA
          </h2>
          <p key={messageIndex} className="text-sm text-text-secondary animate-pulse">
            {STATUS_MESSAGES[messageIndex]}
          </p>
          <p className="text-xs text-text-muted">
            This usually takes a few seconds. Please keep this page open.
          </p>
        </div>
      </div>

      {/* Skeletons that match the final layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard icon={Gauge} title="Computed Risk Score">
          <div className="flex flex-col gap-4">
            <SkeletonBar className="h-12 w-28" />
            <SkeletonBar className="h-2 w-full" />
            <div className="mt-2 flex flex-col gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <SkeletonBar className="h-3 w-1/2" />
                  <SkeletonBar className="h-1.5 w-full" />
                </div>
              ))}
            </div>
          </div>
        </SectionCard>

        <SectionCard icon={Sparkles} title="AI Assessment">
          <div className="flex flex-col gap-3">
            <SkeletonBar className="h-3 w-full" />
            <SkeletonBar className="h-3 w-11/12" />
            <SkeletonBar className="h-3 w-4/5" />
            <div className="mt-4 flex gap-2 border-t border-border pt-4">
              <SkeletonBar className="h-6 w-24" />
              <SkeletonBar className="h-6 w-20" />
              <SkeletonBar className="h-6 w-28" />
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
};