import type { GenerationJobStatusResponse } from '@cifraup/contracts';

import { ProcessingStatusStrip } from '../generation-jobs/processing-status-strip';
import { useGenerationJobPolling } from '../generation-jobs/use-generation-job-polling';
import { UrlIntakeBar } from './url-intake-bar';

type UrlIntakeCardProps = {
  onEditorRequested?: (job: GenerationJobStatusResponse) => void;
};

export function UrlIntakeCard({ onEditorRequested }: UrlIntakeCardProps) {
  const { jobId, currentStatus, errorMessage, startTracking, retry } =
    useGenerationJobPolling({
      onJobReady: onEditorRequested,
    });

  return (
    <section className="url-intake-card" aria-label="Entrada de URL de origem">
      <p className="url-intake-lead">
        Cole a URL de um vídeo do YouTube para iniciar a geração da cifra inicial.
      </p>
      <p className="url-intake-note">
        Dedilhado e tablatura aparecem apenas quando houver confiança suficiente.
      </p>
      <UrlIntakeBar onJobCreated={startTracking} />
      {jobId && currentStatus ? (
        <ProcessingStatusStrip
          canRetry={Boolean(errorMessage) || currentStatus === 'failed'}
          errorMessage={errorMessage}
          jobId={jobId}
          onRetry={retry}
          status={currentStatus}
        />
      ) : null}
    </section>
  );
}
