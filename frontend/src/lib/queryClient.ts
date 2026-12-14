import { QueryClient } from '@tanstack/react-query';

/**
 * Global TanStack Query client configuration for API caching and retries.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});
