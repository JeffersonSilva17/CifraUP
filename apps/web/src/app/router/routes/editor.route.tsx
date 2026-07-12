import { useEffect, useMemo, useState } from 'react';
import type {
  GenerationJobStatusDto,
  GenerationJobStatusResponse,
} from '@cifraup/contracts';

import { EditorScreen } from '../../../features/chord-editor/editor-screen';
import {
  persistEditorSession,
  readEditorSession,
} from '../../../features/chord-editor/editor-session';
import { ProcessingStatusStrip } from '../../../features/generation-jobs/processing-status-strip';
import { getGenerationJobStatus } from '../../../shared/lib/generation-jobs-api';
import { useRouter } from '../../providers/router-provider';

const EDITOR_ROUTE_ERROR_MESSAGE =
  'O resultado n\u00e3o p\u00f4de ser carregado agora. Volte para a home e tente novamente.';
const EDITOR_FINALIZING_MESSAGE =
  'A cifra est\u00e1 sendo finalizada. Continuaremos acompanhando o job automaticamente.';
const EDITOR_POLLING_INTERVAL_MS = 3000;

type EditorRouteState = 'loading' | 'tracking' | 'ready' | 'missing' | 'error';

export function EditorRoute() {
  const { location, navigate } = useRouter();
  const [job, setJob] = useState<GenerationJobStatusResponse | null>(null);
  const [state, setState] = useState<EditorRouteState>('loading');
  const [trackingStatus, setTrackingStatus] =
    useState<GenerationJobStatusDto>('pending');
  const [routeMessage, setRouteMessage] = useState<string | null>(null);
  const [retryVersion, setRetryVersion] = useState(0);

  const jobId = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('jobId');
  }, [location.search]);

  useEffect(() => {
    let isMounted = true;
    let retryTimeout: number | undefined;

    if (!jobId) {
      setJob(null);
      setState('missing');
      return;
    }

    const cachedJob = readEditorSession(jobId);

    if (cachedJob?.result) {
      setJob(cachedJob);
      setState('ready');
      return;
    }

    const loadJob = async () => {
      try {
        const response = await getGenerationJobStatus(jobId);

        if (!isMounted) {
          return;
        }

        setJob(response.data);

        if (response.data.result) {
          persistEditorSession(response.data);
          setRouteMessage(null);
          setState('ready');
          return;
        }

        if (response.data.status === 'failed') {
          setTrackingStatus('failed');
          setRouteMessage(
            response.data.failureReason ??
              'A gera\u00e7\u00e3o falhou. Voc\u00ea pode tentar novamente.'
          );
          setState('tracking');
          return;
        }

        setTrackingStatus(
          response.data.status === 'completed' ||
            response.data.status === 'completed_with_review'
            ? 'processing'
            : response.data.status
        );
        setRouteMessage(
          response.data.status === 'completed' ||
            response.data.status === 'completed_with_review'
            ? EDITOR_FINALIZING_MESSAGE
            : null
        );
        setState('tracking');
        retryTimeout = window.setTimeout(() => {
          void loadJob();
        }, EDITOR_POLLING_INTERVAL_MS);
      } catch {
        if (!isMounted) {
          return;
        }

        setJob(null);
        setRouteMessage(null);
        setState('error');
      }
    };

    setJob(null);
    setState('loading');
    setTrackingStatus('pending');
    setRouteMessage(null);
    void loadJob();

    return () => {
      isMounted = false;
      if (retryTimeout) {
        window.clearTimeout(retryTimeout);
      }
    };
  }, [jobId, retryVersion]);

  if (state === 'ready' && job) {
    return <EditorScreen job={job} onBack={() => navigate('/', { replace: true })} />;
  }

  if (state === 'tracking' && jobId) {
    return (
      <main className="editor-route-fallback">
        <section className="editor-empty-state">
          <p className="eyebrow">Editor inicial</p>
          <h1>Acompanhando a entrega da cifra</h1>
          <p className="hero-copy">
            O editor abre automaticamente assim que o resultado estiver pronto.
          </p>
          <ProcessingStatusStrip
            canRetry={trackingStatus === 'failed'}
            errorMessage={routeMessage}
            jobId={jobId}
            onRetry={() => setRetryVersion((currentVersion) => currentVersion + 1)}
            status={trackingStatus}
          />
          <button
            className="portal-action portal-action-secondary"
            type="button"
            onClick={() => navigate('/', { replace: true })}
          >
            Voltar para a home
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="editor-route-fallback">
      <section className="editor-empty-state">
        <p className="eyebrow">Editor inicial</p>
        <h1>
          {state === 'loading'
            ? 'Carregando a cifra inicial'
            : 'Ainda n\u00e3o foi poss\u00edvel abrir a cifra'}
        </h1>
        <p className="hero-copy">
          {state === 'loading'
            ? 'Estamos recuperando o resultado do job para abrir o editor.'
            : state === 'error'
              ? EDITOR_ROUTE_ERROR_MESSAGE
              : 'Nenhuma cifra pronta foi encontrada para este link.'}
        </p>
        <button
          className="portal-action portal-action-primary"
          type="button"
          onClick={() => navigate('/', { replace: true })}
        >
          Voltar para a home
        </button>
      </section>
    </main>
  );
}
