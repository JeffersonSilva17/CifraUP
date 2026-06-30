import { useEffect, useMemo, useState } from 'react';
import type { GenerationJobStatusResponse } from '@cifraup/contracts';

import { EditorScreen } from '../../../features/chord-editor/editor-screen';
import {
  persistEditorSession,
  readEditorSession,
} from '../../../features/chord-editor/editor-session';
import { getGenerationJobStatus } from '../../../shared/lib/generation-jobs-api';
import { useRouter } from '../../providers/router-provider';

type EditorRouteState = 'loading' | 'ready' | 'missing' | 'error';

export function EditorRoute() {
  const { location, navigate } = useRouter();
  const [job, setJob] = useState<GenerationJobStatusResponse | null>(null);
  const [state, setState] = useState<EditorRouteState>('loading');

  const jobId = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('jobId');
  }, [location.search]);

  useEffect(() => {
    let isMounted = true;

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

    setState('loading');
    void getGenerationJobStatus(jobId)
      .then((response) => {
        if (!isMounted) {
          return;
        }

        if (!response.data.result) {
          setJob(null);
          setState('missing');
          return;
        }

        persistEditorSession(response.data);
        setJob(response.data);
        setState('ready');
      })
      .catch(() => {
        if (!isMounted) {
          return;
        }

        setJob(null);
        setState('error');
      });

    return () => {
      isMounted = false;
    };
  }, [jobId]);

  if (state === 'ready' && job) {
    return <EditorScreen job={job} onBack={() => navigate('/')} />;
  }

  return (
    <main className="editor-route-fallback">
      <section className="editor-empty-state">
        <p className="eyebrow">Editor inicial</p>
        <h1>
          {state === 'loading'
            ? 'Carregando a cifra inicial'
            : 'Ainda nao foi possivel abrir a cifra'}
        </h1>
        <p className="hero-copy">
          {state === 'loading'
            ? 'Estamos recuperando o resultado do job para abrir o editor.'
            : state === 'error'
              ? 'O resultado nao pode ser carregado agora. Volte para a home e tente novamente.'
              : 'Nenhuma cifra pronta foi encontrada para este link.'}
        </p>
        <button
          className="portal-action portal-action-primary"
          type="button"
          onClick={() => navigate('/')}
        >
          Voltar para a home
        </button>
      </section>
    </main>
  );
}
