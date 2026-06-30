export type GenerationJobCreatedLog = {
  event: 'generation.job.created';
  jobId: string;
  songReferenceId: string;
  status: string;
  occurredAt: string;
};

export type GenerationJobStatusUpdatedLog = {
  event: 'generation.job.status_updated';
  jobId: string;
  status: string;
  failureReason: string | null;
  occurredAt: string;
};

export class GenerationJobLogger {
  logCreated(input: {
    jobId: string;
    songReferenceId: string;
    status: string;
  }): void {
    const payload: GenerationJobCreatedLog = {
      event: 'generation.job.created',
      jobId: input.jobId,
      songReferenceId: input.songReferenceId,
      status: input.status,
      occurredAt: new Date().toISOString(),
    };

    console.log(JSON.stringify(payload));
  }

  logStatusUpdated(input: {
    jobId: string;
    status: string;
    failureReason?: string | null;
  }): void {
    const payload: GenerationJobStatusUpdatedLog = {
      event: 'generation.job.status_updated',
      jobId: input.jobId,
      status: input.status,
      failureReason: input.failureReason ?? null,
      occurredAt: new Date().toISOString(),
    };

    console.log(JSON.stringify(payload));
  }
}