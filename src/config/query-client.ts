import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/services/api.service';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (!(error instanceof ApiError)) {
          return false;
        }

        return failureCount < 1 && (error.statusCode === null || error.statusCode >= 500);
      },
    },
    mutations: {
      retry: false,
    },
  },
});
