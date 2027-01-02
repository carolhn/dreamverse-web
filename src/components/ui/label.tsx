import { cn } from '@/lib/utils';
import type { ComponentProps } from 'react';

export function Label({ className, ...props }: ComponentProps<'label'>) {
  return (
    <label
      data-slot="label"
      className={cn('block text-sm leading-5 font-medium text-foreground', className)}
      {...props}
    />
  );
}
