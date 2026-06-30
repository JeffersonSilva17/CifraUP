import type { GenerationJobStatusDto } from './generation-job-status.dto';

export type CreateGenerationJobResponse = {
  jobId: string;
  status: GenerationJobStatusDto;
};