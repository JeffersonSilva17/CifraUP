export const generationJobStatuses = [
  'pending',
  'processing',
  'completed',
  'completed_with_review',
  'failed',
] as const;

export type GenerationJobStatus = (typeof generationJobStatuses)[number];

export function isGenerationJobStatus(
  value: string
): value is GenerationJobStatus {
  return generationJobStatuses.includes(value as GenerationJobStatus);
}
