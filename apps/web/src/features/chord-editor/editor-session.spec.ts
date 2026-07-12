import { describe, expect, it, vi } from 'vitest';

import {
  clearEditorDraft,
  persistEditorDraft,
  persistEditorSession,
  readEditorDraft,
  readEditorSession,
} from './editor-session';

const baseJob = {
  jobId: 'job-123',
  status: 'completed',
  confidenceState: 'chordReady' as const,
  sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  failureReason: null,
  result: {
    content: '[Verse]\nC  G  Am  F',
    metadata: {
      title: 'Teste de Cifra',
      artist: 'Banda Exemplo',
      key: 'C',
      capo: 1,
    },
  },
  createdAt: '2026-06-23T00:00:00.000Z',
  updatedAt: '2026-06-23T00:00:06.000Z',
  completedAt: '2026-06-23T00:00:06.000Z',
};

describe('editor-session', () => {
  it('should persist and restore the original job payload separately from the draft', () => {
    persistEditorSession(baseJob);
    persistEditorDraft(baseJob.jobId, {
      content: '[Verse]\nDm  G  C',
      key: 'D',
    });

    expect(readEditorSession(baseJob.jobId)).toEqual(baseJob);
    expect(readEditorDraft(baseJob.jobId)).toEqual({
      content: '[Verse]\nDm  G  C',
      key: 'D',
    });
  });

  it('should clear the stored draft without removing the original job payload', () => {
    persistEditorSession(baseJob);
    persistEditorDraft(baseJob.jobId, {
      content: 'rascunho local',
      key: 'C',
    });

    clearEditorDraft(baseJob.jobId);

    expect(readEditorDraft(baseJob.jobId)).toBeNull();
    expect(readEditorSession(baseJob.jobId)).toEqual(baseJob);
  });

  it('should restore legacy string drafts saved before key support existed', () => {
    window.sessionStorage.setItem(
      'cifraup.editor-draft.job-123',
      JSON.stringify('[Verse]\nDm  G  C')
    );

    expect(readEditorDraft(baseJob.jobId)).toEqual({
      content: '[Verse]\nDm  G  C',
      key: null,
    });
  });

  it('should tolerate unavailable sessionStorage', () => {
    const setItem = vi.fn(() => {
      throw new Error('storage blocked');
    });
    const getItem = vi.fn(() => {
      throw new Error('storage blocked');
    });
    const removeItem = vi.fn(() => {
      throw new Error('storage blocked');
    });

    vi.stubGlobal('window', {
      sessionStorage: {
        setItem,
        getItem,
        removeItem,
      },
    });

    expect(() => persistEditorSession(baseJob)).not.toThrow();
    expect(() =>
      persistEditorDraft(baseJob.jobId, { content: 'rascunho', key: 'C' })
    ).not.toThrow();
    expect(() => clearEditorDraft(baseJob.jobId)).not.toThrow();
    expect(readEditorSession(baseJob.jobId)).toBeNull();
    expect(readEditorDraft(baseJob.jobId)).toBeNull();
  });
});
