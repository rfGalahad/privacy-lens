import type { LucideIcon } from "lucide-react";

export interface SectionHeaderProps {
  icon: LucideIcon;
  title: string;
  step?: { current: number; total: number };
  className?: string;
}

export const SectionHeader = ({
  icon: Icon,
  title,
  step,
  className = "",
}: SectionHeaderProps) => {
  return (
    <div
      className={`flex items-center justify-between gap-4 border-b border-border px-5 py-4 ${className}`}
    >
      {/* Left: icon + title */}
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface text-accent ring-1 ring-inset ring-accent/20">
          <Icon className="size-5" strokeWidth={1.9} aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <h2 className="truncate text-xl font-bold leading-tight text-text-primary">
            {title}
          </h2>
        </div>
      </div>

      {/* Right: step indicator */}
      {step && (
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-text-muted">
            Step{" "}
            <span className="text-text-primary">{step.current}</span>
            {" / "}
            {step.total}
          </span>
        </div>
      )}
    </div>
  );
}

export default SectionHeader;