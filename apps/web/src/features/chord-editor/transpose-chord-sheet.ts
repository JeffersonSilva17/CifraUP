const SHARP_NOTES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
] as const;

const FLAT_NOTES = [
  'C',
  'Db',
  'D',
  'Eb',
  'E',
  'F',
  'Gb',
  'G',
  'Ab',
  'A',
  'Bb',
  'B',
] as const;

const NOTE_INDEX: Record<string, number> = {
  C: 0,
  'B#': 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  Fb: 4,
  F: 5,
  'E#': 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
  Cb: 11,
};

// MVP contract: transpose only simple chord roots, suffixes and slash chords.
const CHORD_TOKEN_PATTERN =
  /^([A-G](?:#|b)?)([^/\s]*?)(?:\/([A-G](?:#|b)?))?([)\],.;:!?]*)$/;

export type TransposeChordSheetResult =
  | {
      ok: true;
      content: string;
      key: string;
      transposedChordCount: number;
    }
  | {
      ok: false;
      message: string;
    };

function mod12(value: number) {
  return ((value % 12) + 12) % 12;
}

function chooseNoteName(index: number, preferFlats: boolean) {
  return preferFlats ? FLAT_NOTES[index] : SHARP_NOTES[index];
}

function transposeNote(note: string, semitones: number, preferFlats: boolean) {
  const noteIndex = NOTE_INDEX[note];

  if (noteIndex === undefined) {
    return null;
  }

  return chooseNoteName(mod12(noteIndex + semitones), preferFlats);
}

function transposeChordToken(token: string, semitones: number) {
  const match = token.match(CHORD_TOKEN_PATTERN);

  if (!match) {
    return null;
  }

  const [, root, suffix, bassNote, trailingPunctuation] = match;
  const preferFlats = root.includes('b') || Boolean(bassNote?.includes('b'));
  const transposedRoot = transposeNote(root, semitones, preferFlats);

  if (!transposedRoot) {
    return null;
  }

  const transposedBass = bassNote
    ? transposeNote(bassNote, semitones, preferFlats)
    : null;

  if (bassNote && !transposedBass) {
    return null;
  }

  return `${transposedRoot}${suffix}${transposedBass ? `/${transposedBass}` : ''}${trailingPunctuation}`;
}

export function transposeKey(key: string, semitones: number) {
  const trimmedKey = key.trim();
  const match = trimmedKey.match(/^([A-G](?:#|b)?)(.*)$/);

  if (!match) {
    return null;
  }

  const [, root, suffix] = match;
  const transposedRoot = transposeNote(root, semitones, root.includes('b'));

  if (!transposedRoot) {
    return null;
  }

  return `${transposedRoot}${suffix}`;
}

export function transposeChordSheet(
  content: string,
  key: string | null,
  semitones: number
): TransposeChordSheetResult {
  if (!key) {
    return {
      ok: false,
      message:
        'Não foi possível ajustar o tom porque a tonalidade atual não está disponível. Seu rascunho foi preservado.',
    };
  }

  const transposedKey = transposeKey(key, semitones);

  if (!transposedKey) {
    return {
      ok: false,
      message:
        'Não foi possível ajustar o tom porque a tonalidade atual não está disponível. Seu rascunho foi preservado.',
    };
  }

  let transposedChordCount = 0;

  const transposedContent = content
    .split('\n')
    .map((line) =>
      line
        .split(/(\s+)/)
        .map((segment) => {
          const transposedSegment = transposeChordToken(segment, semitones);

          if (!transposedSegment) {
            return segment;
          }

          transposedChordCount += 1;
          return transposedSegment;
        })
        .join('')
    )
    .join('\n');

  if (transposedChordCount === 0) {
    return {
      ok: false,
      message:
        'Não foi possível transpor a cifra atual. Revise os acordes deste trecho e tente novamente. Seu rascunho foi preservado.',
    };
  }

  return {
    ok: true,
    content: transposedContent,
    key: transposedKey,
    transposedChordCount,
  };
}
