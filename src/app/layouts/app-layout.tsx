import { Outlet } from 'react-router';
import { AppNavigation } from '@/components/navigation/app-navigation';
import { AuroraBackground } from '@/components/visuals/aurora-background';

export function AppLayout() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-background text-foreground">
      <AuroraBackground />

      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        Skip to main content
      </a>

      <AppNavigation />

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12"
      >
        <Outlet />
      </main>
    </div>
  );
}
