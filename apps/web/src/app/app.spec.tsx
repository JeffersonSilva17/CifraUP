import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from './app';

describe('App', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should render successfully', () => {
    const { baseElement } = render(<App />);
    expect(baseElement).toBeTruthy();
  });

  it('should render the home portal and intake surface', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', {
        name: /Encontre, gere e refine cifras em um unico fluxo/i,
      })
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', {
        name: /Transforme um video do YouTube em cifra editavel/i,
      })
    ).toBeTruthy();
    expect(screen.getByLabelText(/URL do YouTube/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /Gerar cifra/i })).toBeTruthy();
    expect(
      screen.getByRole('search', {
        name: /Buscar cifras, artistas e playlists/i,
      })
    ).toBeTruthy();
    expect(screen.getByLabelText(/Buscar no portal/i)).toBeTruthy();
    expect(
      screen.getByRole('heading', {
        name: /Quem a comunidade mais procura/i,
      })
    ).toBeTruthy();
  });

  it('should open the editor when the generation job completes with result', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            jobId: 'job-123',
            status: 'pending',
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            jobId: 'job-123',
            status: 'completed_with_review',
            confidenceState: 'chordReadyWithReview',
            sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            failureReason: null,
            result: {
              content: '[Intro]\nC  G  Am  F',
              metadata: {
                title: 'Teste de Cifra',
                artist: 'Banda Exemplo',
                key: 'C',
                capo: 2,
              },
            },
            createdAt: '2026-06-23T00:00:00.000Z',
            updatedAt: '2026-06-23T00:00:06.000Z',
            completedAt: '2026-06-23T00:00:06.000Z',
          },
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    fireEvent.change(screen.getByLabelText(/URL do YouTube/i), {
      target: { value: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Gerar cifra/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Teste de Cifra/i })).toBeTruthy();
    });

    expect(screen.getByDisplayValue(/\[Intro\]/i)).toBeTruthy();
    expect(screen.getByText(/Cifra pronta com revisao recomendada/i)).toBeTruthy();
    expect(window.location.pathname).toBe('/editor');
    expect(window.location.search).toContain('jobId=job-123');
  });

  it('should keep showing progress when the editor route is opened before the result exists', async () => {
    window.history.replaceState(null, '', '/editor?jobId=job-123');

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            jobId: 'job-123',
            status: 'processing',
            confidenceState: null,
            sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            failureReason: null,
            result: null,
            createdAt: '2026-06-23T00:00:00.000Z',
            updatedAt: '2026-06-23T00:00:03.000Z',
            completedAt: null,
          },
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(
      await screen.findByRole('heading', { name: /Acompanhando a entrega da cifra/i })
    ).toBeTruthy();
    expect(screen.getByText(/Gerando sua cifra inicial/i)).toBeTruthy();
  });
});
