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

type ConfidencePanelTone = 'neutral' | 'success' | 'warning';

type ConfidencePanelContent = {
  badge: string;
  title: string;
  summary: string;
  guidance: string;
  checklistTitle: string;
  checklist: string[];
  reviewCallout: string | null;
  tone: ConfidencePanelTone;
};

function getConfidencePanelContent(
  confidenceState: GenerationJobStatusResponse['confidenceState']
) : ConfidencePanelContent {
  switch (confidenceState) {
    case 'chordReady':
      return {
        badge: 'Alta confiança',
        title: 'Cifra pronta para edição',
        summary:
          'A base gerada parece consistente para leitura e ajustes finos no mesmo fluxo.',
        guidance:
          'Siga editando normalmente e use este painel apenas como apoio contextual, sem tirar o foco da cifra principal.',
        checklistTitle: 'Como seguir',
        checklist: [
          'Ajuste apenas os trechos que você quiser personalizar.',
          'Confira tom e capo antes de salvar a sua versão.',
        ],
        reviewCallout: null,
        tone: 'success',
      };
    case 'chordReadyWithReview':
      return {
        badge: 'Revisão recomendada',
        title: 'Cifra pronta com revisão recomendada',
        summary:
          'A IA entregou uma base tocável, mas alguns trechos podem exigir validação manual antes de virar sua versão final.',
        guidance:
          'O fluxo de edição continua liberado; a recomendação é revisar acordes, repetições e nomes de seções com mais atenção.',
        checklistTitle: 'O que revisar primeiro',
        checklist: [
          'Confira acordes que soarem fora da harmonia esperada.',
          'Valide repetições, refrões e nomes de seções antes de salvar.',
        ],
        reviewCallout:
          'Revisão recomendada: use a cifra como base inicial, mas confira os trechos que parecerem menos confiáveis antes de considerar esta versão definitiva.',
        tone: 'warning',
      };
    case 'tabSuggestionUnavailable':
      return {
        badge: 'Apoio parcial',
        title: 'Tab sugestiva indisponível',
        summary:
          'A cifra principal está pronta, mas o sistema não liberou apoio secundário suficiente nesta versão.',
        guidance:
          'Continue a revisão da cifra normalmente; a ausência de tablatura não bloqueia a edição nem reduz o valor do material principal.',
        checklistTitle: 'Como seguir',
        checklist: [
          'Use a cifra como artefato principal para revisar e tocar.',
          'Considere apoio manual externo apenas se a tablatura fizer falta para o seu estudo.',
        ],
        reviewCallout: null,
        tone: 'neutral',
      };
    case 'regenerationAvailable':
      return {
        badge: 'Confiança baixa',
        title: 'Nova geração recomendada',
        summary:
          'O resultado atual pode servir como rascunho inicial, mas há sinais de que uma nova tentativa pode entregar base melhor.',
        guidance:
          'Você ainda pode editar esta cifra agora, porém vale redobrar a revisão manual e considerar nova geração quando essa ação estiver disponível.',
        checklistTitle: 'Próximos passos',
        checklist: [
          'Revise a harmonia com atenção reforçada antes de salvar.',
          'Use esta versão como ponto de partida, não como resposta final automática.',
        ],
        reviewCallout:
          'Confiança baixa: a edição segue disponível, mas este resultado pede conferência manual mais rigorosa.',
        tone: 'warning',
      };
    default:
      return {
        badge: 'Sem avaliação',
        title: 'Confiança ainda não informada',
        summary:
          'O editor recebeu o conteúdo sem uma leitura explícita de confiança para orientar a revisão.',
        guidance:
          'Siga com a revisão manual normal e trate este painel apenas como contexto auxiliar do fluxo.',
        checklistTitle: 'Como seguir',
        checklist: [
          'Revise a cifra pelo conteúdo musical apresentado.',
          'Use tom, capo e estrutura textual como referências principais.',
        ],
        reviewCallout: null,
        tone: 'neutral',
      };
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
  const confidencePanel = getConfidencePanelContent(job.confidenceState);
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
        <section
          className={`editor-surface editor-side-card editor-confidence-panel editor-confidence-rail editor-confidence-panel-${confidencePanel.tone}`}
          aria-label="Painel de confiança"
        >
          <p className="portal-section-kicker">Leitura da IA</p>
          <span
            className={`editor-confidence-badge editor-confidence-badge-${confidencePanel.tone}`}
          >
            {confidencePanel.badge}
          </span>
          <h2>{confidencePanel.title}</h2>
          <p>{confidencePanel.summary}</p>
          <p>{confidencePanel.guidance}</p>
          <div className="editor-confidence-checklist">
            <h3>{confidencePanel.checklistTitle}</h3>
            <ul>
              {confidencePanel.checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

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

            {confidencePanel.reviewCallout ? (
              <section
                className={`editor-review-callout editor-review-callout-${confidencePanel.tone}`}
                aria-label="Orientação de revisão"
              >
                <span className="editor-review-callout-label">
                  {confidencePanel.badge}
                </span>
                <p>{confidencePanel.reviewCallout}</p>
              </section>
            ) : null}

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
