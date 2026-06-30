import { vi } from 'vitest';

import {
  ProcessGenerationJobError,
  ProcessGenerationJobUseCase,
} from './process-generation-job.use-case';

describe('ProcessGenerationJobUseCase', () => {
  it('should persist the generated result and complete the job when the pipeline succeeds', async () => {
    const updateStatus = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined);
    const upsert = vi.fn().mockResolvedValue(undefined);
    const useCase = new ProcessGenerationJobUseCase(
      {
        create: vi.fn(),
        findById: vi.fn().mockResolvedValue({
          id: 'song-1',
          sourceUrl: 'https://www.youtube.com/watch?v=abc123def45&title=Wonderwall&artist=Oasis',
          createdAt: new Date('2026-06-29T00:00:00.000Z'),
          updatedAt: new Date('2026-06-29T00:00:00.000Z'),
        }),
        findBySourceUrl: vi.fn(),
      },
      {
        create: vi.fn(),
        findById: vi.fn().mockResolvedValue({
          id: 'job-1',
          songReferenceId: 'song-1',
          status: 'pending',
          failureReason: null,
          completedAt: null,
          createdAt: new Date('2026-06-29T00:00:00.000Z'),
          updatedAt: new Date('2026-06-29T00:00:00.000Z'),
        }),
        updateStatus,
      },
      {
        findByJobId: vi.fn(),
        upsert,
      },
      {
        generateInitialChordSheet: vi.fn().mockResolvedValue({
          content: '[G] [D] [Em] [C]\nWonderwall',
          metadata: {
            title: 'Wonderwall',
            artist: 'Oasis',
            key: 'G',
            capo: 2,
          },
          reviewRequired: false,
        }),
      }
    );

    await expect(useCase.execute('job-1')).resolves.toBeUndefined();

    expect(updateStatus).toHaveBeenNthCalledWith(1, {
      id: 'job-1',
      status: 'processing',
    });
    expect(upsert).toHaveBeenCalledWith({
      generationJobId: 'job-1',
      content: '[G] [D] [Em] [C]\nWonderwall',
      metadata: {
        title: 'Wonderwall',
        artist: 'Oasis',
        key: 'G',
        capo: 2,
      },
    });
    expect(updateStatus).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        id: 'job-1',
        status: 'completed',
      })
    );
  });

  it('should complete with review when the pipeline flags ambiguous metadata', async () => {
    const updateStatus = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined);
    const useCase = new ProcessGenerationJobUseCase(
      {
        create: vi.fn(),
        findById: vi.fn().mockResolvedValue({
          id: 'song-2',
          sourceUrl: 'https://www.youtube.com/watch?v=abc123def45',
          createdAt: new Date('2026-06-29T00:00:00.000Z'),
          updatedAt: new Date('2026-06-29T00:00:00.000Z'),
        }),
        findBySourceUrl: vi.fn(),
      },
      {
        create: vi.fn(),
        findById: vi.fn().mockResolvedValue({
          id: 'job-2',
          songReferenceId: 'song-2',
          status: 'pending',
          failureReason: null,
          completedAt: null,
          createdAt: new Date('2026-06-29T00:00:00.000Z'),
          updatedAt: new Date('2026-06-29T00:00:00.000Z'),
        }),
        updateStatus,
      },
      {
        findByJobId: vi.fn(),
        upsert: vi.fn().mockResolvedValue(undefined),
      },
      {
        generateInitialChordSheet: vi.fn().mockResolvedValue({
          content: '[Am] [F] [C] [G]\nMusica base',
          metadata: {
            title: 'Titulo a confirmar',
            artist: null,
            key: 'Am',
            capo: null,
          },
          reviewRequired: true,
        }),
      }
    );

    await expect(useCase.execute('job-2')).resolves.toBeUndefined();

    expect(updateStatus).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        id: 'job-2',
        status: 'completed_with_review',
      })
    );
  });

  it('should fail the job when the pipeline raises an operational error', async () => {
    const updateStatus = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined);
    const useCase = new ProcessGenerationJobUseCase(
      {
        create: vi.fn(),
        findById: vi.fn().mockResolvedValue({
          id: 'song-3',
          sourceUrl: 'https://www.youtube.com/watch?v=abc123def45&mode=fail',
          createdAt: new Date('2026-06-29T00:00:00.000Z'),
          updatedAt: new Date('2026-06-29T00:00:00.000Z'),
        }),
        findBySourceUrl: vi.fn(),
      },
      {
        create: vi.fn(),
        findById: vi.fn().mockResolvedValue({
          id: 'job-3',
          songReferenceId: 'song-3',
          status: 'pending',
          failureReason: null,
          completedAt: null,
          createdAt: new Date('2026-06-29T00:00:00.000Z'),
          updatedAt: new Date('2026-06-29T00:00:00.000Z'),
        }),
        updateStatus,
      },
      {
        findByJobId: vi.fn(),
        upsert: vi.fn(),
      },
      {
        generateInitialChordSheet: vi
          .fn()
          .mockRejectedValue(new Error('pipeline unavailable')),
      }
    );

    await expect(useCase.execute('job-3')).rejects.toBeInstanceOf(
      ProcessGenerationJobError
    );

    expect(updateStatus).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        id: 'job-3',
        status: 'failed',
        failureReason: 'pipeline unavailable',
      })
    );
  });
});
