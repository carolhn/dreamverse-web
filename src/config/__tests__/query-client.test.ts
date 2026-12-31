import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { ApiError } from '@/services/api.service';
import { queryClient } from '../query-client';

describe('Query Client Configuration', () => {
  function shouldRetry(failureCount: number, error: Error): boolean {
    const retry = queryClient.getDefaultOptions().queries?.retry;

    if (typeof retry !== 'function') {
      throw new Error('Query retry must be configured as a function.');
    }

    return retry(failureCount, error);
  }

  describe('Initialization', () => {
    it('should initialize a QueryClient instance', () => {
      expect(queryClient).toBeInstanceOf(QueryClient);
    });
  });

  describe('Default query options', () => {
    it('should consider query data fresh for 30 seconds', () => {
      expect(queryClient.getDefaultOptions().queries?.staleTime).toBe(30_000);
    });

    it('should disable refetching on window focus', () => {
      expect(queryClient.getDefaultOptions().queries?.refetchOnWindowFocus).toBe(false);
    });

    it('should configure a custom retry function', () => {
      expect(queryClient.getDefaultOptions().queries?.retry).toBeTypeOf('function');
    });
  });

  describe('Network error retry policy', () => {
    it('should retry the first network failure', () => {
      const error = new ApiError('Unable to connect to the API.', null, 'NETWORK_ERROR');

      expect(shouldRetry(0, error)).toBe(true);
    });

    it('should not retry a second network failure', () => {
      const error = new ApiError('Unable to connect to the API.', null, 'NETWORK_ERROR');

      expect(shouldRetry(1, error)).toBe(false);
    });
  });

  describe('Server error retry policy', () => {
    it.each([500, 502, 503, 504])('should retry the first HTTP %i failure', (statusCode) => {
      const error = new ApiError('API request failed.', statusCode, 'API_REQUEST_FAILED');

      expect(shouldRetry(0, error)).toBe(true);
    });

    it.each([500, 502, 503, 504])('should not retry a second HTTP %i failure', (statusCode) => {
      const error = new ApiError('API request failed.', statusCode, 'API_REQUEST_FAILED');

      expect(shouldRetry(1, error)).toBe(false);
    });

    it('should not retry after multiple failures', () => {
      const error = new ApiError('Service unavailable.', 503, 'AI_SERVICE_UNAVAILABLE');

      expect(shouldRetry(2, error)).toBe(false);
    });
  });

  describe('Client error retry policy', () => {
    it.each([400, 401, 403, 404, 408, 409, 422, 429])(
      'should not retry HTTP %i errors',
      (statusCode) => {
        const error = new ApiError('API request failed.', statusCode, 'API_REQUEST_FAILED');

        expect(shouldRetry(0, error)).toBe(false);
      },
    );

    it('should not retry when the AI usage limit is exceeded', () => {
      const error = new ApiError('AI usage limit exceeded.', 429, 'AI_USAGE_LIMIT_EXCEEDED');

      expect(shouldRetry(0, error)).toBe(false);
    });
  });

  describe('Unexpected errors', () => {
    it('should not retry unexpected errors', () => {
      const error = new Error('Unexpected error.');

      expect(shouldRetry(0, error)).toBe(false);
    });

    it('should not retry aborted requests', () => {
      const error = new DOMException('Request aborted.', 'AbortError');

      expect(shouldRetry(0, error)).toBe(false);
    });
  });

  describe('Default mutation options', () => {
    it('should disable automatic mutation retries', () => {
      expect(queryClient.getDefaultOptions().mutations?.retry).toBe(false);
    });
  });
});
