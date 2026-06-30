import type { GenerationJobStatusResponse } from '@cifraup/contracts';

const STORAGE_PREFIX = 'cifraup.editor-job.';

export function persistEditorSession(job: GenerationJobStatusResponse) {
  if (!job.result) {
    return;
  }

  window.sessionStorage.setItem(
    `${STORAGE_PREFIX}${job.jobId}`,
    JSON.stringify(job)
  );
}

export function readEditorSession(jobId: string): GenerationJobStatusResponse | null {
  const rawValue = window.sessionStorage.getItem(`${STORAGE_PREFIX}${jobId}`);

  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue) as GenerationJobStatusResponse;
  } catch {
    return null;
  }
}
