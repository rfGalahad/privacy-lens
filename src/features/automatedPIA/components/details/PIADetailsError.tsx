import type { ReactNode } from "react";

type StateMessageProps = {
  icon: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
  tone?: 'neutral' | 'danger';
};

export const StateMessage = ({ icon, title, description, children, tone = 'neutral' }: StateMessageProps) => (
  <div
    role={tone === 'danger' ? 'alert' : 'status'}
    className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 pt-16 text-center"
  >
    <div
      className={
        tone === 'danger'
          ? 'flex size-14 items-center justify-center rounded-full bg-red-500/10 text-red-500'
          : 'flex size-14 items-center justify-center rounded-full bg-surface-2 text-text-secondary'
      }
    >
      {icon}
    </div>
    <div className="flex flex-col gap-1">
      <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
      <p className="text-sm text-text-secondary">{description}</p>
    </div>
    {children && <div className="flex flex-wrap items-center justify-center gap-3">{children}</div>}
  </div>
);