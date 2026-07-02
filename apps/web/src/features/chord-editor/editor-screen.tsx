import { useEffect, useState } from 'react';
import type { GenerationJobStatusResponse } from '@cifraup/contracts';

import { ChordSheetEditor } from './chord-sheet-editor';

type EditorScreenProps = {
  job: GenerationJobStatusResponse;
  onBack: () => void;
};

function formatConfidenceState(
  confidenceState: GenerationJobStatusResponse['confidenceState']
) {
  switch (confidenceState) {
    case 'chordReady':
      return 'Cifra pronta para edicao';
    case 'chordReadyWithReview':
      return 'Cifra pronta com revisao recomendada';
    case 'tabSuggestionUnavailable':
      return 'Tab sugestiva indisponivel';
    case 'regenerationAvailable':
      return 'Nova geracao recomendada';
    default:
      return 'Confianca ainda nao informada';
  }
}

export function EditorScreen({ job, onBack }: EditorScreenProps) {
  const [draftContent, setDraftContent] = useState(job.result?.content ?? '');

  useEffect(() => {
    setDraftContent(job.result?.content ?? '');
  }, [job.jobId, job.result?.content]);

  if (!job.result) {
    return null;
  }

  const { metadata } = job.result;

  return (
    <main className="editor-shell">
      <section className="editor-layout">
        <div className="editor-primary">
          <header className="editor-surface editor-header">
            <div>
              <p className="portal-section-kicker">Editor da cifra inicial</p>
              <h1>{metadata.title ?? 'Cifra sem titulo'}</h1>
              <p className="hero-copy">
                {metadata.artist
                  ? `${metadata.artist} - pronta para revisao manual imediata`
                  : 'Resultado inicial pronto para revisao manual imediata.'}
              </p>
            </div>
            <div className="editor-confidence-card" aria-label="Estado de confianca">
              <span className="editor-confidence-label">Confidence state</span>
              <strong>{formatConfidenceState(job.confidenceState)}</strong>
              <p>
                Jobs com revisao recomendada devem ser lidos com mais cuidado
                antes de seguir para salvamento futuro.
              </p>
            </div>
          </header>

          <section className="editor-surface editor-body">
            <div className="editor-body-head">
              <div>
                <p className="portal-section-kicker">Artefato central</p>
                <h2>Cifra editavel</h2>
              </div>
              <dl className="editor-metadata">
                <div>
                  <dt>Tonalidade</dt>
                  <dd>{metadata.key ?? 'Nao informada'}</dd>
                </div>
                <div>
                  <dt>Capotraste</dt>
                  <dd>
                    {metadata.capo !== null ? `Casa ${metadata.capo}` : 'Nao informado'}
                  </dd>
                </div>
                <div>
                  <dt>Status do job</dt>
                  <dd>{job.status}</dd>
                </div>
              </dl>
            </div>
            <ChordSheetEditor value={draftContent} onChange={setDraftContent} />
          </section>

          <footer className="editor-surface editor-actions">
            <div className="editor-action-copy">
              <p className="portal-section-kicker">Acoes locais</p>
              <h2>Revise antes de salvar no proximo passo</h2>
              <p className="hero-copy">
                O conteudo abaixo ja esta desacoplado do payload original do job,
                entao voce pode editar sem perder a referencia inicial.
              </p>
            </div>
            <div className="editor-action-row">
              <button
                className="portal-action portal-action-secondary"
                type="button"
                onClick={onBack}
              >
                Voltar para a home
              </button>
              <button
                className="portal-action portal-action-primary"
                type="button"
                onClick={() => setDraftContent(job.result?.content ?? '')}
              >
                Restaurar original
              </button>
            </div>
          </footer>
        </div>

        <aside className="editor-secondary">
          <section className="editor-surface editor-side-card">
            <p className="portal-section-kicker">Metadados do job</p>
            <h2>Contexto do processamento</h2>
            <dl className="editor-side-list">
              <div>
                <dt>Job</dt>
                <dd>{job.jobId}</dd>
              </div>
              <div>
                <dt>Source URL</dt>
                <dd>{job.sourceUrl}</dd>
              </div>
              <div>
                <dt>Criado em</dt>
                <dd>{new Date(job.createdAt).toLocaleString('pt-BR')}</dd>
              </div>
              <div>
                <dt>Atualizado em</dt>
                <dd>{new Date(job.updatedAt).toLocaleString('pt-BR')}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </section>
    </main>
  );
}
