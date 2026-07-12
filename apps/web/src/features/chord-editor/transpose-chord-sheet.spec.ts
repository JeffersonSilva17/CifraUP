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

  it('should fail with a clear message when no supported chord token is found', () => {
    expect(transposeChordSheet('letra sem acordes', 'C', 1)).toEqual({
      ok: false,
      message:
        'Nao foi possivel transpor a cifra atual. Revise os acordes deste trecho e tente novamente.',
    });
  });

  it('should fail when the current key is unavailable or unsupported', () => {
    expect(transposeChordSheet('C  G  Am  F', null, 1)).toEqual({
      ok: false,
      message:
        'Nao foi possivel ajustar o tom porque a tonalidade atual nao esta disponivel.',
    });
    expect(transposeChordSheet('C  G  Am  F', 'H', 1)).toEqual({
      ok: false,
      message:
        'Nao foi possivel ajustar o tom porque a tonalidade atual nao esta disponivel.',
    });
  });
});

describe('transposeKey', () => {
  it('should preserve minor suffixes on key changes', () => {
    expect(transposeKey('Dm', 2)).toBe('Em');
    expect(transposeKey('Bb', -2)).toBe('Ab');
  });
});
