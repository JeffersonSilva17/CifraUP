import type { GenerationJobStatus } from './generation-job-status';

export interface GenerationJob {
  id: string;
  songReferenceId: string;
  status: GenerationJobStatus;
  failureReason: string | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateGenerationJobInput {
  songReferenceId: string;
  status?: GenerationJobStatus;
  failureReason?: string | null;
  completedAt?: Date | null;
}

export interface UpdateGenerationJobStatusInput {
  id: string;
  status: GenerationJobStatus;
  failureReason?: string | null;
  completedAt?: Date | null;
}
