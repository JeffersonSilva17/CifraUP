import {
  InvalidSourceUrlError,
  validateSourceUrlSubmission,
} from './validate-source-url-submission';

describe('validateSourceUrlSubmission', () => {
  it('should return normalized URL for supported YouTube links', () => {
    expect(
      validateSourceUrlSubmission('  https://www.youtube.com/watch?v=dQw4w9WgXcQ  ')
    ).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  });

  it('should throw InvalidSourceUrlError for unsupported URLs', () => {
    expect(() => validateSourceUrlSubmission('https://google.com')).toThrow(
      InvalidSourceUrlError
    );
  });
});