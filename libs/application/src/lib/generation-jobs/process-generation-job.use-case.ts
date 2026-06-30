import type {
  GenerationJobRepository,
  GenerationResultRepository,
  SongReferenceRepository,
} from '@cifraup/domain';

import type { GenerationPipelinePort } from './generation-pipeline.port';

export class ProcessGenerationJobError extends Error {
  constructor(message = 'Generation job processing failed') {
    super(message);
    this.name = 'ProcessGenerationJobError';
  }
}

export class ProcessGenerationJobUseCase {
  constructor(
    private readonly songReferenceRepository: SongReferenceRepository,
    private readonly generationJobRepository: GenerationJobRepository,
    private readonly generationResultRepository: GenerationResultRepository,
    private readonly generationPipeline: GenerationPipelinePort
  ) {}

  async execute(jobId: string): Promise<void> {
    const job = await this.generationJobRepository.findById(jobId);

    if (!job) {
      throw new ProcessGenerationJobError('Generation job not found');
    }

    const songReference = await this.songReferenceRepository.findById(
      job.songReferenceId
    );

    if (!songReference) {
      throw new ProcessGenerationJobError(
        'Song reference linked to generation job was not found'
      );
    }

    await this.generationJobRepository.updateStatus({
      id: job.id,
      status: 'processing',
    });

    try {
      const generated = await this.generationPipeline.generateInitialChordSheet({
        jobId: job.id,
        sourceUrl: songReference.sourceUrl,
      });

      await this.generationResultRepository.upsert({
        generationJobId: job.id,
        content: generated.content,
        metadata: generated.metadata,
      });

      await this.generationJobRepository.updateStatus({
        id: job.id,
        status: generated.reviewRequired
          ? 'completed_with_review'
          : 'completed',
        completedAt: new Date(),
      });
    } catch (error) {
      await this.generationJobRepository.updateStatus({
        id: job.id,
        status: 'failed',
        failureReason:
          error instanceof Error ? error.message : 'Generation pipeline failed',
      });

      throw new ProcessGenerationJobError(
        error instanceof Error ? error.message : undefined
      );
    }
  }
}
