import type { GenerationJobStatusResponse } from '@cifraup/contracts';

const STORAGE_PREFIX = 'cifraup.editor-job.';

export function persistEditorSession(job: GenerationJobStatusResponse) {
  if (!job.result) {
    return;
  }

  try {
    window.sessionStorage.setItem(
      `${STORAGE_PREFIX}${job.jobId}`,
      JSON.stringify(job)
    );
  } catch {
    // Storage can be unavailable in private mode or restricted environments.
  }
}

export function readEditorSession(jobId: string): GenerationJobStatusResponse | null {
  let rawValue: string | null = null;

  try {
    rawValue = window.sessionStorage.getItem(`${STORAGE_PREFIX}${jobId}`);
  } catch {
    return null;
  }

  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue) as GenerationJobStatusResponse;
  } catch {
    return null;
  }
}
