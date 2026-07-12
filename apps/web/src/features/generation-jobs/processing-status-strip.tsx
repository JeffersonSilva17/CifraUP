import type { GenerationJobStatusDto } from '@cifraup/contracts';

const STATUS_COPY: Record<
  GenerationJobStatusDto,
  { title: string; message: string }
> = {
  pending: {
    title: 'Preparando sua geração',
    message: 'Seu job foi criado e está aguardando processamento.',
  },
  processing: {
    title: 'Gerando sua cifra inicial',
    message: 'Estamos processando a música para montar a primeira versão.',
  },
  completed: {
    title: 'Cifra pronta',
    message: 'A primeira versão ficou pronta para a próxima etapa do fluxo.',
  },
  completed_with_review: {
    title: 'Cifra pronta com revisão recomendada',
    message: 'A cifra foi gerada, mas alguns trechos devem ser revisados com cuidado.',
  },
  failed: {
    title: 'Não foi possível concluir a geração',
    message: 'O processamento falhou e você pode tentar novamente.',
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
      aria-label="Andamento da geração"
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
