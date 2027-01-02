import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/config/query-client';
import { ThemeProvider } from './theme-provider';
import type { ReactNode } from 'react';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </ThemeProvider>
  );
}
