const Bone = ({ className = '' }: { className?: string }) => (
  <div
    aria-hidden="true"
    className={`animate-pulse rounded bg-border motion-reduce:animate-none ${className}`}
  />
);

const Lines = ({ widths }: { widths: string[] }) => (
  <div className="flex flex-col gap-2.5">
    {widths.map((w, i) => (
      <Bone key={i} className={`h-3 ${w}`} />
    ))}
  </div>
);

const Card = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-col gap-4 rounded-md border border-border bg-surface p-5">
    {children}
  </div>
);

// Mirrors RiskList / GapList / RecommendationList: a heading and a few item rows
const ListSection = () => (
  <Card>
    <Bone className="h-5 w-32" />
    <div className="flex flex-col gap-3">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex items-start justify-between gap-4 rounded-md border border-border p-4"
        >
          <div className="flex flex-1 flex-col gap-2.5">
            <Bone className="h-4 w-2/5" />
            <Lines widths={['w-full', 'w-3/4']} />
          </div>
          <Bone className="h-8 w-24 shrink-0" />
        </div>
      ))}
    </div>
  </Card>
);

export const ReviewWorkspaceSkeleton = () => (
  <div role="status" aria-busy="true" className="flex flex-col gap-6">
    <span className="sr-only">Loading submission…</span>

    {/* Title, department · submitter · date */}
    <div className="flex flex-col gap-2">
      <Bone className="h-8 w-2/3 max-w-lg" />
      <Bone className="h-4 w-full max-w-sm" />
    </div>

    {/* ComputedScoreCard + AIAssessmentCard */}
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card>
        <Bone className="h-4 w-36" />
        <div className="flex items-center gap-4">
          <Bone className="h-14 w-14 rounded-full" />
          <Lines widths={['w-28', 'w-20']} />
        </div>
        <Lines widths={['w-full', 'w-5/6']} />
      </Card>
      <Card>
        <Bone className="h-4 w-36" />
        <Bone className="h-6 w-24 rounded-full" />
        <Lines widths={['w-full', 'w-11/12', 'w-2/3']} />
      </Card>
    </div>

    {/* AnswersPanel (collapsed) */}
    <div className="flex items-center justify-between rounded-md border border-border bg-surface px-5 py-4">
      <div className="flex flex-col gap-2">
        <Bone className="h-4 w-36" />
        <Bone className="h-3 w-24" />
      </div>
      <Bone className="h-4 w-4" />
    </div>

    <ListSection />
    <ListSection />
    <ListSection />
  </div>
);