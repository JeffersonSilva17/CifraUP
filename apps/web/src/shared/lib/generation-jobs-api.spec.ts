import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiClientError } from './api-client';
import {
  getGenerationJobStatus,
  submitGenerationJob,
} from './generation-jobs-api';

describe('generation-jobs-api', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should submit generation jobs with the shared contract shape', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          jobId: '550e8400-e29b-41d4-a716-446655440000',
          status: 'pending',
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      submitGenerationJob('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
    ).resolves.toMatchObject({
      data: {
        jobId: '550e8400-e29b-41d4-a716-446655440000',
        status: 'pending',
      },
    });

    expect(fetchMock).toHaveBeenCalledWith(
      '/generation-jobs',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        }),
      })
    );
  });

  it('should load generation job status by jobId', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          jobId: '550e8400-e29b-41d4-a716-446655440000',
          status: 'pending',
          confidenceState: null,
          sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          failureReason: null,
          result: null,
          createdAt: '2026-06-23T00:00:00.000Z',
          updatedAt: '2026-06-23T00:00:00.000Z',
          completedAt: null,
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      getGenerationJobStatus('550e8400-e29b-41d4-a716-446655440000')
    ).resolves.toMatchObject({
      data: {
        jobId: '550e8400-e29b-41d4-a716-446655440000',
        status: 'pending',
      },
    });

    expect(fetchMock).toHaveBeenCalledWith(
      '/generation-jobs/550e8400-e29b-41d4-a716-446655440000',
      expect.objectContaining({
        method: 'GET',
      })
    );
  });

  it('should raise ApiClientError when polling returns an error envelope', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        error: {
          code: 'internal_error',
          message: 'temporary failure',
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      getGenerationJobStatus('550e8400-e29b-41d4-a716-446655440000')
    ).rejects.toBeInstanceOf(ApiClientError);
  });
});
