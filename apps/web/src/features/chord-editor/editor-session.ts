import type { GenerationJobStatusResponse } from '@cifraup/contracts';

const JOB_STORAGE_PREFIX = 'cifraup.editor-job.';
const DRAFT_STORAGE_PREFIX = 'cifraup.editor-draft.';

export type EditorDraftState = {
  content: string;
  key: string | null;
};

export function persistEditorSession(job: GenerationJobStatusResponse) {
  if (!job.result) {
    return;
  }

  try {
    window.sessionStorage.setItem(
      `${JOB_STORAGE_PREFIX}${job.jobId}`,
      JSON.stringify(job)
    );
  } catch {
    // Storage can be unavailable in private mode or restricted environments.
  }
}

export function readEditorSession(jobId: string): GenerationJobStatusResponse | null {
  try {
    const rawValue = window.sessionStorage.getItem(`${JOB_STORAGE_PREFIX}${jobId}`);

    if (!rawValue) {
      return null;
    }

    return JSON.parse(rawValue) as GenerationJobStatusResponse;
  } catch {
    return null;
  }
}

export function persistEditorDraft(jobId: string, draft: EditorDraftState) {
  try {
    window.sessionStorage.setItem(
      `${DRAFT_STORAGE_PREFIX}${jobId}`,
      JSON.stringify(draft)
    );
  } catch {
    // Storage can be unavailable in private mode or restricted environments.
  }
}

export function readEditorDraft(jobId: string): EditorDraftState | null {
  try {
    const rawValue = window.sessionStorage.getItem(`${DRAFT_STORAGE_PREFIX}${jobId}`);

    if (!rawValue) {
      return null;
    }

    const parsed = JSON.parse(rawValue) as
      | string
      | {
      content?: unknown;
      key?: unknown;
        };

    if (typeof parsed === 'string') {
      return {
        content: parsed,
        key: null,
      };
    }

    if (typeof parsed.content !== 'string') {
      return null;
    }

    return {
      content: parsed.content,
      key: typeof parsed.key === 'string' ? parsed.key : null,
    };
  } catch {
    return null;
  }
}

export function clearEditorDraft(jobId: string) {
  try {
    window.sessionStorage.removeItem(`${DRAFT_STORAGE_PREFIX}${jobId}`);
  } catch {
    // Storage can be unavailable in private mode or restricted environments.
  }
}
