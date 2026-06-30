export const confidenceStates = [
  'chordReady',
  'chordReadyWithReview',
  'tabSuggestionUnavailable',
  'regenerationAvailable',
] as const;

export type ConfidenceState = (typeof confidenceStates)[number];

export function isConfidenceState(value: string): value is ConfidenceState {
  return confidenceStates.includes(value as ConfidenceState);
}