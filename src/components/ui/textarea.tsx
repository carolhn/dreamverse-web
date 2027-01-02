import { cn } from '@/lib/utils';
import type { ComponentProps } from 'react';

export function Textarea({ className, rows = 4, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      rows={rows}
      className={cn(
        'min-h-32 w-full min-w-0 resize-y rounded-xl border border-input bg-background px-3 py-3 text-base text-foreground outline-none transition-colors',
        'placeholder:text-muted-foreground',
        'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring',
        'aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive',
        'disabled:cursor-not-allowed disabled:opacity-60',
        'motion-reduce:transition-none',
        'md:text-sm',
        className,
      )}
      {...props}
    />
  );
}
