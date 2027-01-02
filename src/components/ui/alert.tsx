import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ComponentProps } from 'react';

const ALERT_VARIANTS = {
  info: {
    icon: Info,
    className: 'border-info/30 bg-info/10 text-info',
  },
  success: {
    icon: CircleCheck,
    className: 'border-success/30 bg-success/10 text-success',
  },
  warning: {
    icon: TriangleAlert,
    className: 'border-warning/30 bg-warning/10 text-warning',
  },
  destructive: {
    icon: CircleAlert,
    className: 'border-destructive/30 bg-destructive/10 text-destructive',
  },
} as const;

type AlertVariant = keyof typeof ALERT_VARIANTS;

type AlertProps = ComponentProps<'div'> & {
  variant?: AlertVariant;
};

export function Alert({
  variant = 'info',
  role = variant === 'destructive' ? 'alert' : 'status',
  className,
  children,
  ...props
}: AlertProps) {
  const { icon: Icon, className: variantClassName } = ALERT_VARIANTS[variant];

  return (
    <div
      role={role}
      data-slot="alert"
      className={cn(
        'flex w-full items-start gap-3 rounded-xl border p-4',
        variantClassName,
        className,
      )}
      {...props}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

      <div className="min-w-0 flex-1 space-y-1">{children}</div>
    </div>
  );
}

export function AlertTitle({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p data-slot="alert-title" className={cn('text-sm font-semibold', className)} {...props} />
  );
}

export function AlertDescription({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-description"
      className={cn('text-sm leading-relaxed text-foreground', className)}
      {...props}
    />
  );
}
