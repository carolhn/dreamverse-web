import { Link, Outlet } from 'react-router';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { AuroraBackground } from '@/components/visuals/aurora-background';
import { DreamSphere } from '@/components/visuals/dream-sphere';

export function AuthLayout() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-background text-foreground">
      <AuroraBackground />

      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-4 pt-4 sm:px-6 sm:pt-6">
        <Link
          to="/"
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Logo className="h-7 sm:h-8" />
        </Link>

        <ThemeToggle />
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 content-center items-center gap-6 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-12">
        <div className="flex items-center justify-center">
          <DreamSphere className="max-w-28 sm:max-w-44 lg:max-w-md" />
        </div>

        <div className="mx-auto w-full max-w-md">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
