import { vi } from 'vitest';
import {
  GenerationJobNotFoundError,
  GetGenerationJobStatusUseCase,
  InvalidGenerationJobIdError,
} from './get-generation-job-status.use-case';

describe('GetGenerationJobStatusUseCase', () => {
  it.each([
    'pending',
    'processing',
    'completed',
    'completed_with_review',
    'failed',
  ] as const)('should preserve the `%s` status in the polling payload', async (status) => {
    const completedAt =
      status === 'completed' || status === 'completed_with_review'
        ? new Date('2026-06-23T00:00:06.000Z')
        : null;
    const failureReason =
      status === 'failed' ? 'pipeline timeout' : null;
    const result =
      status === 'completed' || status === 'completed_with_review'
        ? {
            id: 'result-1',
            generationJobId: '550e8400-e29b-41d4-a716-446655440000',
            content: '[G] [D] [Em] [C]\nHello',
            metadata: {
              title: 'Hello',
              artist: status === 'completed' ? 'Adele' : null,
              key: 'G',
              capo: status === 'completed' ? 2 : null,
            },
            createdAt: new Date('2026-06-23T00:00:00.000Z'),
            updatedAt: new Date('2026-06-23T00:00:00.000Z'),
          }
        : null;
    const useCase = new GetGenerationJobStatusUseCase(
      {
        create: vi.fn(),
        findById: vi.fn().mockResolvedValue({
          id: 'song-1',
          sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          createdAt: new Date('2026-06-23T00:00:00.000Z'),
          updatedAt: new Date('2026-06-23T00:00:00.000Z'),
        }),
        findBySourceUrl: vi.fn(),
      },
      {
        create: vi.fn(),
        findById: vi.fn().mockResolvedValue({
          id: '550e8400-e29b-41d4-a716-446655440000',
          songReferenceId: 'song-1',
          status,
          failureReason,
          completedAt,
          createdAt: new Date('2026-06-23T00:00:00.000Z'),
          updatedAt: new Date('2026-06-23T00:00:00.000Z'),
        }),
        updateStatus: vi.fn(),
      },
      {
        findByJobId: vi.fn().mockResolvedValue(result),
        upsert: vi.fn(),
      }
    );

    await expect(
      useCase.execute('550e8400-e29b-41d4-a716-446655440000')
    ).resolves.toMatchObject({
      jobId: '550e8400-e29b-41d4-a716-446655440000',
      status,
      sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      confidenceState:
        status === 'completed'
          ? 'chordReady'
          : status === 'completed_with_review'
            ? 'chordReadyWithReview'
            : null,
      failureReason,
      result:
        result && {
          content: '[G] [D] [Em] [C]\nHello',
          metadata: result.metadata,
        },
      completedAt: completedAt?.toISOString() ?? null,
    });
  });

  it('should reject malformed job identifiers before touching persistence', async () => {
    const useCase = new GetGenerationJobStatusUseCase(
      {
        create: vi.fn(),
        findById: vi.fn(),
        findBySourceUrl: vi.fn(),
      },
      {
        create: vi.fn(),
        findById: vi.fn(),
        updateStatus: vi.fn(),
      },
      {
        findByJobId: vi.fn(),
        upsert: vi.fn(),
      }
    );

    await expect(useCase.execute('job-1')).rejects.toBeInstanceOf(
      InvalidGenerationJobIdError
    );
  });

  it('should raise not found when the job does not exist', async () => {
    const useCase = new GetGenerationJobStatusUseCase(
      {
        create: vi.fn(),
        findById: vi.fn(),
        findBySourceUrl: vi.fn(),
      },
      {
        create: vi.fn(),
        findById: vi.fn().mockResolvedValue(null),
        updateStatus: vi.fn(),
      },
      {
        findByJobId: vi.fn(),
        upsert: vi.fn(),
      }
    );

    await expect(
      useCase.execute('550e8400-e29b-41d4-a716-446655440000')
    ).rejects.toBeInstanceOf(GenerationJobNotFoundError);
  });
});
