import type {
  GenerationJobStatus,
  GenerationJobRepository,
  GenerationResultRepository,
  SongReferenceRepository,
} from '@cifraup/domain';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type ApplicationConfidenceState =
  | 'chordReady'
  | 'chordReadyWithReview'
  | null;

type GetGenerationJobStatusResult = {
  jobId: string;
  status: GenerationJobStatus;
  confidenceState: ApplicationConfidenceState;
  sourceUrl: string;
  failureReason: string | null;
  result: {
    content: string;
    metadata: {
      title: string | null;
      artist: string | null;
      key: string | null;
      capo: number | null;
    };
  } | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
};

export class InvalidGenerationJobIdError extends Error {
  constructor(message = 'jobId must be a valid UUID') {
    super(message);
    this.name = 'InvalidGenerationJobIdError';
  }
}

export class GenerationJobNotFoundError extends Error {
  constructor(message = 'Generation job not found') {
    super(message);
    this.name = 'GenerationJobNotFoundError';
  }
}

export class GenerationJobStatusLookupError extends Error {
  constructor(message = 'Generation job status lookup failed') {
    super(message);
    this.name = 'GenerationJobStatusLookupError';
  }
}

export class GetGenerationJobStatusUseCase {
  constructor(
    private readonly songReferenceRepository: SongReferenceRepository,
    private readonly generationJobRepository: GenerationJobRepository,
    private readonly generationResultRepository: GenerationResultRepository
  ) {}

  async execute(jobId: string): Promise<GetGenerationJobStatusResult> {
    if (!UUID_PATTERN.test(jobId)) {
      throw new InvalidGenerationJobIdError();
    }

    try {
      const job = await this.generationJobRepository.findById(jobId);

      if (!job) {
        throw new GenerationJobNotFoundError();
      }

      const songReference = await this.songReferenceRepository.findById(
        job.songReferenceId
      );

      const generationResult =
        await this.generationResultRepository.findByJobId(job.id);

      if (!songReference) {
        throw new GenerationJobStatusLookupError(
          'Song reference linked to generation job was not found'
        );
      }

      return {
        jobId: job.id,
        status: job.status,
        confidenceState: resolveConfidenceState(job.status),
        sourceUrl: songReference.sourceUrl,
        failureReason: job.failureReason,
        result: generationResult
          ? {
              content: generationResult.content,
              metadata: generationResult.metadata,
            }
          : null,
        createdAt: job.createdAt.toISOString(),
        updatedAt: job.updatedAt.toISOString(),
        completedAt: job.completedAt?.toISOString() ?? null,
      };
    } catch (error) {
      if (
        error instanceof InvalidGenerationJobIdError ||
        error instanceof GenerationJobNotFoundError ||
        error instanceof GenerationJobStatusLookupError
      ) {
        throw error;
      }

      throw new GenerationJobStatusLookupError(
        error instanceof Error ? error.message : undefined
      );
    }
  }
}

function resolveConfidenceState(
  status: GenerationJobStatus
): ApplicationConfidenceState {
  if (status === 'completed') {
    return 'chordReady';
  }

  if (status === 'completed_with_review') {
    return 'chordReadyWithReview';
  }

  return null;
}
