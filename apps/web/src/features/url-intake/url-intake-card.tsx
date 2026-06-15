import { StatusCard } from '../../shared/components/status-card';

export function UrlIntakeCard() {
  return (
    <section className="workspace-grid" aria-label="Bootstrap workspace">
      <StatusCard
        title="apps/web"
        body="Entrada React + TypeScript com shell inicial, layout e espaco reservado para features."
      />
      <StatusCard
        title="apps/api"
        body="API NestJS 11 com Fastify e endpoint /health no contrato REST padronizado."
      />
      <StatusCard
        title="libs/*"
        body="Domain, application, infrastructure e contracts separados desde a fundacao."
      />
    </section>
  );
}
