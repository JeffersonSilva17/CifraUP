import type { ApiErrorResponse, ApiSuccessResponse } from '@cifraup/contracts';

export class ApiClientError extends Error {
  readonly code: string;
  readonly details?: ApiErrorResponse['error']['details'];

  constructor(error: ApiErrorResponse['error']) {
    super(error.message);
    this.name = 'ApiClientError';
    this.code = error.code;
    this.details = error.details;
  }
}

export function resolveApiBaseUrl(): string {
  return import.meta.env.VITE_API_BASE_URL ?? '';
}

export async function postJson<T>(
  path: string,
  body: unknown
): Promise<ApiSuccessResponse<T>> {
  return sendJson<T>(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

export async function getJson<T>(path: string): Promise<ApiSuccessResponse<T>> {
  return sendJson<T>(path, {
    method: 'GET',
  });
}

function createUnexpectedApiError(): ApiClientError {
  return new ApiClientError({
    code: 'internal_error',
    message: 'Unexpected API error response',
  });
}

async function readPayload<T>(
  response: Response
): Promise<ApiSuccessResponse<T> | ApiErrorResponse | null> {
  const contentType =
    typeof response.headers?.get === 'function'
      ? response.headers.get('content-type') ?? ''
      : '';
  const canReadJson = typeof response.json === 'function';

  if (contentType.includes('application/json') || (!contentType && canReadJson)) {
    return (await response.json()) as ApiSuccessResponse<T> | ApiErrorResponse;
  }

  if (typeof response.text !== 'function') {
    return null;
  }

  const rawBody = await response.text();

  if (!rawBody) {
    return null;
  }

  try {
    return JSON.parse(rawBody) as ApiSuccessResponse<T> | ApiErrorResponse;
  } catch {
    return null;
  }
}

async function sendJson<T>(
  path: string,
  init: RequestInit
): Promise<ApiSuccessResponse<T>> {
  const baseUrl = resolveApiBaseUrl();
  const response = await fetch(`${baseUrl}${path}`, init);
  const payload = await readPayload<T>(response);

  if (!response.ok) {
    if (payload && 'error' in payload) {
      throw new ApiClientError(payload.error);
    }

    throw createUnexpectedApiError();
  }

  if (!payload || 'error' in payload) {
    throw createUnexpectedApiError();
  }

  return payload;
}
