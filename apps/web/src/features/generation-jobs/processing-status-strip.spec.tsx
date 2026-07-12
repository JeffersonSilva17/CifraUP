import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

import { ProcessingStatusStrip } from './processing-status-strip';

describe('ProcessingStatusStrip', () => {
  it('should render the current job status copy', () => {
    render(
      <ProcessingStatusStrip
        canRetry={false}
        errorMessage={null}
        jobId="job-1"
        onRetry={() => undefined}
        status="pending"
      />
    );

    expect(screen.getByText(/Preparando sua gera\u00e7\u00e3o/i)).toBeTruthy();
    expect(screen.getByText(/Job job-1/i)).toBeTruthy();
  });

  it('should expose retry when polling fails', () => {
    const onRetry = vi.fn();

    render(
      <ProcessingStatusStrip
        canRetry
        errorMessage={null}
        jobId="job-1"
        onRetry={onRetry}
        status="failed"
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Tentar novamente/i }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
