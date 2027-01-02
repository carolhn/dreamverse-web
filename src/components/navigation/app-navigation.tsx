import { Menu, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const navigationItems = [
  {
    label: 'Home',
    to: '/',
  },
  {
    label: 'Dream Box',
    to: '/dream-box',
  },
  {
    label: 'Settings',
    to: '/settings',
  },
] as const;

export function AppNavigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigationId = useId();

  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const navigationRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isMenuOpen) {
      navigationRef.current?.querySelector<HTMLAnchorElement>('a')?.focus();
    }
  }, [isMenuOpen]);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header
      className="relative z-20 mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isMenuOpen) {
          closeMenu();

          menuButtonRef.current?.focus();
        }
      }}
    >
      <div
        className={cn(
          'grid grid-cols-[1fr_auto] items-center gap-x-3',
          'rounded-4xl border border-border bg-card/75',
          'px-4 py-3 shadow-floating backdrop-blur-xl',
          'md:grid-cols-[1fr_auto_1fr] md:px-6',
        )}
      >
        <Link
          to="/"
          onClick={closeMenu}
          className="order-1 w-fit rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Logo className="h-7 sm:h-8" />
        </Link>

        <nav
          id={navigationId}
          aria-label="Main navigation"
          className={cn(
            'order-3 col-span-2 flex-col gap-1',
            'mt-3 border-t border-border pt-3',
            isMenuOpen ? 'flex' : 'hidden',
            'md:order-2 md:col-span-1 md:mt-0 md:flex',
            'md:flex-row md:items-center md:border-0 md:pt-0',
          )}
          ref={navigationRef}
        >
          {navigationItems.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={closeMenu}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 items-center rounded-full px-4',
                  'text-sm font-medium whitespace-nowrap',
                  'transition-colors motion-reduce:transition-none',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="order-2 flex items-center justify-end gap-1 md:order-3">
          <ThemeToggle />

          <Button
            ref={menuButtonRef}
            type="button"
            variant="ghost"
            size="icon"
            className="size-11 rounded-full md:hidden"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls={navigationId}
            onClick={() => setIsMenuOpen((previous) => !previous)}
          >
            {isMenuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
