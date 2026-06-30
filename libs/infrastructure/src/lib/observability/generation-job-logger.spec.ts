import { GenerationJobLogger } from './generation-job-logger';

describe('GenerationJobLogger', () => {
  it('should emit structured logs when a generation job is created', () => {
    const logger = new GenerationJobLogger();
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);

    logger.logCreated({
      jobId: 'job-1',
      songReferenceId: 'song-1',
      status: 'pending',
    });

    expect(logSpy).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(logSpy.mock.calls[0][0]))).toMatchObject({
      event: 'generation.job.created',
      jobId: 'job-1',
      songReferenceId: 'song-1',
      status: 'pending',
    });

    logSpy.mockRestore();
  });

  it('should emit structured logs with failureReason when job status changes', () => {
    const logger = new GenerationJobLogger();
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);

    logger.logStatusUpdated({
      jobId: 'job-1',
      status: 'failed',
      failureReason: 'pipeline unavailable',
    });

    expect(JSON.parse(String(logSpy.mock.calls[0][0]))).toMatchObject({
      event: 'generation.job.status_updated',
      jobId: 'job-1',
      status: 'failed',
      failureReason: 'pipeline unavailable',
    });

    logSpy.mockRestore();
  });
});