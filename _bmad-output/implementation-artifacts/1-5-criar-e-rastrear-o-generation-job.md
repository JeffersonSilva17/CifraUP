# Story 1.5: Criar e rastrear o GenerationJob

Status: done

## Story

Como usuario que iniciou a geracao,  
Quero que o sistema crie um job rastreavel de processamento,  
Para que eu possa acompanhar o andamento ate a cifra ficar pronta.

## Acceptance Criteria

1. Dado uma URL valida enviada pelo frontend, quando o backend recebe a solicitacao, entao ele deve criar um `GenerationJob` com estado inicial `pending` e deve persistir a referencia minima da origem associada ao job e deve retornar um `jobId` e o estado inicial ao frontend no formato padronizado da API.
2. Dado um `GenerationJob` existente, quando o frontend consultar o status por polling, entao o backend deve retornar o estado atual do job e deve suportar pelo menos os estados `pending`, `processing`, `completed`, `completed_with_review` e `failed`.
3. Dado que a consulta de status falhe temporariamente, quando o frontend tentar atualizar o andamento do job, entao a API deve retornar erro padronizado e a falha nao deve invalidar o `jobId` ja emitido.

## Tasks / Subtasks

- [x] Implementar orquestracao inicial de criacao do job no backend (AC: 1)
  - [x] Criar use case em `libs/application` para receber `sourceUrl`, reutilizar a validacao da 1.4 e orquestrar `SongReferenceRepository` + `GenerationJobRepository`.
  - [x] Reutilizar `SongReference` existente por `sourceUrl` quando aplicavel ou criar uma nova referencia minima quando nao existir.
  - [x] Criar `GenerationJob` com estado inicial `pending`, sem antecipar processamento real nem `GenerationResult`.
  - [x] Traduzir erros previsiveis de persistencia para envelopes HTTP coerentes, sem vazar erro cru do Prisma.
- [x] Conectar o use case ao modulo `generation-jobs` da API (AC: 1, 3)
  - [x] Atualizar `POST /generation-jobs` para substituir o `501` por `201` com `{ data: { jobId, status } }`.
  - [x] Preservar `400 validation_error` para `sourceUrl` invalida e usar erro padronizado para falhas operacionais.
  - [x] Registrar a criacao do job com a observabilidade minima ja introduzida na 1.3.
- [x] Expor consulta de status do job (AC: 2, 3)
  - [x] Criar use case para buscar `GenerationJob` por `jobId` e compor o payload `GenerationJobStatusResponse`.
  - [x] Atualizar `GET /generation-jobs/:jobId` para retornar `200` com `jobId`, `status`, `sourceUrl`, `failureReason`, `result`, `confidenceState`, `createdAt`, `updatedAt` e `completedAt`.
  - [x] Retornar erro padronizado quando o `jobId` nao existir ou quando o identificador for invalido, sem quebrar a API com `500`.
- [x] Integrar o frontend ao novo contrato de job rastreavel (AC: 1, 2, 3)
  - [x] Atualizar o cliente `submitGenerationJob()` para aceitar resposta de sucesso real do backend.
  - [x] Criar camada inicial de polling em `apps/web/src/features/generation-jobs/` separada do estado local da URL.
  - [x] Fazer a Home iniciar o job, armazenar `jobId` e consultar `GET /generation-jobs/:jobId` sem redirecionar ainda para o editor.
  - [x] Tratar falha temporaria de polling com erro contextual e possibilidade de nova tentativa, preservando o `jobId`.
- [x] Introduzir a base visual do acompanhamento de status (AC: 2, 3)
  - [x] Criar um `Processing Status Strip` minimo com estado atual e mensagem curta, sem antecipar a experiencia completa da 1.7.
  - [x] Mapear pelo menos os estados `pending`, `processing`, `completed`, `completed_with_review` e `failed` para copy consistente com a UX.
  - [x] Garantir anuncio acessivel das mudancas de estado sem ruido excessivo.
- [x] Validar regressao e qualidade (AC: 1, 2, 3)
  - [x] TDD real nas camadas `application`, `api` e `web`.
  - [x] Cobrir `POST /generation-jobs` com `201`, `400` e falha operacional.
  - [x] Cobrir `GET /generation-jobs/:jobId` com `200`, `404`/`400` e erro padronizado.
  - [x] Rodar `nx test domain`, `nx test contracts`, `nx test application`, `nx test infrastructure`, `nx test api`, `nx test web`, `nx run api-e2e:e2e`, `nx build api`, `nx build web`.

### Review Findings

- [x] [Review][Patch] Polling aceita respostas fora de ordem e pode regredir um estado terminal [apps/web/src/features/generation-jobs/use-generation-job-polling.ts:29]
- [x] [Review][Patch] Criacao concorrente da mesma `sourceUrl` ainda pode explodir em `500` em vez de reaproveitar a referencia existente [libs/application/src/lib/generation-jobs/create-generation-job.use-case.ts:29]
- [x] [Review][Patch] Cliente HTTP quebra o contrato de erro padronizado quando a resposta nao e JSON [apps/web/src/shared/lib/api-client.ts:43]
- [x] [Review][Patch] Smoke `api-e2e` deixou de validar a persistencia e o wiring reais do app [apps/api-e2e/src/api/api.spec.ts:28]
- [x] [Review][Patch] Testes do backend nao provam o suporte completo aos estados exigidos pelo AC2 [libs/application/src/lib/generation-jobs/get-generation-job-status.use-case.spec.ts:9]

## Dev Notes

### Contexto da historia

- Esta historia e a ponte entre a URL validada da 1.4 e o fluxo assíncrono completo que culmina na entrega da cifra em 1.7.
- O principal objetivo aqui nao e gerar conteudo musical ainda; e introduzir o identificador do job, persistir o estado inicial e permitir polling consistente.
- O risco principal e misturar responsabilidades de 1.5 com 1.6/1.7: esta historia nao deve produzir `GenerationResult`, abrir editor automaticamente nem implementar pipeline real de geracao.

### Inteligencia das historias anteriores

**Historia 1.2**
- Persistencia Prisma ja esta pronta para `SongReference`, `GenerationJob` e `GenerationResult`.
- Repositorios Prisma ja existem em `libs/infrastructure/src/lib/persistence/prisma/repositories/`.
- A review da 1.2 adicionou migration inicial e corrigiu consistencia de `GenerationJob` na transicao de status.

**Historia 1.3**
- Contratos iniciais da API e envelope padronizado ja existem em `libs/contracts`.
- `GenerationJobsModule` e `ApiExceptionFilter` ja estao ativos.
- `GenerationJobLogger` ja registra criacao e atualizacao de status nos repositorios.

**Historia 1.4**
- `POST /generation-jobs` ja valida `sourceUrl` client/server e hoje ainda devolve `501`.
- A Home ja tem `UrlIntakeBar`, cliente HTTP e estado local separados do job.
- A review da 1.4 corrigiu type guards do backend, rejeicao de pseudo-schemes, estado stale no submit e foco visivel no CTA.

### Estado atual relevante do codigo

**`apps/api/src/app/modules/generation-jobs/generation-jobs.controller.ts`**
- Hoje: `POST` valida a URL e retorna `501`; `GET :jobId` tambem retorna `501`.
- Mudanca esperada: ligar ambos aos use cases reais desta historia, mantendo o envelope padronizado e sem introduzir Prisma no controller.

**`libs/infrastructure/src/lib/persistence/prisma/repositories/prisma-song-reference.repository.ts`**
- Ja permite `findBySourceUrl()` e `create()`.
- Usar isso para evitar duplicar `SongReference` desnecessariamente quando a mesma URL voltar a ser enviada.

**`libs/infrastructure/src/lib/persistence/prisma/repositories/prisma-generation-job.repository.ts`**
- Ja cria job, busca por `id` e atualiza status.
- O repositorio ja dispara `GenerationJobLogger` em criacao e update; esta historia deve aproveitar isso, nao duplicar log no controller.

**`libs/contracts/src/lib/generation-jobs/create-generation-job-response.ts`**
- Ja define `{ jobId, status }`.
- O `POST` deve passar a retornar exatamente esse shape dentro de `{ data: ... }`.

**`libs/contracts/src/lib/generation-jobs/generation-job-status-response.ts`**
- Ja define o payload completo esperado para polling.
- Esta historia deve preencher os campos suportados hoje e manter `result`/`confidenceState` como `null` ate a 1.6/1.7.

### Guardrails de implementacao

- `apps/web` continua proibido de importar `@cifraup/domain`; frontend usa apenas `@cifraup/contracts`.
- Controllers Nest nao acessam Prisma nem repositórios concretos; wiring passa por `libs/application`.
- `POST /generation-jobs` nesta historia passa de `501` para `201`, mas nao cria `GenerationResult` e nao inicia pipeline externo real.
- `GET /generation-jobs/:jobId` sai do `501` para `200` quando encontrar job existente, mantendo shape compatível com as proximas historias.
- Falhas de consulta/persistencia devem virar erro padronizado (`{ error }`) e nao exception cru do banco.
- Polling no frontend deve ficar em estado separado da URL; nao regredir a separacao introduzida na 1.4.
- O `Processing Status Strip` deve ser minimo: nao virar editor, nao antecipar navegação para 1.7.

### Escopo explicito 1.5 vs 1.6 vs 1.7

| Entrega | 1.5 | 1.6 | 1.7 |
|---------|-----|-----|-----|
| Criar `SongReference` / `GenerationJob` | Sim | — | — |
| Retornar `jobId` no `POST /generation-jobs` | Sim | — | — |
| `GET /generation-jobs/:jobId` com polling | Sim | Sim | Sim |
| Persistir `GenerationResult` | Nao | Sim | — |
| Processamento real da cifra | Nao | Sim | — |
| `confidenceState` e `result` preenchidos | Base nula | Sim | Sim |
| `Processing Status Strip` minimo | Sim | Sim | Sim |
| Abrir editor com cifra | Nao | Nao | Sim |

### Estrutura alvo sugerida

```text
libs/application/src/lib/generation-jobs/
  create-generation-job.use-case.ts
  create-generation-job.use-case.spec.ts
  get-generation-job-status.use-case.ts
  get-generation-job-status.use-case.spec.ts
apps/api/src/app/modules/generation-jobs/
  generation-jobs.controller.ts
  generation-jobs.controller.spec.ts
apps/web/src/features/generation-jobs/
  processing-status-strip.tsx
  processing-status-strip.spec.tsx
  use-generation-job-polling.ts
apps/web/src/features/url-intake/
  use-url-intake.ts
apps/web/src/shared/lib/
  generation-jobs-api.ts
```

### UX e produto

**Referencia:** `ux-design-specification.md` (`Processing Status Strip`) e PRD do MVP.

**Processing Status Strip deve conter:**
- estado atual do job;
- mensagem curta e tranquilizadora;
- possibilidade de retry quando falhar;
- anuncio acessivel de mudanca de estado.

**Estados minimos mapeados:**
- `pending`: preparando sua geracao
- `processing`: gerando sua cifra inicial
- `completed`: cifra pronta
- `completed_with_review`: cifra pronta com revisao recomendada
- `failed`: nao foi possivel concluir a geracao

**Importante:** nesta historia a UX de polling pode permanecer na Home; a transicao para o editor fica para a 1.7.

### Contratos e comportamento esperado

**POST /generation-jobs**
```http
POST /generation-jobs
Content-Type: application/json

{ "sourceUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }
```

**Sucesso**
```http
HTTP/1.1 201 Created

{
  "data": {
    "jobId": "<uuid>",
    "status": "pending"
  }
}
```

**GET /generation-jobs/:jobId**
```http
HTTP/1.1 200 OK

{
  "data": {
    "jobId": "<uuid>",
    "status": "pending",
    "confidenceState": null,
    "sourceUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "failureReason": null,
    "result": null,
    "createdAt": "2026-06-23T00:00:00.000Z",
    "updatedAt": "2026-06-23T00:00:00.000Z",
    "completedAt": null
  }
}
```

### Testing Requirements

- `application`: testar criacao do job, reutilizacao/criacao de `SongReference`, e composicao do payload de status.
- `api`: testar `201`, `400`, `404`/`400` de `jobId`, e envelope de erro padronizado.
- `web`: testar submissao com sucesso real, armazenamento de `jobId`, polling e renderizacao do `Processing Status Strip`.
- `infrastructure`: garantir que os repositórios suportam o fluxo usado pelos use cases desta historia sem regressao.
- `api-e2e`: smoke de criacao e consulta do job sem depender de pipeline real.

### Library / Framework Requirements

- NestJS 11 + Fastify 5; sem Express.
- Prisma 7 + PostgreSQL ja configurados; reusar migration existente e acrescentar novas apenas se o schema mudar.
- Sem React Query/Zustand/WebSocket nesta historia.
- Se precisar de timer no frontend, usar `setInterval`/`clearInterval` com cleanup claro e teste cobrindo cancelamento.

## Architecture Compliance

- `domain` continua puro.
- `application` orquestra repositorios e mapeia payloads.
- `infrastructure` continua dono do Prisma.
- `apps/api` expoe HTTP e wire DI.
- `apps/web` separa input/polling/renderizacao.

## Project Structure Notes

- A feature `generation-jobs` no frontend passa a existir nesta historia para abrigar polling e status strip; nao misturar isso dentro de `url-intake` alem do disparo inicial.
- Nao remova o comportamento validado da 1.4; a Home continua sendo o ponto de entrada.
- Se for necessario adicionar providers/tokens em `libs/application`, preserve o padrao ja usado na persistencia.

## Git Intelligence Summary

- O working tree contem implementacoes das stories 1.2, 1.3 e 1.4 ainda nao consolidadas em commit.
- O ultimo commit consolidado continua `6af3ae1 storie 1`; portanto, esta historia compoe sobre uma base local rica em mudancas nao commitadas.
- O review da 1.4 ja estabilizou validacao de URL, CTA e cliente HTTP; evite desfazer esses ajustes.

## References

- `_bmad-output/planning-artifacts/epics.md` - Epic 1 / Historia 1.5
- `_bmad-output/planning-artifacts/architecture.md` - boundaries, job model, polling, API patterns
- `_bmad-output/planning-artifacts/ux-design-specification.md` - Processing Status Strip
- `_bmad-output/project-context.md` - regras de stack, testing e anti-patterns
- `_bmad-output/implementation-artifacts/1-4-permitir-entrada-de-url-e-validacao-inicial.md`
- `_bmad-output/implementation-artifacts/1-3-definir-contratos-iniciais-da-api-e-observabilidade-minima-do-fluxo-principal.md`
- `_bmad-output/implementation-artifacts/1-2-configurar-persistencia-inicial-do-fluxo-de-geracao.md`

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- Story 1.5 criada automaticamente a partir da primeira entrada `backlog` do sprint apos fechamento da 1.4.
- Contexto consolidado a partir de `epics.md`, `architecture.md`, `project-context.md`, `ux-design-specification.md` e das stories 1.2, 1.3 e 1.4.

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.
- Use cases de criacao e consulta de `GenerationJob` entregues em `libs/application`, com reutilizacao de `SongReference`, validacao compartilhada de URL e mapeamento de erros de persistencia/lookup.
- `POST /generation-jobs` e `GET /generation-jobs/:jobId` sairam de `501` para fluxo real no modulo Nest, mantendo envelope padronizado e cobrindo `201`, `400`, `404` e `500` operacional.
- Home integrada ao polling inicial com `Processing Status Strip`, preservando o `jobId` em falhas temporarias e oferecendo `retry` sem misturar estado da URL com estado do job.
- A superficie publica de `@cifraup/contracts` foi consolidada em `lib/contracts.ts` para estabilizar `nx build api` e `nx build web` com os novos contratos desta story.
- Validacoes executadas com sucesso: `nx run-many -t test -p domain,contracts,application,infrastructure,api,web --skipNxCache`, `nx run api-e2e:e2e --skipNxCache`, `nx build api --skipNxCache`, `nx build web --skipNxCache`.
- Patches da review aplicados e validados com sucesso em `nx test application`, `nx test web`, `nx test api`, `nx run api-e2e:e2e`, `nx build api` e `nx build web` usando `--skipNxCache`.

### File List

- `_bmad-output/implementation-artifacts/1-5-criar-e-rastrear-o-generation-job.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `apps/api-e2e/jest.config.cts`
- `apps/api-e2e/project.json`
- `apps/api-e2e/src/api/api.spec.ts`
- `apps/api/src/app/config/swagger.spec.ts`
- `apps/api/src/app/modules/generation-jobs/generation-jobs.controller.spec.ts`
- `apps/api/src/app/modules/generation-jobs/generation-jobs.controller.ts`
- `apps/api/src/app/modules/generation-jobs/generation-jobs.module.ts`
- `apps/web/src/features/generation-jobs/processing-status-strip.spec.tsx`
- `apps/web/src/features/generation-jobs/processing-status-strip.tsx`
- `apps/web/src/features/generation-jobs/use-generation-job-polling.spec.ts`
- `apps/web/src/features/generation-jobs/use-generation-job-polling.ts`
- `apps/web/src/features/url-intake/url-intake-bar.spec.tsx`
- `apps/web/src/features/url-intake/url-intake-bar.tsx`
- `apps/web/src/features/url-intake/url-intake-card.spec.tsx`
- `apps/web/src/features/url-intake/url-intake-card.tsx`
- `apps/web/src/features/url-intake/use-url-intake.ts`
- `apps/web/src/shared/lib/api-client.spec.ts`
- `apps/web/src/shared/lib/api-client.ts`
- `apps/web/src/shared/lib/generation-jobs-api.spec.ts`
- `apps/web/src/shared/lib/generation-jobs-api.ts`
- `libs/application/src/lib/generation-jobs/create-generation-job.use-case.spec.ts`
- `libs/application/src/lib/generation-jobs/create-generation-job.use-case.ts`
- `libs/application/src/lib/generation-jobs/get-generation-job-status.use-case.spec.ts`
- `libs/application/src/lib/generation-jobs/get-generation-job-status.use-case.ts`
- `libs/application/src/lib/generation-jobs/index.ts`
- `libs/contracts/src/index.ts`
- `libs/contracts/src/lib/contracts.ts`

## Change Log

- 2026-06-23: story 1.5 criada com contexto de persistencia, contratos HTTP, polling inicial e guardrails de escopo contra 1.6/1.7.
- 2026-06-23: implementados os use cases de criacao/consulta de `GenerationJob`, integracao HTTP no Nest, polling inicial na Home, smoke `api-e2e` in-process e consolidacao do barrel publico de `@cifraup/contracts` para estabilizar os builds Nx.
