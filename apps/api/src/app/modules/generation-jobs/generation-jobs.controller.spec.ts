import {
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateGenerationJobUseCase,
  GenerationJobNotFoundError,
  GenerationJobPersistenceError,
  GenerationJobStatusLookupError,
  GetGenerationJobStatusUseCase,
  InvalidGenerationJobIdError,
  InvalidSourceUrlError,
} from '@cifraup/application';
import { GenerationJobsController } from './generation-jobs.controller';

describe('GenerationJobsController', () => {
  const createGenerationJobUseCase = {
    execute: jest.fn(),
  } as unknown as CreateGenerationJobUseCase;
  const getGenerationJobStatusUseCase = {
    execute: jest.fn(),
  } as unknown as GetGenerationJobStatusUseCase;
  const controller = new GenerationJobsController(
    createGenerationJobUseCase,
    getGenerationJobStatusUseCase
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should reject missing sourceUrl with BadRequestException', async () => {
    jest
      .spyOn(createGenerationJobUseCase, 'execute')
      .mockRejectedValue(new InvalidSourceUrlError());

    await expect(controller.submitGenerationJob({} as never)).rejects.toThrow(
      BadRequestException
    );
  });

  it('should reject invalid source URLs with BadRequestException', async () => {
    jest
      .spyOn(createGenerationJobUseCase, 'execute')
      .mockRejectedValue(new InvalidSourceUrlError());

    await expect(
      controller.submitGenerationJob({
        sourceUrl: null,
      } as never)
    ).rejects.toThrow(BadRequestException);
  });

  it('should return 201 payload when the job is created', async () => {
    jest.spyOn(createGenerationJobUseCase, 'execute').mockResolvedValue({
      jobId: '550e8400-e29b-41d4-a716-446655440000',
      status: 'pending',
    });

    await expect(
      controller.submitGenerationJob({
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      })
    ).resolves.toEqual({
      data: {
        jobId: '550e8400-e29b-41d4-a716-446655440000',
        status: 'pending',
      },
    });
  });

  it('should map persistence failures to internal server error', async () => {
    jest
      .spyOn(createGenerationJobUseCase, 'execute')
      .mockRejectedValue(new GenerationJobPersistenceError());

    await expect(
      controller.submitGenerationJob({
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      })
    ).rejects.toThrow(InternalServerErrorException);
  });

  it.each([
    ['pending', null, null, null, null],
    ['processing', null, null, null, null],
    [
      'completed',
      null,
      '2026-06-23T00:05:00.000Z',
      'chordReady',
      {
        content: '[G] [D] [Em] [C]\nWonderwall',
        metadata: {
          title: 'Wonderwall',
          artist: 'Oasis',
          key: 'G',
          capo: 2,
        },
      },
    ],
    [
      'completed_with_review',
      null,
      '2026-06-23T00:06:00.000Z',
      'chordReadyWithReview',
      {
        content: '[Am] [F] [C] [G]\nTitulo a confirmar',
        metadata: {
          title: 'Titulo a confirmar',
          artist: null,
          key: 'Am',
          capo: null,
        },
      },
    ],
    ['failed', 'upstream timeout', null, null, null],
  ] as const)(
    'should return the polling payload for status %s',
    async (status, failureReason, completedAt, confidenceState, result) => {
      jest.spyOn(getGenerationJobStatusUseCase, 'execute').mockResolvedValue({
        jobId: '550e8400-e29b-41d4-a716-446655440000',
        status,
        confidenceState,
        sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        failureReason,
        result,
        createdAt: '2026-06-23T00:00:00.000Z',
        updatedAt: '2026-06-23T00:00:00.000Z',
        completedAt,
      });

      await expect(
        controller.getGenerationJobStatus('550e8400-e29b-41d4-a716-446655440000')
      ).resolves.toEqual({
        data: {
          jobId: '550e8400-e29b-41d4-a716-446655440000',
          status,
          confidenceState,
          sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          failureReason,
          result,
          createdAt: '2026-06-23T00:00:00.000Z',
          updatedAt: '2026-06-23T00:00:00.000Z',
          completedAt,
        },
      });
    }
  );

  it('should map invalid jobId to BadRequestException', async () => {
    jest
      .spyOn(getGenerationJobStatusUseCase, 'execute')
      .mockRejectedValue(new InvalidGenerationJobIdError());

    await expect(controller.getGenerationJobStatus('job-1')).rejects.toThrow(
      BadRequestException
    );
  });

  it('should map missing job to NotFoundException', async () => {
    jest
      .spyOn(getGenerationJobStatusUseCase, 'execute')
      .mockRejectedValue(new GenerationJobNotFoundError());

    await expect(
      controller.getGenerationJobStatus('550e8400-e29b-41d4-a716-446655440000')
    ).rejects.toThrow(NotFoundException);
  });

  it('should map lookup failure to InternalServerErrorException', async () => {
    jest
      .spyOn(getGenerationJobStatusUseCase, 'execute')
      .mockRejectedValue(new GenerationJobStatusLookupError());

    await expect(
      controller.getGenerationJobStatus('550e8400-e29b-41d4-a716-446655440000')
    ).rejects.toThrow(InternalServerErrorException);
  });
});
