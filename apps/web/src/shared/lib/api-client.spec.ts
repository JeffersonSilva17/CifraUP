import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiClientError, postJson } from './api-client';

describe('api-client', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should parse API error envelopes', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        headers: {
          get: () => 'application/json',
        },
        json: async () => ({
          error: {
            code: 'validation_error',
            message: 'sourceUrl must be a valid YouTube URL',
          },
        }),
      })
    );

    await expect(postJson('/generation-jobs', { sourceUrl: 'bad' })).rejects.toMatchObject({
      code: 'validation_error',
      message: 'sourceUrl must be a valid YouTube URL',
    } satisfies Partial<ApiClientError>);
  });

  it('should map non-json failures to ApiClientError', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        headers: {
          get: () => 'text/html',
        },
        text: async () => '<html>gateway error</html>',
      })
    );

    await expect(postJson('/generation-jobs', { sourceUrl: 'bad' })).rejects.toMatchObject({
      code: 'internal_error',
      message: 'Unexpected API error response',
    } satisfies Partial<ApiClientError>);
  });
});
