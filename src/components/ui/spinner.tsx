import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ComponentProps } from 'react';

type SpinnerProps = Omit<ComponentProps<'span'>, 'children' | 'role' | 'aria-hidden'> & {
  label?: string;
  decorative?: boolean;
};

export function Spinner({
  className,
  label = 'Loading...',
  decorative = false,
  ...props
}: SpinnerProps) {
  return (
    <span
      data-slot="spinner"
      className={cn('inline-flex size-5 shrink-0 items-center justify-center', className)}
      {...props}
      role={decorative ? undefined : 'status'}
      aria-hidden={decorative ? true : undefined}
    >
      <LoaderCircle className="size-full motion-safe:animate-spin" aria-hidden="true" />

      {!decorative && <span className="sr-only">{label}</span>}
    </span>
  );
}
