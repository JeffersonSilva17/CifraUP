import { Injectable } from '@nestjs/common';
import { extractYoutubeVideoId } from '@cifraup/domain';
import type {
  GenerateInitialChordSheetInput,
  GeneratedChordSheetResult,
  GenerationPipelinePort,
} from '@cifraup/application';

const DEFAULT_KEYS = ['C', 'G', 'D', 'A', 'E', 'Am', 'Em', 'Dm'] as const;
const PROGRESSIONS: Record<string, readonly string[]> = {
  C: ['C', 'G', 'Am', 'F'],
  G: ['G', 'D', 'Em', 'C'],
  D: ['D', 'A', 'Bm', 'G'],
  A: ['A', 'E', 'F#m', 'D'],
  E: ['E', 'B', 'C#m', 'A'],
  Am: ['Am', 'F', 'C', 'G'],
  Em: ['Em', 'C', 'G', 'D'],
  Dm: ['Dm', 'Bb', 'F', 'C'],
};

@Injectable()
export class DefaultGenerationPipelineAdapter implements GenerationPipelinePort {
  async generateInitialChordSheet(
    input: GenerateInitialChordSheetInput
  ): Promise<GeneratedChordSheetResult> {
    const url = new URL(input.sourceUrl);

    if (url.searchParams.get('mode') === 'fail') {
      throw new Error('pipeline unavailable');
    }

    const videoId = extractYoutubeVideoId(input.sourceUrl) ?? input.jobId;
    const title = normalizeText(url.searchParams.get('title'));
    const artist = normalizeText(url.searchParams.get('artist'));
    const key = resolveKey(url.searchParams.get('key'), videoId);
    const capo = parseCapo(url.searchParams.get('capo'), videoId);
    const delayMs = parseDelayMs(url.searchParams.get('delayMs'));
    const reviewRequired = !title || !artist;

    if (delayMs > 0) {
      await sleep(delayMs);
    }

    return {
      content: composeChordSheet({
        title: title ?? 'Titulo a confirmar',
        key,
      }),
      metadata: {
        title: title ?? 'Titulo a confirmar',
        artist,
        key,
        capo,
      },
      reviewRequired,
    };
  }
}

function composeChordSheet(input: {
  title: string;
  key: string;
}): string {
  const progression = PROGRESSIONS[input.key] ?? PROGRESSIONS['C'];

  return [
    `${input.title}`,
    '',
    `[${progression[0]}] Quando a musica comeca a tocar`,
    `[${progression[1]}] A primeira base ja aparece no visor`,
    `[${progression[2]}] O usuario ajusta o que precisar`,
    `[${progression[3]}] E segue com uma cifra pronta para revisar`,
  ].join('\n');
}

function deriveKeyFromVideoId(videoId: string): string {
  const total = Array.from(videoId).reduce(
    (sum, character) => sum + character.charCodeAt(0),
    0
  );

  return DEFAULT_KEYS[total % DEFAULT_KEYS.length] ?? 'C';
}

function resolveKey(rawValue: string | null, videoId: string): string {
  const candidate = normalizeText(rawValue);

  if (candidate && candidate in PROGRESSIONS) {
    return candidate;
  }

  return deriveKeyFromVideoId(videoId);
}

function parseCapo(rawValue: string | null, videoId: string): number | null {
  if (!rawValue) {
    const derivedCapo = Array.from(videoId).reduce(
      (sum, character) => sum + character.charCodeAt(0),
      0
    );

    return derivedCapo % 3 === 0 ? null : (derivedCapo % 4) + 1;
  }

  const capo = Number(rawValue);

  if (!Number.isInteger(capo) || capo < 0 || capo > 12) {
    return null;
  }

  return capo;
}

function normalizeText(value: string | null): string | null {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function parseDelayMs(rawValue: string | null): number {
  if (!rawValue) {
    return 0;
  }

  const delayMs = Number(rawValue);

  if (!Number.isInteger(delayMs) || delayMs < 0 || delayMs > 5000) {
    return 0;
  }

  return delayMs;
}

function sleep(delayMs: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}
