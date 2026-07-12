import { useEffect, useState } from 'react';
import type { GenerationJobStatusResponse } from '@cifraup/contracts';

import {
  clearEditorDraft,
  persistEditorDraft,
  readEditorDraft,
} from './editor-session';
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
      return 'Cifra pronta para edição';
    case 'chordReadyWithReview':
      return 'Cifra pronta com revisão recomendada';
    case 'tabSuggestionUnavailable':
      return 'Tab sugestiva indisponível';
    case 'regenerationAvailable':
      return 'Nova geração recomendada';
    default:
      return 'Confiança ainda não informada';
  }
}

export function EditorScreen({ job, onBack }: EditorScreenProps) {
  const originalContent = job.result?.content ?? '';
  const [draftContent, setDraftContent] = useState(() => {
    const persistedDraft = readEditorDraft(job.jobId);
    return persistedDraft ?? originalContent;
  });

  useEffect(() => {
    const persistedDraft = readEditorDraft(job.jobId);
    setDraftContent(persistedDraft ?? originalContent);
  }, [job.jobId, originalContent]);

  useEffect(() => {
    if (!job.result) {
      return;
    }

    if (draftContent === originalContent) {
      clearEditorDraft(job.jobId);
      return;
    }

    persistEditorDraft(job.jobId, draftContent);
  }, [draftContent, job.jobId, job.result, originalContent]);

  if (!job.result) {
    return null;
  }

  const { metadata } = job.result;
  const hasLocalEdits = draftContent !== originalContent;

  return (
    <main className="editor-shell">
      <section className="editor-layout">
        <div className="editor-primary">
          <header className="editor-surface editor-header">
            <div>
              <p className="portal-section-kicker">Editor da cifra inicial</p>
              <h1>{metadata.title ?? 'Cifra sem título'}</h1>
              <p className="hero-copy">
                {metadata.artist
                  ? `${metadata.artist} - pronta para revisão manual imediata`
                  : 'Resultado inicial pronto para revisão manual imediata.'}
              </p>
            </div>
            <div className="editor-confidence-card" aria-label="Estado de confiança">
              <span className="editor-confidence-label">Nível de confiança</span>
              <strong>{formatConfidenceState(job.confidenceState)}</strong>
              <p>
                Jobs com revisão recomendada devem ser lidos com mais cuidado
                antes de seguir para salvamento futuro.
              </p>
            </div>
          </header>

          <section className="editor-surface editor-body">
            <div className="editor-body-head">
              <div>
                <p className="portal-section-kicker">Artefato central</p>
                <h2>Cifra editável</h2>
                <p className="hero-copy">
                  {hasLocalEdits
                    ? 'Rascunho local ativo: suas edições atuais são a fonte temporária de verdade.'
                    : 'Você está vendo o conteúdo original gerado e já pode começar a revisar.'}
                </p>
              </div>
              <dl className="editor-metadata">
                <div>
                  <dt>Tonalidade</dt>
                  <dd>{metadata.key ?? 'Não informada'}</dd>
                </div>
                <div>
                  <dt>Capotraste</dt>
                  <dd>
                    {metadata.capo !== null ? `Casa ${metadata.capo}` : 'Não informado'}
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
              <p className="portal-section-kicker">Ações locais</p>
              <h2>Revise antes de salvar no próximo passo</h2>
              <p className="hero-copy">
                O conteúdo abaixo já está desacoplado do payload original do
                job, então você pode editar sem perder a referência inicial.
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
                onClick={() => setDraftContent(originalContent)}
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
                <dt>URL de origem</dt>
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
