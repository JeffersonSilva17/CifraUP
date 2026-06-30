import type {
  CreateGenerationJobResponse,
  GenerationJobStatusDto,
} from '@cifraup/contracts';
import type {
  GenerationJobRepository,
  SongReferenceRepository,
} from '@cifraup/domain';

import type { GenerationJobProcessingDispatcher } from './generation-pipeline.port';
import { validateSourceUrlSubmission } from './validate-source-url-submission';

export class GenerationJobPersistenceError extends Error {
  constructor(message = 'Generation job persistence failed') {
    super(message);
    this.name = 'GenerationJobPersistenceError';
  }
}

export class CreateGenerationJobUseCase {
  constructor(
    private readonly songReferenceRepository: SongReferenceRepository,
    private readonly generationJobRepository: GenerationJobRepository,
    private readonly generationJobProcessingDispatcher: GenerationJobProcessingDispatcher = {
      dispatch: () => undefined,
    }
  ) {}

  async execute(sourceUrl: unknown): Promise<CreateGenerationJobResponse> {
    const normalizedSourceUrl = validateSourceUrlSubmission(sourceUrl);

    try {
      const songReference = await this.getOrCreateSongReference(
        normalizedSourceUrl
      );

      const job = await this.generationJobRepository.create({
        songReferenceId: songReference.id,
        status: 'pending',
      });
      this.generationJobProcessingDispatcher.dispatch(job.id);

      return {
        jobId: job.id,
        status: job.status as GenerationJobStatusDto,
      };
    } catch (error) {
      throw new GenerationJobPersistenceError(
        error instanceof Error ? error.message : undefined
      );
    }
  }

  private async getOrCreateSongReference(sourceUrl: string) {
    const existingSongReference =
      await this.songReferenceRepository.findBySourceUrl(sourceUrl);

    if (existingSongReference) {
      return existingSongReference;
    }

    try {
      return await this.songReferenceRepository.create({
        sourceUrl,
      });
    } catch (error) {
      const reusedSongReference =
        await this.songReferenceRepository.findBySourceUrl(sourceUrl);

      if (reusedSongReference) {
        return reusedSongReference;
      }

      throw error;
    }
  }
}
