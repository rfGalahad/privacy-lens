import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';

export const Skeleton = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot="skeleton"
    aria-hidden="true"
    className={cn(
      'animate-pulse rounded-md bg-surface-2 motion-reduce:animate-none',
      className
    )}
    {...props}
  />
);