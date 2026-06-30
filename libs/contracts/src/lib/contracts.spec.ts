import {
  confidenceStates,
  isConfidenceState,
} from './common/confidence-state';
import { generationJobStatusValues } from './generation-jobs/generation-job-status.dto';

describe('contracts', () => {
  it('should expose the main generation job status values used by the API', () => {
    expect(generationJobStatusValues).toEqual([
      'pending',
      'processing',
      'completed',
      'completed_with_review',
      'failed',
    ]);
  });

  it('should expose confidence state values as an explicit product contract', () => {
    expect(confidenceStates).toEqual([
      'chordReady',
      'chordReadyWithReview',
      'tabSuggestionUnavailable',
      'regenerationAvailable',
    ]);
    expect(isConfidenceState('chordReady')).toBe(true);
    expect(isConfidenceState('invalid')).toBe(false);
  });
});