import { useCallback, useRef, useState } from 'react';
import type { CreateGenerationJobResponse } from '@cifraup/contracts';
import { isSupportedSourceUrl } from '@cifraup/contracts';

import { ApiClientError } from '../../shared/lib/api-client';
import { submitGenerationJob } from '../../shared/lib/generation-jobs-api';

export type UrlIntakeStatus =
  | 'idle'
  | 'typing'
  | 'valid'
  | 'invalid'
  | 'submitting';

const INVALID_URL_MESSAGE =
  'N\u00e3o foi poss\u00edvel validar a URL. Use um link de v\u00eddeo do YouTube.';
const NETWORK_ERROR_MESSAGE =
  'N\u00e3o foi poss\u00edvel conectar ao servidor. Tente novamente.';
const JOB_CREATED_MESSAGE =
  'Gera\u00e7\u00e3o iniciada. Acompanhando o andamento do processamento.';

type UseUrlIntakeOptions = {
  onJobCreated?: (job: CreateGenerationJobResponse) => void;
};

function resolveStatus(value: string): UrlIntakeStatus {
  if (!value.trim()) {
    return 'idle';
  }

  return isSupportedSourceUrl(value) ? 'valid' : 'typing';
}

export function useUrlIntake(options: UseUrlIntakeOptions = {}) {
  const onJobCreated = options.onJobCreated;
  const [value, setValue] = useState('');
  const [status, setStatus] = useState<UrlIntakeStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const latestValueRef = useRef('');
  const requestVersionRef = useRef(0);

  const handleChange = useCallback((nextValue: string) => {
    latestValueRef.current = nextValue;
    requestVersionRef.current += 1;
    setValue(nextValue);
    setErrorMessage(null);
    setInfoMessage(null);
    setStatus(resolveStatus(nextValue));
  }, []);

  const handleSubmit = useCallback(async () => {
    setInfoMessage(null);
    const normalizedValue = value.trim();

    if (!normalizedValue) {
      setStatus('invalid');
      setErrorMessage(INVALID_URL_MESSAGE);
      return;
    }

    if (!isSupportedSourceUrl(normalizedValue)) {
      setStatus('invalid');
      setErrorMessage(INVALID_URL_MESSAGE);
      return;
    }

    const requestVersion = requestVersionRef.current + 1;
    requestVersionRef.current = requestVersion;
    setStatus('submitting');
    setErrorMessage(null);

    try {
      const response = await submitGenerationJob(normalizedValue);

      if (
        requestVersionRef.current !== requestVersion ||
        latestValueRef.current.trim() !== normalizedValue
      ) {
        return;
      }

      setStatus('valid');
      setInfoMessage(JOB_CREATED_MESSAGE);
      onJobCreated?.(response.data);
    } catch (error) {
      if (
        requestVersionRef.current !== requestVersion ||
        latestValueRef.current.trim() !== normalizedValue
      ) {
        return;
      }

      if (error instanceof ApiClientError) {
        if (error.code === 'validation_error') {
          setStatus('invalid');
          setErrorMessage(INVALID_URL_MESSAGE);
          return;
        }
      }

      setStatus('invalid');
      setErrorMessage(NETWORK_ERROR_MESSAGE);
    }
  }, [onJobCreated, value]);

  return {
    value,
    status,
    errorMessage,
    infoMessage,
    handleChange,
    handleSubmit,
  };
}
