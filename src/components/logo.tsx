import logoDark from '@/assets/brand/dreamverse-logo-dark.svg';
import logoLight from '@/assets/brand/dreamverse-logo-light.svg';
import logoSymbol from '@/assets/brand/dreamverse-symbol.svg';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/utils';

interface LogoProps {
  variant?: 'full' | 'symbol';
  className?: string;
}

export function Logo({ variant = 'full', className }: LogoProps) {
  const { resolvedTheme } = useTheme();

  const isSymbol = variant === 'symbol';

  const source = isSymbol ? logoSymbol : resolvedTheme === 'dark' ? logoDark : logoLight;

  return (
    <img
      src={source}
      alt="DreamVerse"
      width={isSymbol ? 110 : 322}
      height={isSymbol ? 110 : 70}
      className={cn('h-8 w-auto shrink-0', className)}
    />
  );
}
