import type {
  CreateGenerationJobInput,
  GenerationJob,
  UpdateGenerationJobStatusInput,
} from './generation-job';

export interface GenerationJobRepository {
  create(input: CreateGenerationJobInput): Promise<GenerationJob>;
  findById(id: string): Promise<GenerationJob | null>;
  updateStatus(input: UpdateGenerationJobStatusInput): Promise<GenerationJob>;
}
