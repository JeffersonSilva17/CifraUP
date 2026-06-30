import { vi } from 'vitest';
import {
  CreateGenerationJobUseCase,
  GenerationJobPersistenceError,
} from './create-generation-job.use-case';

describe('CreateGenerationJobUseCase', () => {
  it('should reuse an existing song reference before creating the job', async () => {
    const dispatch = vi.fn();
    const createSongReference = vi.fn();
    const createGenerationJob = vi.fn().mockResolvedValue({
      id: 'job-1',
      songReferenceId: 'song-1',
      status: 'pending',
      failureReason: null,
      completedAt: null,
      createdAt: new Date('2026-06-23T00:00:00.000Z'),
      updatedAt: new Date('2026-06-23T00:00:00.000Z'),
    });
    const useCase = new CreateGenerationJobUseCase(
      {
        create: createSongReference,
        findById: vi.fn(),
        findBySourceUrl: vi.fn().mockResolvedValue({
          id: 'song-1',
          sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          createdAt: new Date('2026-06-23T00:00:00.000Z'),
          updatedAt: new Date('2026-06-23T00:00:00.000Z'),
        }),
      },
      {
        create: createGenerationJob,
        findById: vi.fn(),
        updateStatus: vi.fn(),
      },
      { dispatch }
    );

    await expect(
      useCase.execute('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
    ).resolves.toEqual({
      jobId: 'job-1',
      status: 'pending',
    });

    expect(createSongReference).not.toHaveBeenCalled();
    expect(createGenerationJob).toHaveBeenCalledWith({
      songReferenceId: 'song-1',
      status: 'pending',
    });
    expect(dispatch).toHaveBeenCalledWith('job-1');
  });

  it('should create a song reference when the source URL is new', async () => {
    const createSongReference = vi.fn().mockResolvedValue({
      id: 'song-2',
      sourceUrl: 'https://youtu.be/dQw4w9WgXcQ',
      createdAt: new Date('2026-06-23T00:00:00.000Z'),
      updatedAt: new Date('2026-06-23T00:00:00.000Z'),
    });
    const dispatch = vi.fn();
    const useCase = new CreateGenerationJobUseCase(
      {
        create: createSongReference,
        findById: vi.fn(),
        findBySourceUrl: vi.fn().mockResolvedValue(null),
      },
      {
        create: vi.fn().mockResolvedValue({
          id: 'job-2',
          songReferenceId: 'song-2',
          status: 'pending',
          failureReason: null,
          completedAt: null,
          createdAt: new Date('2026-06-23T00:00:00.000Z'),
          updatedAt: new Date('2026-06-23T00:00:00.000Z'),
        }),
        findById: vi.fn(),
        updateStatus: vi.fn(),
      },
      { dispatch }
    );

    await useCase.execute('https://youtu.be/dQw4w9WgXcQ');

    expect(createSongReference).toHaveBeenCalledWith({
      sourceUrl: 'https://youtu.be/dQw4w9WgXcQ',
    });
    expect(dispatch).toHaveBeenCalledWith('job-2');
  });

  it('should reuse the song reference created concurrently by another request', async () => {
    const findBySourceUrl = vi
      .fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        id: 'song-3',
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        createdAt: new Date('2026-06-23T00:00:00.000Z'),
        updatedAt: new Date('2026-06-23T00:00:00.000Z'),
      });
    const createGenerationJob = vi.fn().mockResolvedValue({
      id: 'job-3',
      songReferenceId: 'song-3',
      status: 'pending',
      failureReason: null,
      completedAt: null,
      createdAt: new Date('2026-06-23T00:00:00.000Z'),
      updatedAt: new Date('2026-06-23T00:00:00.000Z'),
    });
    const dispatch = vi.fn();
    const useCase = new CreateGenerationJobUseCase(
      {
        create: vi.fn().mockRejectedValue(new Error('duplicate key value')),
        findById: vi.fn(),
        findBySourceUrl,
      },
      {
        create: createGenerationJob,
        findById: vi.fn(),
        updateStatus: vi.fn(),
      },
      { dispatch }
    );

    await expect(
      useCase.execute('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
    ).resolves.toEqual({
      jobId: 'job-3',
      status: 'pending',
    });

    expect(createGenerationJob).toHaveBeenCalledWith({
      songReferenceId: 'song-3',
      status: 'pending',
    });
    expect(dispatch).toHaveBeenCalledWith('job-3');
  });

  it('should keep surfacing persistence failures when no reference can be reused', async () => {
    const useCase = new CreateGenerationJobUseCase(
      {
        create: vi.fn().mockRejectedValue(new Error('database offline')),
        findById: vi.fn(),
        findBySourceUrl: vi.fn().mockResolvedValue(null),
      },
      {
        create: vi.fn(),
        findById: vi.fn(),
        updateStatus: vi.fn(),
      }
    );

    await expect(
      useCase.execute('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
    ).rejects.toBeInstanceOf(GenerationJobPersistenceError);
  });
});
