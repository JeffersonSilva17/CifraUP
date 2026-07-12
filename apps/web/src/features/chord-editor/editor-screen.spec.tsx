import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EditorScreen } from './editor-screen';

const baseJob = {
  jobId: 'job-123',
  status: 'completed_with_review',
  confidenceState: 'chordReadyWithReview' as const,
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

describe('EditorScreen', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it('should keep an editable draft separate from the original payload', () => {
    render(<EditorScreen job={baseJob} onBack={vi.fn()} />);

    const textarea = screen.getByLabelText(/Conteúdo da cifra/i) as HTMLTextAreaElement;
    expect(textarea.value).toBe('[Verse]\nC  G  Am  F');

    fireEvent.change(textarea, {
      target: { value: '[Verse]\nDm  G  C' },
    });

    expect(textarea.value).toBe('[Verse]\nDm  G  C');
    expect(baseJob.result.content).toBe('[Verse]\nC  G  Am  F');
    expect(
      screen.getByText(
        /Rascunho local ativo: suas edições atuais são a fonte temporária de verdade\./i
      )
    ).toBeTruthy();
  });

  it('should restore the original result content on demand', () => {
    render(<EditorScreen job={baseJob} onBack={vi.fn()} />);

    const textarea = screen.getByLabelText(/Conteúdo da cifra/i) as HTMLTextAreaElement;
    fireEvent.change(textarea, {
      target: { value: 'rascunho alterado' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Restaurar original/i }));

    expect(textarea.value).toBe('[Verse]\nC  G  Am  F');
    expect(screen.getByText(/Cifra pronta com revisão recomendada/i)).toBeTruthy();
    expect(
      screen.getByText(
        /Você está vendo o conteúdo original gerado e já pode começar a revisar\./i
      )
    ).toBeTruthy();
  });

  it('should reset the draft when a different job is opened', () => {
    const { rerender } = render(<EditorScreen job={baseJob} onBack={vi.fn()} />);

    const textarea = screen.getByLabelText(/Conteúdo da cifra/i) as HTMLTextAreaElement;

    fireEvent.change(textarea, {
      target: { value: 'rascunho local' },
    });

    rerender(
      <EditorScreen
        job={{
          ...baseJob,
          jobId: 'job-456',
          status: 'completed',
          confidenceState: 'chordReady',
          result: {
            content: '[Intro]\nDm  Bb  F  C',
            metadata: {
              title: 'Outra Cifra',
              artist: 'Outra Banda',
              key: 'Dm',
              capo: 3,
            },
          },
        }}
        onBack={vi.fn()}
      />
    );

    expect(textarea.value).toBe('[Intro]\nDm  Bb  F  C');
    expect(screen.getByText(/Cifra pronta para edição/i)).toBeTruthy();
  });

  it('should restore a persisted local draft for the same job', () => {
    window.sessionStorage.setItem(
      'cifraup.editor-draft.job-123',
      JSON.stringify('[Verse]\nF  G  Em  Am')
    );

    render(<EditorScreen job={baseJob} onBack={vi.fn()} />);

    const textarea = screen.getByLabelText(/Conteúdo da cifra/i) as HTMLTextAreaElement;

    expect(textarea.value).toBe('[Verse]\nF  G  Em  Am');
    expect(
      screen.getByText(
        /Rascunho local ativo: suas edições atuais são a fonte temporária de verdade\./i
      )
    ).toBeTruthy();
  });
});
