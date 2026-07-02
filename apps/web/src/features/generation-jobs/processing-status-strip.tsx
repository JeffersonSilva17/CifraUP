import type { GenerationJobStatusDto } from '@cifraup/contracts';

const STATUS_COPY: Record<
  GenerationJobStatusDto,
  { title: string; message: string }
> = {
  pending: {
    title: 'Preparando sua geracao',
    message: 'Seu job foi criado e esta aguardando processamento.',
  },
  processing: {
    title: 'Gerando sua cifra inicial',
    message: 'Estamos processando a musica para montar a primeira versao.',
  },
  completed: {
    title: 'Cifra pronta',
    message: 'A primeira versao ficou pronta para a proxima etapa do fluxo.',
  },
  completed_with_review: {
    title: 'Cifra pronta com revisao recomendada',
    message: 'A cifra foi gerada, mas alguns trechos devem ser revisados com cuidado.',
  },
  failed: {
    title: 'Nao foi possivel concluir a geracao',
    message: 'O processamento falhou e voce pode tentar novamente.',
  },
};

type ProcessingStatusStripProps = {
  canRetry?: boolean;
  errorMessage: string | null;
  jobId: string;
  onRetry: () => void;
  status: GenerationJobStatusDto;
};

export function ProcessingStatusStrip({
  canRetry = false,
  errorMessage,
  jobId,
  onRetry,
  status,
}: ProcessingStatusStripProps) {
  const copy = STATUS_COPY[status];

  return (
    <section
      className="processing-status-strip"
      aria-live="polite"
      aria-label="Andamento da geracao"
    >
      <div className="processing-status-copy">
        <p className="processing-status-eyebrow">Job {jobId}</p>
        <h2>{copy.title}</h2>
        <p>{errorMessage ?? copy.message}</p>
      </div>
      {canRetry ? (
        <button className="processing-status-retry" type="button" onClick={onRetry}>
          Tentar novamente
        </button>
      ) : null}
    </section>
  );
}
