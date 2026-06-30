import type { GenerationResultMetadata } from '@cifraup/domain';

export type GeneratedChordSheetResult = {
  content: string;
  metadata: GenerationResultMetadata;
  reviewRequired: boolean;
};

export type GenerateInitialChordSheetInput = {
  jobId: string;
  sourceUrl: string;
};

export interface GenerationPipelinePort {
  generateInitialChordSheet(
    input: GenerateInitialChordSheetInput
  ): Promise<GeneratedChordSheetResult>;
}

export interface GenerationJobProcessingDispatcher {
  dispatch(jobId: string): void;
}
