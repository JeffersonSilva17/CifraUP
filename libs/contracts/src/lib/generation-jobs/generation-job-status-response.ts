import type { ConfidenceState } from '../common/confidence-state';
import type { GenerationJobStatusDto } from './generation-job-status.dto';
import type { GenerationResultPayload } from './generation-result-payload';

export type GenerationJobStatusResponse = {
  jobId: string;
  status: GenerationJobStatusDto;
  confidenceState: ConfidenceState | null;
  sourceUrl: string;
  failureReason: string | null;
  result: GenerationResultPayload | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
};