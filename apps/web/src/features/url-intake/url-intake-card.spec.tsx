import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { UrlIntakeCard } from './url-intake-card';

describe('UrlIntakeCard', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should compose the intake bar with product copy', () => {
    render(<UrlIntakeCard />);

    expect(screen.getByLabelText(/URL do YouTube/i)).toBeTruthy();
    expect(
      screen.getByText(/Cole a URL de um v\u00eddeo do YouTube/i)
    ).toBeTruthy();
  });

  it('should render the processing status strip after the job is created', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            jobId: '550e8400-e29b-41d4-a716-446655440000',
            status: 'pending',
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            jobId: '550e8400-e29b-41d4-a716-446655440000',
            status: 'pending',
            confidenceState: null,
            sourceUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            failureReason: null,
            result: null,
            createdAt: '2026-06-23T00:00:00.000Z',
            updatedAt: '2026-06-23T00:00:00.000Z',
            completedAt: null,
          },
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    render(<UrlIntakeCard />);

    fireEvent.change(screen.getByLabelText(/URL do YouTube/i), {
      target: { value: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Gerar cifra/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    expect(
      await screen.findByText(/Preparando sua gera\u00e7\u00e3o/i)
    ).toBeTruthy();
    expect(
      screen.getByText(/Job 550e8400-e29b-41d4-a716-446655440000/i)
    ).toBeTruthy();
  });
});
