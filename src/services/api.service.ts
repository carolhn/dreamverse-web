import { env } from '@/config/env';

type ApiRequestOptions = RequestInit & {
  accessToken?: string;
};

export class ApiError extends Error {
  public readonly statusCode: number | null;
  public readonly code: string;

  constructor(message: string, statusCode: number | null, code: string, options?: ErrorOptions) {
    super(message, options);

    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

async function parseApiError(response: Response): Promise<ApiError> {
  const data: unknown = await response.json().catch(() => null);

  if (
    typeof data === 'object' &&
    data !== null &&
    'error' in data &&
    typeof data.error === 'object' &&
    data.error !== null &&
    'code' in data.error &&
    'message' in data.error &&
    typeof data.error.code === 'string' &&
    typeof data.error.message === 'string'
  ) {
    return new ApiError(data.error.message, response.status, data.error.code);
  }

  return new ApiError('API request failed.', response.status, 'API_REQUEST_FAILED');
}

async function request(path: string, options: ApiRequestOptions = {}): Promise<Response> {
  const { accessToken, ...requestOptions } = options;

  const headers = new Headers(requestOptions.headers);

  if (typeof requestOptions.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const baseUrl = env.VITE_API_BASE_URL.replace(/\/+$/, '');
  const endpoint = path.replace(/^\/+/, '');

  let response: Response;

  try {
    response = await fetch(`${baseUrl}/${endpoint}`, {
      ...requestOptions,
      headers,
    });
  } catch (error) {
    if (requestOptions.signal?.aborted) {
      throw error;
    }

    throw new ApiError('Unable to connect to the API.', null, 'NETWORK_ERROR', {
      cause: error,
    });
  }

  if (!response.ok) {
    throw await parseApiError(response);
  }

  return response;
}

async function requestJson<T>(path: string, options?: ApiRequestOptions): Promise<T> {
  const response = await request(path, options);

  try {
    return (await response.json()) as T;
  } catch (error) {
    throw new ApiError(
      'Unable to read the API response.',
      response.status,
      'INVALID_API_RESPONSE',
      { cause: error },
    );
  }
}

async function requestBlob(path: string, options?: ApiRequestOptions): Promise<Blob> {
  const response = await request(path, options);

  return response.blob();
}

async function requestVoid(path: string, options?: ApiRequestOptions): Promise<void> {
  await request(path, options);
}

export const api = {
  requestJson,
  requestBlob,
  requestVoid,
};
