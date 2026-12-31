import { http, HttpResponse } from 'msw/http';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/__tests__/mocks/server';
import { env } from '@/config/env';
import { api, ApiError } from '../api.service';

describe('API Service', () => {
  const baseUrl = env.VITE_API_BASE_URL;

  describe('JSON requests', () => {
    it('should retrieve a JSON response', async () => {
      const data = {
        id: 'dream-id',
        title: 'From Fall to Forest',
      };

      server.use(
        http.get(`${baseUrl}/dreams/dream-id`, () => {
          return HttpResponse.json(data);
        }),
      );

      await expect(api.requestJson<typeof data>('/dreams/dream-id')).resolves.toEqual(data);
    });

    it('should send JSON requests with the correct content type', async () => {
      const body = {
        content: 'I dreamed about a beautiful forest.',
      };

      server.use(
        http.post(`${baseUrl}/dreams/interpret`, async ({ request }) => {
          expect(request.headers.get('Content-Type')).toBe('application/json');

          expect(await request.json()).toEqual(body);

          return HttpResponse.json({
            title: 'A beautiful forest',
          });
        }),
      );

      await expect(
        api.requestJson('/dreams/interpret', {
          method: 'POST',
          body: JSON.stringify(body),
        }),
      ).resolves.toEqual({
        title: 'A beautiful forest',
      });
    });

    it('should preserve a custom content type', async () => {
      server.use(
        http.post(`${baseUrl}/test`, ({ request }) => {
          expect(request.headers.get('Content-Type')).toBe('text/plain');

          return HttpResponse.json({
            success: true,
          });
        }),
      );

      await expect(
        api.requestJson('/test', {
          method: 'POST',
          headers: {
            'Content-Type': 'text/plain',
          },
          body: 'Test content',
        }),
      ).resolves.toEqual({
        success: true,
      });
    });

    it('should accept paths without a leading slash', async () => {
      server.use(
        http.get(`${baseUrl}/dreams`, () => {
          return HttpResponse.json([]);
        }),
      );

      await expect(api.requestJson('dreams')).resolves.toEqual([]);
    });

    it('should normalize a base URL with trailing slashes', async () => {
      const originalBaseUrl = env.VITE_API_BASE_URL;

      try {
        env.VITE_API_BASE_URL = `${originalBaseUrl}///`;

        server.use(
          http.get(`${baseUrl}/dreams`, () => {
            return HttpResponse.json([]);
          }),
        );

        await expect(api.requestJson('/dreams')).resolves.toEqual([]);
      } finally {
        env.VITE_API_BASE_URL = originalBaseUrl;
      }
    });
  });

  describe('Authentication', () => {
    it('should include a Bearer access token', async () => {
      server.use(
        http.get(`${baseUrl}/auth/me`, ({ request }) => {
          expect(request.headers.get('Authorization')).toBe('Bearer test-access-token');

          return HttpResponse.json({
            id: 'user-id',
          });
        }),
      );

      await expect(
        api.requestJson('/auth/me', {
          accessToken: 'test-access-token',
        }),
      ).resolves.toEqual({
        id: 'user-id',
      });
    });

    it('should not include an authorization header without a token', async () => {
      server.use(
        http.get(`${baseUrl}/test`, ({ request }) => {
          expect(request.headers.has('Authorization')).toBe(false);

          return HttpResponse.json({
            success: true,
          });
        }),
      );

      await api.requestJson('/test');
    });
  });

  describe('Multipart requests', () => {
    it('should send form data with a multipart content type', async () => {
      const formData = new FormData();

      formData.append('audio', 'test-audio');

      server.use(
        http.post(`${baseUrl}/dreams/transcribe`, async ({ request }) => {
          expect(request.headers.get('Content-Type')).toContain('multipart/form-data; boundary=');

          const body = await request.formData();

          expect(body.get('audio')).toBe('test-audio');

          return HttpResponse.json({
            text: 'I dreamed about a forest.',
          });
        }),
      );

      await expect(
        api.requestJson('/dreams/transcribe', {
          method: 'POST',
          body: formData,
        }),
      ).resolves.toEqual({
        text: 'I dreamed about a forest.',
      });
    });
  });

  describe('Binary responses', () => {
    it('should retrieve a binary response as a Blob', async () => {
      const imageContent = new Uint8Array([1, 2, 3, 4]);

      server.use(
        http.get(`${baseUrl}/dreams/images/drafts/test-id`, () => {
          return new HttpResponse(imageContent, {
            headers: {
              'Content-Type': 'image/jpeg',
            },
          });
        }),
      );

      const result = await api.requestBlob('/dreams/images/drafts/test-id');

      expect(result.type).toBe('image/jpeg');
      expect(result.size).toBe(imageContent.length);
    });
  });

  describe('Empty responses', () => {
    it('should handle HTTP 204 without parsing JSON', async () => {
      server.use(
        http.delete(`${baseUrl}/dreams/dream-id`, () => {
          return new HttpResponse(null, {
            status: 204,
          });
        }),
      );

      await expect(
        api.requestVoid('/dreams/dream-id', {
          method: 'DELETE',
        }),
      ).resolves.toBeUndefined();
    });
  });

  describe('API errors', () => {
    it('should preserve the error returned by the API', async () => {
      server.use(
        http.get(`${baseUrl}/auth/me`, () => {
          return HttpResponse.json(
            {
              error: {
                code: 'UNAUTHORIZED',
                message: 'Authentication is required.',
              },
            },
            {
              status: 401,
            },
          );
        }),
      );

      await expect(api.requestJson('/auth/me')).rejects.toMatchObject({
        name: 'ApiError',
        statusCode: 401,
        code: 'UNAUTHORIZED',
        message: 'Authentication is required.',
      });
    });

    it.each([
      null,
      42,
      {},
      { error: null },
      { error: 'Invalid error' },
      { error: {} },
      { error: { code: 'TEST_ERROR' } },
      { error: { code: 123, message: 'Invalid code' } },
      { error: { code: 'TEST_ERROR', message: 123 } },
    ])('should handle an unexpected error structure: %j', async (body) => {
      server.use(
        http.get(`${baseUrl}/test`, () => {
          return HttpResponse.json(body, {
            status: 500,
          });
        }),
      );

      await expect(api.requestJson('/test')).rejects.toMatchObject({
        name: 'ApiError',
        statusCode: 500,
        code: 'API_REQUEST_FAILED',
        message: 'API request failed.',
      });
    });

    it('should handle non-JSON error responses', async () => {
      server.use(
        http.get(`${baseUrl}/test`, () => {
          return new HttpResponse('Internal server error', {
            status: 500,
          });
        }),
      );

      await expect(api.requestJson('/test')).rejects.toMatchObject({
        statusCode: 500,
        code: 'API_REQUEST_FAILED',
      });
    });

    it('should reject invalid JSON in a successful response', async () => {
      server.use(
        http.get(`${baseUrl}/test`, () => {
          return new HttpResponse('Invalid JSON', {
            status: 200,
          });
        }),
      );

      await expect(api.requestJson('/test')).rejects.toMatchObject({
        statusCode: 200,
        code: 'INVALID_API_RESPONSE',
        message: 'Unable to read the API response.',
      });
    });
  });

  describe('Network errors', () => {
    it('should handle network failures', async () => {
      server.use(
        http.get(`${baseUrl}/test`, () => {
          return HttpResponse.error();
        }),
      );

      await expect(api.requestJson('/test')).rejects.toMatchObject({
        name: 'ApiError',
        statusCode: null,
        code: 'NETWORK_ERROR',
        message: 'Unable to connect to the API.',
      });
    });

    it('should preserve the original abort error', async () => {
      const controller = new AbortController();

      const error = new DOMException('Request aborted.', 'AbortError');

      controller.abort();

      vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(error);

      await expect(
        api.requestJson('/test', {
          signal: controller.signal,
        }),
      ).rejects.toBe(error);
    });
  });

  describe('ApiError', () => {
    it('should expose the error properties and original cause', () => {
      const cause = new Error('Original error');

      const error = new ApiError('Request failed.', 500, 'TEST_ERROR', {
        cause,
      });

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(ApiError);
      expect(error.name).toBe('ApiError');
      expect(error.message).toBe('Request failed.');
      expect(error.statusCode).toBe(500);
      expect(error.code).toBe('TEST_ERROR');
      expect(error.cause).toBe(cause);
    });
  });
});
