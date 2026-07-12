import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiClientError } from '../../shared/lib/api-client';
import { getGenerationJobStatus } from '../../shared/lib/generation-jobs-api';
import { useGenerationJobPolling } from './use-generation-job-polling';

vi.mock('../../shared/lib/generation-jobs-api', () => ({
  getGenerationJobStatus: vi.fn(),
}));

const getGenerationJobStatusMock = vi.mocked(getGenerationJobStatus);

describe('useGenerationJobPolling', () => {
  afterEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  it('should poll until a terminal status is returned', async () => {
    vi.useFakeTimers();
    getGenerationJobStatusMock
      .mockResolvedValueOnce({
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
      })
      .mockResolvedValueOnce({
        data: {
          jobId: '550e8400-e29b-41d4-a716-446655440000',
          status: 'processing',
          confidenceState: null,
          sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          failureReason: null,
          result: null,
          createdAt: '2026-06-23T00:00:00.000Z',
          updatedAt: '2026-06-23T00:00:03.000Z',
          completedAt: null,
        },
      })
      .mockResolvedValueOnce({
        data: {
          jobId: '550e8400-e29b-41d4-a716-446655440000',
          status: 'completed',
          confidenceState: 'chordReady',
          sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          failureReason: null,
          result: {
            content: '[Intro]\nC  G  Am  F',
            metadata: {
              title: 'Teste',
              artist: 'Banda',
              key: 'C',
              capo: 2,
            },
          },
          createdAt: '2026-06-23T00:00:00.000Z',
          updatedAt: '2026-06-23T00:00:06.000Z',
          completedAt: '2026-06-23T00:00:06.000Z',
        },
      });

    const { result } = renderHook(() => useGenerationJobPolling());

    await act(async () => {
      result.current.startTracking({
        jobId: '550e8400-e29b-41d4-a716-446655440000',
        status: 'pending',
      });
      await Promise.resolve();
    });

    expect(getGenerationJobStatusMock).toHaveBeenCalledTimes(1);
    expect(result.current.currentStatus).toBe('pending');
    expect(result.current.job?.sourceUrl).toBe(
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
      await Promise.resolve();
    });

    expect(getGenerationJobStatusMock).toHaveBeenCalledTimes(2);
    expect(result.current.currentStatus).toBe('processing');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
      await Promise.resolve();
    });

    expect(getGenerationJobStatusMock).toHaveBeenCalledTimes(3);
    expect(result.current.currentStatus).toBe('completed');
    expect(result.current.isPolling).toBe(false);
  });

  it('should preserve the jobId and allow retry after polling failure', async () => {
    getGenerationJobStatusMock
      .mockRejectedValueOnce(
        new ApiClientError({
          code: 'internal_error',
          message: 'temporary failure',
        })
      )
      .mockResolvedValueOnce({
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
      });

    const { result } = renderHook(() => useGenerationJobPolling());

    await act(async () => {
      result.current.startTracking({
        jobId: '550e8400-e29b-41d4-a716-446655440000',
        status: 'pending',
      });
      await Promise.resolve();
    });

    expect(result.current.errorMessage).toMatch(
      /N\u00e3o foi poss\u00edvel atualizar/i
    );
    expect(result.current.jobId).toBe('550e8400-e29b-41d4-a716-446655440000');
    expect(result.current.isPolling).toBe(false);

    await act(async () => {
      result.current.retry();
      await Promise.resolve();
    });

    expect(result.current.errorMessage).toBeNull();
    expect(result.current.currentStatus).toBe('pending');
    expect(result.current.isPolling).toBe(true);
  });

  it('should ignore older polling responses that arrive after a newer status', async () => {
    vi.useFakeTimers();
    let resolveStaleResponse: ((value: unknown) => void) | undefined;
    let resolveLatestResponse: ((value: unknown) => void) | undefined;

    getGenerationJobStatusMock
      .mockResolvedValueOnce({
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
      })
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveStaleResponse = resolve;
          })
      )
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveLatestResponse = resolve;
          })
      );

    const { result } = renderHook(() => useGenerationJobPolling());

    await act(async () => {
      result.current.startTracking({
        jobId: '550e8400-e29b-41d4-a716-446655440000',
        status: 'pending',
      });
      await Promise.resolve();
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
      await vi.advanceTimersByTimeAsync(3000);
    });

    await act(async () => {
      resolveLatestResponse?.({
        data: {
          jobId: '550e8400-e29b-41d4-a716-446655440000',
          status: 'completed',
          confidenceState: 'chordReady',
          sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          failureReason: null,
          result: {
            content: '[Intro]\nC  G  Am  F',
            metadata: {
              title: 'Teste',
              artist: 'Banda',
              key: 'C',
              capo: 2,
            },
          },
          createdAt: '2026-06-23T00:00:00.000Z',
          updatedAt: '2026-06-23T00:00:06.000Z',
          completedAt: '2026-06-23T00:00:06.000Z',
        },
      });
      await Promise.resolve();
    });

    expect(result.current.currentStatus).toBe('completed');
    expect(result.current.isPolling).toBe(false);

    await act(async () => {
      resolveStaleResponse?.({
        data: {
          jobId: '550e8400-e29b-41d4-a716-446655440000',
          status: 'processing',
          confidenceState: null,
          sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          failureReason: null,
          result: null,
          createdAt: '2026-06-23T00:00:00.000Z',
          updatedAt: '2026-06-23T00:00:03.000Z',
          completedAt: null,
        },
      });
      await Promise.resolve();
    });

    expect(result.current.currentStatus).toBe('completed');
    expect(result.current.isPolling).toBe(false);
  });

  it('should notify when a completed job delivers the initial result', async () => {
    const onJobReady = vi.fn();

    getGenerationJobStatusMock.mockResolvedValueOnce({
      data: {
        jobId: '550e8400-e29b-41d4-a716-446655440000',
        status: 'completed_with_review',
        confidenceState: 'chordReadyWithReview',
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        failureReason: null,
        result: {
          content: '[Intro]\nC  G  Am  F',
          metadata: {
            title: 'Teste',
            artist: 'Banda',
            key: 'C',
            capo: 2,
          },
        },
        createdAt: '2026-06-23T00:00:00.000Z',
        updatedAt: '2026-06-23T00:00:06.000Z',
        completedAt: '2026-06-23T00:00:06.000Z',
      },
    });

    const { result } = renderHook(() =>
      useGenerationJobPolling({ onJobReady })
    );

    await act(async () => {
      result.current.startTracking({
        jobId: '550e8400-e29b-41d4-a716-446655440000',
        status: 'pending',
      });
      await Promise.resolve();
    });

    expect(onJobReady).toHaveBeenCalledTimes(1);
    expect(onJobReady).toHaveBeenCalledWith(
      expect.objectContaining({
        jobId: '550e8400-e29b-41d4-a716-446655440000',
        status: 'completed_with_review',
      })
    );
  });

  it('should expose a retryable failure when a terminal success arrives without result', async () => {
    getGenerationJobStatusMock.mockResolvedValueOnce({
      data: {
        jobId: '550e8400-e29b-41d4-a716-446655440000',
        status: 'completed',
        confidenceState: 'chordReady',
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        failureReason: null,
        result: null,
        createdAt: '2026-06-23T00:00:00.000Z',
        updatedAt: '2026-06-23T00:00:06.000Z',
        completedAt: '2026-06-23T00:00:06.000Z',
      },
    });

    const { result } = renderHook(() => useGenerationJobPolling());

    await act(async () => {
      result.current.startTracking({
        jobId: '550e8400-e29b-41d4-a716-446655440000',
        status: 'pending',
      });
      await Promise.resolve();
    });

    expect(result.current.currentStatus).toBe('failed');
    expect(result.current.errorMessage).toMatch(
      /ainda n\u00e3o ficou dispon\u00edvel/i
    );
    expect(result.current.isPolling).toBe(false);
  });
});
