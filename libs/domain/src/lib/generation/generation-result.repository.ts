import type {
  GenerationResult,
  UpsertGenerationResultInput,
} from './generation-result';

export interface GenerationResultRepository {
  findByJobId(generationJobId: string): Promise<GenerationResult | null>;
  upsert(input: UpsertGenerationResultInput): Promise<GenerationResult>;
}
