import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';


//-----------------------------------------------------------
// ITEM GROUP
//-----------------------------------------------------------

const GROUP_VARIANTS = {
  divided: 'flex flex-col divide-y divide-border',
  gap: 'flex flex-col gap-3',
  /** Pairs with Item variant="card" */
  cards: 'flex flex-col gap-3',
} as const;

type ItemGroupProps = ComponentProps<'ul'> & {
  variant?: keyof typeof GROUP_VARIANTS;
};

export const ItemGroup = ({ variant = 'gap', className, ...props }: ItemGroupProps) => (
  <ul data-slot="item-group" className={cn(GROUP_VARIANTS[variant], className)} {...props} />
);

//-----------------------------------------------------------
// ITEM
//-----------------------------------------------------------

const ITEM_VARIANTS = {
  /** Horizontal: indicator | content | actions */
  row: 'flex items-start gap-3',
  /** Horizontal with built-in padding. Use inside a bordered, divided group so dividers reach the edges. */
  padded: 'flex items-center gap-3 px-3 py-3',
  /** Standalone bordered card: indicator | content | actions */
  card: 'flex items-center gap-3 rounded-md border border-border bg-surface px-4 py-3',
  /** Vertical: content, then footer. Use inside a divided group. */
  stacked: 'py-4 first:pt-0 last:pb-0',
  /** Bare, no layout opinions */
  plain: '',
} as const;

const ITEM_HOVER = {
  row: 'hover:opacity-80',
  padded: 'hover:bg-surface-hover',
  card: 'hover:-translate-y-0.5 hover:shadow-sm active:translate-y-0 active:shadow-sm',
  stacked: 'hover:opacity-80',
  plain: 'hover:opacity-80',
} as const;

type ItemProps = ComponentProps<'li'> & {
  variant?: keyof typeof ITEM_VARIANTS;
  /** Enables hover/press animation and a pointer cursor. */
  interactive?: boolean;
};

export const Item = ({ variant = 'row', interactive = false, className, ...props }: ItemProps) => (
  <li
    data-slot="item"
    data-interactive={interactive || undefined}
    className={cn(
      'group/item',
      ITEM_VARIANTS[variant],
      interactive && 'cursor-pointer transition-all duration-200 ease-out',
      interactive && 'motion-reduce:transition-none motion-reduce:hover:transform-none',
      interactive && ITEM_HOVER[variant],
      className,
    )}
    {...props}
  />
);

//-----------------------------------------------------------
// ITEM INDICATOR
//-----------------------------------------------------------

const TONES = {
  muted: 'bg-text-muted',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  accent: 'bg-accent',
} as const;

export type ItemTone = keyof typeof TONES;

const SIZES = {
  sm: 'h-1.5 w-1.5',
  md: 'h-2 w-2',
} as const;

type ItemIndicatorProps = ComponentProps<'span'> & {
  tone?: ItemTone;
  size?: keyof typeof SIZES;
};

export const ItemIndicator = ({ tone = 'muted', size = 'md', className, ...props }: ItemIndicatorProps) => (
  <span
    data-slot="item-indicator"
    aria-hidden
    className={cn(
      'shrink-0 rounded-full transition-transform duration-200',
      'group-data-interactive/item:group-hover/item:scale-125',
      'motion-reduce:transition-none motion-reduce:group-hover/item:scale-100',
      SIZES[size],
      TONES[tone],
      className,
    )}
    {...props}
  />
)

//-----------------------------------------------------------
// ITEM CONTENT
//-----------------------------------------------------------

export const ItemContent = ({ className, ...props }: ComponentProps<'div'>) => (
  <div data-slot="item-content" className={cn('flex min-w-0 flex-1 flex-col gap-1', className)} {...props} />
);

export const ItemTitle = ({ className, ...props }: ComponentProps<'p'>) => (
  <p data-slot="item-title" className={cn('text-sm font-medium text-text-primary', className)} {...props} />
);

export const ItemDescription = ({ className, ...props }: ComponentProps<'p'>) => (
  <p data-slot="item-description" className={cn('text-xs text-text-secondary', className)} {...props} />
);

export const ItemActions = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="item-actions"
    className={cn(
      'flex shrink-0 items-center gap-4 transition-transform duration-200',
      'group-data-interactive/item:group-hover/item:translate-x-0.5',
      'motion-reduce:transition-none motion-reduce:group-hover/item:translate-x-0',
      className,
    )}
    {...props}
  />
);

export const ItemFooter = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="item-footer"
    className={cn('mt-3 flex flex-wrap items-center justify-between gap-2', className)}
    {...props}
  />
);