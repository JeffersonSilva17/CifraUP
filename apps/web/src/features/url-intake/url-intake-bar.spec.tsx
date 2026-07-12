import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { UrlIntakeBar } from './url-intake-bar';

describe('UrlIntakeBar', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render the dominant URL field and primary CTA', () => {
    render(<UrlIntakeBar />);

    expect(screen.getByLabelText(/URL do YouTube/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /Gerar cifra/i })).toBeTruthy();
  });

  it('should show inline validation errors without leaving the Home context', async () => {
    render(<UrlIntakeBar />);

    fireEvent.change(screen.getByLabelText(/URL do YouTube/i), {
      target: { value: 'https://google.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Gerar cifra/i }));

    expect(
      await screen.findByText(/N\u00e3o foi poss\u00edvel validar a URL/i)
    ).toBeTruthy();
  });

  it('should ignore stale submit responses after the user edits a new URL', async () => {
    let resolveFetch: (() => void) | undefined;
    const fetchMock = vi.fn().mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFetch = () =>
            resolve({
              ok: false,
              json: async () => ({
                error: {
                  code: 'not_implemented',
                  message:
                    'Generation job submission will be implemented in upcoming stories',
                },
              }),
            });
        })
    );
    vi.stubGlobal('fetch', fetchMock);

    render(<UrlIntakeBar />);

    const input = screen.getByLabelText(/URL do YouTube/i);
    fireEvent.change(input, {
      target: { value: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Gerar cifra/i }));

    fireEvent.change(input, {
      target: { value: 'https://google.com' },
    });
    resolveFetch?.();

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    expect(
      screen.queryByText(/URL válida\. A geração completa será habilitada na próxima etapa\./i)
    ).toBeNull();
  });

  it('should call POST /generation-jobs for valid URLs', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          jobId: '550e8400-e29b-41d4-a716-446655440000',
          status: 'pending',
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<UrlIntakeBar />);

    fireEvent.change(screen.getByLabelText(/URL do YouTube/i), {
      target: { value: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Gerar cifra/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/generation-jobs',
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });
});
