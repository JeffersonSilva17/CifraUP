import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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
    expect(screen.getByText(/^C$/)).toBeTruthy();
    expect(screen.getByText(/Cifra pronta com revisão recomendada/i)).toBeTruthy();
    expect(
      screen.getByText(
        /Você está vendo o conteúdo original gerado e já pode começar a revisar\./i
      )
    ).toBeTruthy();
  });

  it('should expose a secondary confidence panel and keep editing unblocked', () => {
    render(<EditorScreen job={baseJob} onBack={vi.fn()} />);

    const confidencePanel = screen.getByLabelText(/Painel de confiança/i);
    const reviewCallout = screen.getByLabelText(/Orientação de revisão/i);
    const textarea = screen.getByLabelText(/Conteúdo da cifra/i) as HTMLTextAreaElement;

    expect(confidencePanel.textContent).toContain('Revisão recomendada');
    expect(confidencePanel.textContent).toContain('O que revisar primeiro');
    expect(reviewCallout.textContent).toContain(
      'use a cifra como base inicial'
    );
    expect(
      confidencePanel.compareDocumentPosition(textarea) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(textarea.disabled).toBe(false);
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
    expect(screen.getByText(/^Dm$/)).toBeTruthy();
    expect(screen.getByText(/Cifra pronta para edição/i)).toBeTruthy();
  });

  it('should hide the review callout when the confidence state is chordReady', () => {
    render(
      <EditorScreen
        job={{
          ...baseJob,
          status: 'completed',
          confidenceState: 'chordReady',
        }}
        onBack={vi.fn()}
      />
    );

    const confidencePanel = screen.getByLabelText(/Painel de confiança/i);

    expect(confidencePanel.textContent).toContain('Alta confiança');
    expect(screen.queryByLabelText(/Orientação de revisão/i)).toBeNull();
  });

  it('should restore a persisted local draft for the same job', () => {
    window.sessionStorage.setItem(
      'cifraup.editor-draft.job-123',
      JSON.stringify({ content: '[Verse]\nF  G  Em  Am', key: 'F' })
    );

    render(<EditorScreen job={baseJob} onBack={vi.fn()} />);

    const textarea = screen.getByLabelText(/Conteúdo da cifra/i) as HTMLTextAreaElement;

    expect(textarea.value).toBe('[Verse]\nF  G  Em  Am');
    expect(screen.getByText(/^F$/)).toBeTruthy();
    expect(
      screen.getByText(
        /Rascunho local ativo: suas edições atuais são a fonte temporária de verdade\./i
      )
    ).toBeTruthy();
  });

  it('should preserve local draft when the same job payload changes remotely', () => {
    const { rerender } = render(<EditorScreen job={baseJob} onBack={vi.fn()} />);

    const textarea = screen.getByLabelText(/Conteúdo da cifra/i) as HTMLTextAreaElement;

    fireEvent.change(textarea, {
      target: { value: '[Verse]\nDm  A#  C' },
    });

    rerender(
      <EditorScreen
        job={{
          ...baseJob,
          updatedAt: '2026-06-23T00:00:10.000Z',
          result: {
            content: '[Verse]\nE  B  C#m  A',
            metadata: {
              ...baseJob.result.metadata,
              key: 'E',
            },
          },
        }}
        onBack={vi.fn()}
      />
    );

    expect(textarea.value).toBe('[Verse]\nDm  A#  C');
    expect(screen.getByText(/^C$/)).toBeTruthy();
  });

  it('should refresh the draft when the same job receives a new payload and no local draft exists', async () => {
    const { rerender } = render(<EditorScreen job={baseJob} onBack={vi.fn()} />);

    rerender(
      <EditorScreen
        job={{
          ...baseJob,
          updatedAt: '2026-06-23T00:00:10.000Z',
          result: {
            content: '[Verse]\nE  B  C#m  A',
            metadata: {
              ...baseJob.result.metadata,
              key: 'E',
            },
          },
        }}
        onBack={vi.fn()}
      />
    );

    await waitFor(() => {
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe(
        '[Verse]\nE  B  C#m  A'
      );
    });

    expect(screen.getByText(/^E$/)).toBeTruthy();
    expect(
      screen.getByText(
        'Você está vendo o conteúdo original gerado e já pode começar a revisar.',
        { selector: 'p' }
      )
    ).toBeTruthy();
  });

  it('should transpose the current draft and displayed key without leaving the editor', () => {
    render(<EditorScreen job={baseJob} onBack={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /Subir 1 semitom/i }));

    const textarea = screen.getByLabelText(/Conteúdo da cifra/i) as HTMLTextAreaElement;

    expect(textarea.value).toBe('[Verse]\nC#  G#  A#m  F#');
    expect(screen.getByText(/^C#$/)).toBeTruthy();
    expect(screen.getByText(/Tom alterado de C para C#\./i)).toBeTruthy();
  });

  it('should preserve local edits while transposing the current revision', () => {
    render(<EditorScreen job={baseJob} onBack={vi.fn()} />);

    const textarea = screen.getByLabelText(/Conteúdo da cifra/i) as HTMLTextAreaElement;
    fireEvent.change(textarea, {
      target: { value: '[Bridge]\nDm  A  G' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Subir 1 semitom/i }));

    expect(textarea.value).toBe('[Bridge]\nD#m  A#  G#');
    expect(screen.getByText(/^C#$/)).toBeTruthy();
  });

  it('should restore original content and key after tone adjustments', () => {
    render(<EditorScreen job={baseJob} onBack={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /Subir 1 semitom/i }));
    fireEvent.click(screen.getByRole('button', { name: /Restaurar original/i }));

    const textarea = screen.getByLabelText(/Conteúdo da cifra/i) as HTMLTextAreaElement;

    expect(textarea.value).toBe('[Verse]\nC  G  Am  F');
    expect(screen.getByText(/^C$/)).toBeTruthy();
    expect(screen.queryByText(/Tom alterado de/i)).toBeNull();
  });

  it('should show an inline error without discarding edits when transposition cannot be applied', () => {
    render(
      <EditorScreen
        job={{
          ...baseJob,
          result: {
            content: 'letra sem acordes',
            metadata: {
              ...baseJob.result.metadata,
              key: null,
            },
          },
        }}
        onBack={vi.fn()}
      />
    );

    const textarea = screen.getByLabelText(/Conteúdo da cifra/i) as HTMLTextAreaElement;

    fireEvent.change(textarea, {
      target: { value: 'rascunho sem acordes' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Subir 1 semitom/i }));

    expect(textarea.value).toBe('rascunho sem acordes');
    expect(
      screen.getByText(
        /Não foi possível ajustar o tom porque a tonalidade atual não está disponível\. Seu rascunho foi preservado\./i
      )
    ).toBeTruthy();
  });
});
