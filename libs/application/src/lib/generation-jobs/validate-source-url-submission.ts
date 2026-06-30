import {
  isSupportedSourceUrl,
  normalizeSourceUrl,
} from '@cifraup/domain';

export class InvalidSourceUrlError extends Error {
  constructor(
    message = 'sourceUrl must be a valid YouTube URL'
  ) {
    super(message);
    this.name = 'InvalidSourceUrlError';
  }
}

export function validateSourceUrlSubmission(sourceUrl: unknown): string {
  if (typeof sourceUrl !== 'string') {
    throw new InvalidSourceUrlError();
  }

  const normalized = normalizeSourceUrl(sourceUrl);

  if (!isSupportedSourceUrl(normalized)) {
    throw new InvalidSourceUrlError();
  }

  return normalized;
}
