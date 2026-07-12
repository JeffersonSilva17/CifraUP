import { describe, expect, it } from 'vitest';

import { transposeChordSheet, transposeKey } from './transpose-chord-sheet';

describe('transposeChordSheet', () => {
  it('should transpose chord symbols and the displayed key by semitone', () => {
    expect(
      transposeChordSheet('[Verse]\nC  G/B  Am7  F', 'C', 2)
    ).toEqual({
      ok: true,
      content: '[Verse]\nD  A/C#  Bm7  G',
      key: 'D',
      transposedChordCount: 4,
    });
  });

  it('should preserve textual structure while transposing supported chord tokens', () => {
    expect(
      transposeChordSheet('Intro:\nC  G\nletra solta\nAm  F', 'C', -2)
    ).toEqual({
      ok: true,
      content: 'Intro:\nA#  F\nletra solta\nGm  D#',
      key: 'A#',
      transposedChordCount: 4,
    });
  });

  it('should handle semitone wraps on supported notes', () => {
    expect(transposeChordSheet('B  E', 'B', 1)).toEqual({
      ok: true,
      content: 'C  F',
      key: 'C',
      transposedChordCount: 2,
    });
  });

  it('should preserve slash chord bass movement consistently', () => {
    expect(transposeChordSheet('G/B  D/F#', 'G', 1)).toEqual({
      ok: true,
      content: 'G#/C  D#/G',
      key: 'G#',
      transposedChordCount: 2,
    });
  });

  it('should be reversible for supported content', () => {
    const up = transposeChordSheet('[Verse]\nA  E/G#  F#m  D', 'A', 1);

    expect(up.ok).toBe(true);

    if (!up.ok) {
      throw new Error('expected transposition up to succeed');
    }

    expect(transposeChordSheet(up.content, up.key, -1)).toEqual({
      ok: true,
      content: '[Verse]\nA  E/G#  F#m  D',
      key: 'A',
      transposedChordCount: 4,
    });
  });

  it('should fail with a clear message when no supported chord token is found', () => {
    expect(transposeChordSheet('letra sem acordes', 'C', 1)).toEqual({
      ok: false,
      message:
        'Não foi possível transpor a cifra atual. Revise os acordes deste trecho e tente novamente. Seu rascunho foi preservado.',
    });
  });

  it('should fail when the current key is unavailable or unsupported', () => {
    expect(transposeChordSheet('C  G  Am  F', null, 1)).toEqual({
      ok: false,
      message:
        'Não foi possível ajustar o tom porque a tonalidade atual não está disponível. Seu rascunho foi preservado.',
    });
    expect(transposeChordSheet('C  G  Am  F', 'H', 1)).toEqual({
      ok: false,
      message:
        'Não foi possível ajustar o tom porque a tonalidade atual não está disponível. Seu rascunho foi preservado.',
    });
  });
});

describe('transposeKey', () => {
  it('should preserve minor suffixes on key changes', () => {
    expect(transposeKey('Dm', 2)).toBe('Em');
    expect(transposeKey('Bb', -2)).toBe('Ab');
  });

  it('should wrap supported notes at scale boundaries', () => {
    expect(transposeKey('B', 1)).toBe('C');
    expect(transposeKey('E', 1)).toBe('F');
  });
});
