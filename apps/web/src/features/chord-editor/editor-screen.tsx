import { useEffect, useRef, useState } from 'react';
import type { GenerationJobStatusResponse } from '@cifraup/contracts';

import {
  clearEditorDraft,
  persistEditorDraft,
  readEditorDraft,
} from './editor-session';
import { ChordSheetEditor } from './chord-sheet-editor';
import { transposeChordSheet } from './transpose-chord-sheet';

type EditorScreenProps = {
  job: GenerationJobStatusResponse;
  onBack: () => void;
};

type EditorDraft = {
  content: string;
  key: string | null;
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

function createOriginalDraft(job: GenerationJobStatusResponse): EditorDraft {
  return {
    content: job.result?.content ?? '',
    key: job.result?.metadata.key ?? null,
  };
}

export function EditorScreen({ job, onBack }: EditorScreenProps) {
  const originalDraft = createOriginalDraft(job);
  const [draft, setDraft] = useState<EditorDraft>(() => {
    const persistedDraft = readEditorDraft(job.jobId);
    return persistedDraft ?? originalDraft;
  });
  const [toneMessage, setToneMessage] = useState<string | null>(null);
  const draftRef = useRef(draft);
  const hydratedJobIdRef = useRef(job.jobId);
  const hydratedOriginalDraftRef = useRef(originalDraft);

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  useEffect(() => {
    const currentDraft = draftRef.current;
    const persistedDraft = readEditorDraft(job.jobId);
    const isSameJob = hydratedJobIdRef.current === job.jobId;
    const previousOriginalDraft = hydratedOriginalDraftRef.current;
    const hasLocalEdits =
      isSameJob &&
      (currentDraft.content !== previousOriginalDraft.content ||
        currentDraft.key !== previousOriginalDraft.key);
    const nextDraft = persistedDraft ?? (hasLocalEdits ? currentDraft : originalDraft);

    hydratedJobIdRef.current = job.jobId;
    hydratedOriginalDraftRef.current = originalDraft;

    if (
      nextDraft.content !== currentDraft.content ||
      nextDraft.key !== currentDraft.key
    ) {
      setDraft(nextDraft);
    }

    if (!hasLocalEdits) {
      setToneMessage(null);
    }
  }, [job.jobId, originalDraft.content, originalDraft.key]);

  useEffect(() => {
    if (!job.result) {
      return;
    }

    if (
      draft.content === originalDraft.content &&
      draft.key === originalDraft.key
    ) {
      clearEditorDraft(job.jobId);
      return;
    }

    persistEditorDraft(job.jobId, draft);
  }, [draft, job.jobId, job.result, originalDraft.content, originalDraft.key]);

  if (!job.result) {
    return null;
  }

  const { metadata } = job.result;
  const hasLocalEdits =
    draft.content !== originalDraft.content || draft.key !== originalDraft.key;

  const handleTranspose = (semitones: number) => {
    const previousKey = draft.key;
    const result = transposeChordSheet(draft.content, draft.key, semitones);

    if (!result.ok) {
      setToneMessage(result.message);
      return;
    }

    setDraft({
      content: result.content,
      key: result.key,
    });

    if (previousKey && previousKey !== result.key) {
      setToneMessage(`Tom alterado de ${previousKey} para ${result.key}.`);
      return;
    }

    setToneMessage(`Tom ajustado para ${result.key}.`);
  };

  const handleRestoreOriginal = () => {
    setDraft(originalDraft);
    setToneMessage(null);
  };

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
                  <dd>{draft.key ?? 'Não informada'}</dd>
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

            <section className="editor-tone-panel" aria-label="Ajuste de tom">
              <div className="editor-tone-copy">
                <p className="portal-section-kicker">Ajuste de tom</p>
                <h3>Transposição rápida</h3>
                <p>
                  Ajuste a tonalidade em semitons sem sair do editor e preserve o
                  texto que você já revisou.
                </p>
              </div>
              <div className="editor-tone-actions">
                <button
                  className="portal-action portal-action-secondary"
                  type="button"
                  onClick={() => handleTranspose(-1)}
                >
                  Descer 1 semitom
                </button>
                <button
                  className="portal-action portal-action-secondary"
                  type="button"
                  onClick={() => handleTranspose(1)}
                >
                  Subir 1 semitom
                </button>
              </div>
              {toneMessage ? <p className="editor-tone-message">{toneMessage}</p> : null}
            </section>

            <ChordSheetEditor
              value={draft.content}
              onChange={(value) => {
                setDraft((currentDraft) => ({ ...currentDraft, content: value }));
                setToneMessage(null);
              }}
            />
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
                onClick={handleRestoreOriginal}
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
