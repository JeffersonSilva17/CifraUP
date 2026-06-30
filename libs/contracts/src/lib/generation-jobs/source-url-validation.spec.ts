import {
  extractYoutubeVideoId,
  isSupportedSourceUrl,
  normalizeSourceUrl,
} from './source-url-validation';

const supportedSourceUrlFixtures = [
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  'https://youtube.com/watch?v=dQw4w9WgXcQ',
  'https://youtu.be/dQw4w9WgXcQ',
  'youtu.be/dQw4w9WgXcQ',
  'https://www.youtube.com/shorts/dQw4w9WgXcQ',
  '  https://www.youtube.com/watch?v=dQw4w9WgXcQ  ',
];

const unsupportedSourceUrlFixtures = [
  '',
  '   ',
  'not-a-url',
  'https://google.com',
  'https://www.youtube.com',
  'https://www.youtube.com/watch?v=',
  'https://www.youtube.com/watch?v=short',
  'https://youtu.be/',
  'httpx://youtube.com/watch?v=dQw4w9WgXcQ',
];

describe('source-url-validation', () => {
  it('should trim whitespace before validation', () => {
    expect(normalizeSourceUrl('  https://youtu.be/dQw4w9WgXcQ  ')).toBe(
      'https://youtu.be/dQw4w9WgXcQ'
    );
  });

  it.each(supportedSourceUrlFixtures)(
    'should accept supported YouTube URL %s',
    (sourceUrl) => {
      expect(isSupportedSourceUrl(sourceUrl)).toBe(true);
      expect(extractYoutubeVideoId(sourceUrl)).toBe('dQw4w9WgXcQ');
    }
  );

  it.each(unsupportedSourceUrlFixtures)(
    'should reject unsupported source URL %s',
    (sourceUrl) => {
      expect(isSupportedSourceUrl(sourceUrl)).toBe(false);
      expect(extractYoutubeVideoId(sourceUrl)).toBeNull();
    }
  );
});
