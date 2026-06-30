const YOUTUBE_VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;
const URL_SCHEME_PATTERN = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//;
const SUPPORTED_PROTOCOLS = new Set(['http:', 'https:']);

export function normalizeSourceUrl(value: string): string {
  return value.trim();
}

export function extractYoutubeVideoId(sourceUrl: string): string | null {
  const normalized = normalizeSourceUrl(sourceUrl);

  if (!normalized) {
    return null;
  }

  try {
    const hasExplicitScheme = URL_SCHEME_PATTERN.test(normalized);
    const url = new URL(
      hasExplicitScheme ? normalized : `https://${normalized}`
    );

    if (!SUPPORTED_PROTOCOLS.has(url.protocol)) {
      return null;
    }

    const hostname = url.hostname.replace(/^www\./, '').toLowerCase();

    if (hostname === 'youtu.be') {
      const videoId = url.pathname.slice(1).split('/')[0];
      return YOUTUBE_VIDEO_ID_PATTERN.test(videoId) ? videoId : null;
    }

    if (hostname === 'youtube.com' || hostname === 'm.youtube.com') {
      if (url.pathname === '/watch') {
        const videoId = url.searchParams.get('v');
        return videoId && YOUTUBE_VIDEO_ID_PATTERN.test(videoId) ? videoId : null;
      }

      if (url.pathname.startsWith('/shorts/')) {
        const videoId = url.pathname.split('/')[2];
        return videoId && YOUTUBE_VIDEO_ID_PATTERN.test(videoId) ? videoId : null;
      }
    }

    return null;
  } catch {
    return null;
  }
}

export function isSupportedSourceUrl(sourceUrl: string): boolean {
  return extractYoutubeVideoId(sourceUrl) !== null;
}
