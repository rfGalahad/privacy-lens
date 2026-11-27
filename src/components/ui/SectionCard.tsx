import { useId } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { useInView } from '@/hooks/useInView';

type SectionCardProps = {
  title: string;
  /** Optional leading icon shown in the accent color. */
  icon?: LucideIcon;
  /** Optional supporting text under the title. */
  description?: string;
  /** Header right slot: buttons, badges, menus. */
  actions?: ReactNode;
  /** Heading level for the title. Default: h2 */
  as?: 'h2' | 'h3' | 'h4';
  className?: string;
  children: ReactNode;
  enterDelay?: number;
  revealOnScroll?: boolean;
};

export const SectionCard = ({
  title,
  icon: Icon,
  description,
  actions,
  as: Heading = 'h2',
  className = '',
  enterDelay,
  revealOnScroll = false,
  children,
}: SectionCardProps) => {
  
  const headingId = useId();
  const [ref, inView] = useInView<HTMLElement>(revealOnScroll);
  const animated = enterDelay !== undefined;

  return (
    <section
      ref={ref}
      aria-labelledby={headingId}
      data-inview={revealOnScroll && inView ? '' : undefined}
      className={`rounded-md border border-border bg-surface ${animated ? 'enter-row' : ''} ${revealOnScroll ? 'reveal-scope' : ''} ${className}`}
      style={animated ? ({ '--enter-delay': `${enterDelay}ms` } as CSSProperties) : undefined}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span aria-hidden className="flex shrink-0 items-center justify-center text-accent">
              <Icon className="h-5 w-5" />
            </span>
          )}
          <div className="min-w-0">
            <Heading
              id={headingId}
              className="text-lg font-semibold uppercase text-text-primary"
            >
              {title}
            </Heading>
            {description && (
              <p className="mt-0.5 text-xs text-text-secondary">{description}</p>
            )}
          </div>
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
};