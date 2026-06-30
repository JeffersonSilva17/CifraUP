import { Module } from '@nestjs/common';
import {
  CreateGenerationJobUseCase,
  generationJobProcessingDispatcherToken,
  generationJobRepositoryToken,
  generationPipelineToken,
  generationResultRepositoryToken,
  GetGenerationJobStatusUseCase,
  ProcessGenerationJobUseCase,
  songReferenceRepositoryToken,
} from '@cifraup/application';
import {
  DefaultGenerationPipelineAdapter,
  PrismaPersistenceModule,
} from '@cifraup/infrastructure';
import { GenerationJobsController } from './generation-jobs.controller';

@Module({
  imports: [PrismaPersistenceModule],
  controllers: [GenerationJobsController],
  providers: [
    {
      provide: CreateGenerationJobUseCase,
      useFactory: (
        songReferenceRepository,
        generationJobRepository,
        generationJobProcessingDispatcher
      ) =>
        new CreateGenerationJobUseCase(
          songReferenceRepository,
          generationJobRepository,
          generationJobProcessingDispatcher
        ),
      inject: [
        songReferenceRepositoryToken,
        generationJobRepositoryToken,
        generationJobProcessingDispatcherToken,
      ],
    },
    {
      provide: GetGenerationJobStatusUseCase,
      useFactory: (
        songReferenceRepository,
        generationJobRepository,
        generationResultRepository
      ) =>
        new GetGenerationJobStatusUseCase(
          songReferenceRepository,
          generationJobRepository,
          generationResultRepository
        ),
      inject: [
        songReferenceRepositoryToken,
        generationJobRepositoryToken,
        generationResultRepositoryToken,
      ],
    },
    DefaultGenerationPipelineAdapter,
    {
      provide: generationPipelineToken,
      useExisting: DefaultGenerationPipelineAdapter,
    },
    {
      provide: ProcessGenerationJobUseCase,
      useFactory: (
        songReferenceRepository,
        generationJobRepository,
        generationResultRepository,
        generationPipeline
      ) =>
        new ProcessGenerationJobUseCase(
          songReferenceRepository,
          generationJobRepository,
          generationResultRepository,
          generationPipeline
        ),
      inject: [
        songReferenceRepositoryToken,
        generationJobRepositoryToken,
        generationResultRepositoryToken,
        generationPipelineToken,
      ],
    },
    {
      provide: generationJobProcessingDispatcherToken,
      useFactory: (processGenerationJobUseCase) => ({
        dispatch(jobId: string) {
          setTimeout(() => {
            void processGenerationJobUseCase
              .execute(jobId)
              .catch(() => undefined);
          }, 0);
        },
      }),
      inject: [ProcessGenerationJobUseCase],
    },
  ],
})
export class GenerationJobsModule {}
