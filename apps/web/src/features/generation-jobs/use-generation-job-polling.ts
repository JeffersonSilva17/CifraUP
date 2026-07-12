import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  CreateGenerationJobResponse,
  GenerationJobStatusDto,
  GenerationJobStatusResponse,
} from '@cifraup/contracts';

import { ApiClientError } from '../../shared/lib/api-client';
import { getGenerationJobStatus } from '../../shared/lib/generation-jobs-api';

const POLLING_ERROR_MESSAGE =
  'Não foi possível atualizar o andamento da geração. Tente novamente.';
const FAILED_JOB_MESSAGE =
  'Não foi possível concluir a geração da cifra. Tente novamente.';
const MISSING_RESULT_MESSAGE =
  'A cifra ainda não ficou disponível ao final do processamento. Tente novamente.';
const TERMINAL_STATUSES = new Set<GenerationJobStatusDto>([
  'completed',
  'completed_with_review',
  'failed',
]);
const READY_STATUSES = new Set<GenerationJobStatusDto>([
  'completed',
  'completed_with_review',
]);

type UseGenerationJobPollingOptions = {
  onJobReady?: (job: GenerationJobStatusResponse) => void;
};

export function useGenerationJobPolling(
  options: UseGenerationJobPollingOptions = {}
) {
  const onJobReady = options.onJobReady;
  const [jobId, setJobId] = useState<string | null>(null);
  const [currentStatus, setCurrentStatus] =
    useState<GenerationJobStatusDto | null>(null);
  const [job, setJob] = useState<GenerationJobStatusResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const jobIdRef = useRef<string | null>(null);
  const requestVersionRef = useRef(0);
  const latestRequestIdRef = useRef(0);
  const deliveredReadyJobIdRef = useRef<string | null>(null);

  const fetchStatus = useCallback(
    async (targetJobId: string, requestVersion: number) => {
      const requestId = latestRequestIdRef.current + 1;
      latestRequestIdRef.current = requestId;

      try {
        const response = await getGenerationJobStatus(targetJobId);

        if (
          requestVersionRef.current !== requestVersion ||
          jobIdRef.current !== targetJobId ||
          latestRequestIdRef.current !== requestId
        ) {
          return;
        }

        setJob(response.data);

        if (response.data.status === 'failed') {
          setCurrentStatus('failed');
          setErrorMessage(response.data.failureReason ?? FAILED_JOB_MESSAGE);
          setIsPolling(false);
          return;
        }

        if (READY_STATUSES.has(response.data.status) && !response.data.result) {
          setCurrentStatus('failed');
          setErrorMessage(MISSING_RESULT_MESSAGE);
          setIsPolling(false);
          return;
        }

        setCurrentStatus(response.data.status);
        setErrorMessage(null);

        if (
          READY_STATUSES.has(response.data.status) &&
          response.data.result &&
          deliveredReadyJobIdRef.current !== response.data.jobId
        ) {
          deliveredReadyJobIdRef.current = response.data.jobId;
          onJobReady?.(response.data);
        }

        if (TERMINAL_STATUSES.has(response.data.status)) {
          setIsPolling(false);
        }
      } catch (error) {
        if (
          requestVersionRef.current !== requestVersion ||
          jobIdRef.current !== targetJobId ||
          latestRequestIdRef.current !== requestId
        ) {
          return;
        }

        if (error instanceof ApiClientError) {
          setErrorMessage(POLLING_ERROR_MESSAGE);
          setIsPolling(false);
          return;
        }

        setErrorMessage(POLLING_ERROR_MESSAGE);
        setIsPolling(false);
      }
    },
    [onJobReady]
  );

  const startTracking = useCallback(
    (createdJob: CreateGenerationJobResponse) => {
      const requestVersion = requestVersionRef.current + 1;
      requestVersionRef.current = requestVersion;
      jobIdRef.current = createdJob.jobId;
      setJobId(createdJob.jobId);
      setCurrentStatus(createdJob.status);
      setJob(null);
      setErrorMessage(null);
      setIsPolling(true);
      deliveredReadyJobIdRef.current = null;
      void fetchStatus(createdJob.jobId, requestVersion);
    },
    [fetchStatus]
  );

  const retry = useCallback(() => {
    if (!jobIdRef.current) {
      return;
    }

    const requestVersion = requestVersionRef.current + 1;
    requestVersionRef.current = requestVersion;
    setErrorMessage(null);
    setIsPolling(true);
    deliveredReadyJobIdRef.current = null;
    void fetchStatus(jobIdRef.current, requestVersion);
  }, [fetchStatus]);

  useEffect(() => {
    if (!jobId || !currentStatus || !isPolling) {
      return;
    }

    if (TERMINAL_STATUSES.has(currentStatus)) {
      return;
    }

    const requestVersion = requestVersionRef.current;
    const interval = window.setInterval(() => {
      void fetchStatus(jobId, requestVersion);
    }, 3000);

    return () => {
      window.clearInterval(interval);
    };
  }, [currentStatus, fetchStatus, isPolling, jobId]);

  return {
    jobId,
    currentStatus,
    job,
    errorMessage,
    isPolling,
    startTracking,
    retry,
  };
}
