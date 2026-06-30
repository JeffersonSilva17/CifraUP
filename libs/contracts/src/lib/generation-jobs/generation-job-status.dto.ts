export const generationJobStatusValues = [
  'pending',
  'processing',
  'completed',
  'completed_with_review',
  'failed',
] as const;

export type GenerationJobStatusDto = (typeof generationJobStatusValues)[number];