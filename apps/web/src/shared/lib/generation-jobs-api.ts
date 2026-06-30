import type {
  ApiSuccessResponse,
  CreateGenerationJobRequest,
  CreateGenerationJobResponse,
  GenerationJobStatusResponse,
} from '@cifraup/contracts';

import { getJson, postJson } from './api-client';

export async function submitGenerationJob(
  sourceUrl: string
): Promise<ApiSuccessResponse<CreateGenerationJobResponse>> {
  const body: CreateGenerationJobRequest = { sourceUrl };
  return postJson<CreateGenerationJobResponse>('/generation-jobs', body);
}

export async function getGenerationJobStatus(
  jobId: string
): Promise<ApiSuccessResponse<GenerationJobStatusResponse>> {
  return getJson<GenerationJobStatusResponse>(`/generation-jobs/${jobId}`);
}
