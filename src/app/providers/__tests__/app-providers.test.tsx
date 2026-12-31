import { useQuery, useQueryClient } from '@tanstack/react-query';
import { render, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { queryClient } from '@/config/query-client';
import { AppProviders } from '../app-providers';

describe('AppProviders', () => {
  afterEach(() => {
    queryClient.clear();
  });

  describe('Rendering', () => {
    it('should render its children', () => {
      render(
        <AppProviders>
          <h1>DreamVerse</h1>
        </AppProviders>,
      );

      expect(screen.getByRole('heading', { name: 'DreamVerse' })).toBeInTheDocument();
    });

    it('should render multiple children', () => {
      render(
        <AppProviders>
          <h1>DreamVerse</h1>
          <p>Every dream has a story.</p>
        </AppProviders>,
      );

      expect(screen.getByRole('heading', { name: 'DreamVerse' })).toBeInTheDocument();

      expect(screen.getByText('Every dream has a story.')).toBeInTheDocument();
    });
  });

  describe('Query Client Context', () => {
    it('should provide the configured QueryClient instance', () => {
      const { result } = renderHook(() => useQueryClient(), {
        wrapper: AppProviders,
      });

      expect(result.current).toBe(queryClient);
    });

    it('should allow descendants to execute queries', async () => {
      const queryKey = ['test-dream'];

      const data = {
        id: 'dream-id',
        title: 'From Fall to Forest',
      };

      const queryFn = vi.fn().mockResolvedValue(data);

      const { result } = renderHook(
        () =>
          useQuery({
            queryKey,
            queryFn,
          }),
        {
          wrapper: AppProviders,
        },
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(data);
      expect(queryFn).toHaveBeenCalledOnce();
      expect(queryClient.getQueryData(queryKey)).toEqual(data);
    });

    it('should provide cached query data to descendants', () => {
      const queryKey = ['cached-dream'];

      const data = {
        id: 'dream-id',
        title: 'A quiet ocean',
      };

      queryClient.setQueryData(queryKey, data);

      const queryFn = vi.fn().mockResolvedValue(data);

      const { result } = renderHook(
        () =>
          useQuery({
            queryKey,
            queryFn,
          }),
        {
          wrapper: AppProviders,
        },
      );

      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data).toEqual(data);
      expect(queryFn).not.toHaveBeenCalled();
    });
  });
});
