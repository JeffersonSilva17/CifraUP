import {
  generationJobStatuses,
  isGenerationJobStatus,
} from './generation/generation-job-status';

describe('domain', () => {
  it('should expose the allowed generation job statuses in domain format', () => {
    expect(generationJobStatuses).toEqual([
      'pending',
      'processing',
      'completed',
      'completed_with_review',
      'failed',
    ]);
  });

  it('should validate generation job statuses without depending on prisma enums', () => {
    expect(isGenerationJobStatus('processing')).toBe(true);
    expect(isGenerationJobStatus('PROCESSING')).toBe(false);
    expect(isGenerationJobStatus('invalid-status')).toBe(false);
  });
});
