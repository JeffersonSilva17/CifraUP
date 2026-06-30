# Story 1.3: Definir contratos iniciais da API e observabilidade minima do fluxo principal

Status: done

## Story

Como equipe de produto,  
Quero deixar prontos os contratos iniciais da API e a observabilidade minima do fluxo principal,  
Para que as proximas historias sejam implementadas sobre uma fundacao tecnica consistente.

## Acceptance Criteria

1. Dado que o BFF expoe o fluxo principal, quando os endpoints iniciais forem preparados, entao deve existir documentacao `OpenAPI/Swagger` para os contratos principais do MVP e o formato de resposta da API deve seguir o padrao arquitetural aprovado.
2. Dado que a geracao depende de rastreamento operacional, quando um `GenerationJob` for criado e atualizado, entao o sistema deve registrar logs estruturados minimos com `jobId`, estado e falha quando aplicavel.
3. Dado que um endpoint principal do MVP responda ao frontend, quando o contrato for documentado, entao a documentacao deve cobrir pelo menos envio de URL, consulta de status do job e formato do resultado inicial.

## Tasks / Subtasks

- [x] Definir contratos compartilhados da API em `libs/contracts` (AC: 1, 3)
  - [x] Criar envelopes padrao de sucesso e erro (`{ data }`, `{ error: { code, message, details } }`).
  - [x] Criar contratos de `generation-jobs`: request de envio de URL, resposta de criacao, resposta de status e payload de resultado inicial.
  - [x] Criar contrato explicito de `confidenceState` para o fluxo principal.
- [x] Configurar documentacao OpenAPI/Swagger no backend (AC: 1, 3)
  - [x] Instalar e configurar `@nestjs/swagger` com `Fastify`.
  - [x] Expor documentacao em rota dedicada (`/docs`).
  - [x] Documentar `POST /generation-jobs`, `GET /generation-jobs/:jobId` e `GET /health` com os contratos definidos.
- [x] Padronizar respostas de erro HTTP no BFF (AC: 1)
  - [x] Criar filtro global de excecoes retornando o envelope de erro arquitetural.
  - [x] Garantir que validacoes futuras e erros conhecidos usem `camelCase` no JSON externo.
- [x] Implementar observabilidade minima de `GenerationJob` (AC: 2)
  - [x] Criar logger estruturado em `libs/infrastructure/observability`.
  - [x] Registrar logs em criacao e atualizacao de status do job com `jobId`, `status` e `failureReason` quando aplicavel.
  - [x] Cobrir o comportamento com testes unitarios.
- [x] Validar regressao e qualidade (AC: 1, 2, 3)
  - [x] Rodar testes e builds afetados (`contracts`, `infrastructure`, `api`, `api-e2e`).
  - [x] Confirmar que `/health` permanece funcional e documentado no Swagger.

## Dev Notes

### Contexto da historia

- Historia habilitadora do Epic 1. Prepara contratos, documentacao e observabilidade sem implementar o fluxo completo de geracao.
- A historia 1.2 ja entregou persistencia (`SongReference`, `GenerationJob`, `GenerationResult`) e repositorios Prisma na infraestrutura.
- Esta historia nao deve implementar pipeline, autenticacao, validacao completa de URL nem polling no frontend.

### Inteligencia das historias anteriores

- Historia 1.1: monorepo Nx, `NestJS + Fastify`, `GET /health`, ESLint com module boundaries.
- Historia 1.2: Prisma 7 + PostgreSQL, entidades/repositorios de geracao, `PrismaClient` restrito a `libs/infrastructure`.
- `apps/api` ainda importa apenas `HealthModule`; controllers nao devem acessar `Prisma` diretamente.

### Guardrails de implementacao

- Contratos HTTP compartilhados vivem em `libs/contracts`; nao duplicar tipos entre `apps/api` e `apps/web`.
- JSON externo sempre em `camelCase`; datas em ISO 8601 string nos contratos expostos.
- `confidenceState` e contrato de produto, nao detalhe interno descartavel.
- Observabilidade em `libs/infrastructure/observability`; logs estruturados em JSON com `jobId`.
- Endpoints de `generation-jobs` podem ser preparados/documentados nesta historia; implementacao funcional completa fica para historias 1.4+.
- Nao introduzir websocket, fila externa ou Supabase Auth nesta historia.

### Estrutura alvo sugerida

```text
libs/contracts/src/lib/
  api/
  common/
  generation-jobs/
libs/infrastructure/src/lib/
  observability/
apps/api/src/app/
  common/
  modules/generation-jobs/
```

## Dev Agent Record

### Agent Model Used

Composer

### Debug Log References

- Story criada e implementada no mesmo fluxo a pedido do usuario para avancar direto para a 1.3.
- `pnpm add -w @nestjs/swagger @fastify/static` usado para documentacao OpenAPI com Fastify.
- Testes de Swagger ajustados para usar `FastifyAdapter` em vez do default Express do `@nestjs/testing`.
- Validacoes finais: `nx test contracts`, `nx test infrastructure`, `nx test api`, `nx run api-e2e:e2e`, `nx build api`, `nx run-many -t lint`.

### Completion Notes List

- Contratos compartilhados adicionados em `libs/contracts` para envelopes de API, `confidenceState` e fluxo de `generation-jobs`.
- Swagger configurado em `/docs` documentando `GET /health`, `POST /generation-jobs` e `GET /generation-jobs/:jobId`.
- Filtro global `ApiExceptionFilter` padroniza respostas de erro no formato `{ error: { code, message } }`.
- `GenerationJobLogger` emite logs estruturados JSON em criacao e atualizacao de status via repositorio Prisma.
- Endpoints de `generation-jobs` ficam documentados e retornam `501 Not Implemented` ate as historias 1.4/1.5.

### File List

- `_bmad-output/implementation-artifacts/1-3-definir-contratos-iniciais-da-api-e-observabilidade-minima-do-fluxo-principal.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `README.md`
- `package.json`
- `pnpm-lock.yaml`
- `apps/api/src/main.ts`
- `apps/api/src/app/app.module.ts`
- `apps/api/src/app/common/filters/api-exception.filter.ts`
- `apps/api/src/app/common/filters/api-exception.filter.spec.ts`
- `apps/api/src/app/config/swagger.spec.ts`
- `apps/api/src/app/modules/health/health.controller.ts`
- `apps/api/src/app/modules/health/health-response.dto.ts`
- `apps/api/src/app/modules/generation-jobs/generation-jobs.controller.ts`
- `apps/api/src/app/modules/generation-jobs/generation-jobs.controller.spec.ts`
- `apps/api/src/app/modules/generation-jobs/generation-jobs.module.ts`
- `apps/api/src/app/modules/generation-jobs/dto/api-envelope.dto.ts`
- `apps/api/src/app/modules/generation-jobs/dto/create-generation-job-request.dto.ts`
- `apps/api/src/app/modules/generation-jobs/dto/create-generation-job-response.dto.ts`
- `apps/api/src/app/modules/generation-jobs/dto/generation-job-status-response.dto.ts`
- `apps/api/src/app/modules/generation-jobs/dto/generation-result-payload.dto.ts`
- `libs/contracts/src/index.ts`
- `libs/contracts/src/lib/contracts.spec.ts`
- `libs/contracts/src/lib/api/api-error-response.ts`
- `libs/contracts/src/lib/api/api-success-response.ts`
- `libs/contracts/src/lib/common/confidence-state.ts`
- `libs/contracts/src/lib/generation-jobs/index.ts`
- `libs/contracts/src/lib/generation-jobs/create-generation-job-request.ts`
- `libs/contracts/src/lib/generation-jobs/create-generation-job-response.ts`
- `libs/contracts/src/lib/generation-jobs/generation-job-status-response.ts`
- `libs/contracts/src/lib/generation-jobs/generation-job-status.dto.ts`
- `libs/contracts/src/lib/generation-jobs/generation-result-payload.ts`
- `libs/infrastructure/src/lib/infrastructure.ts`
- `libs/infrastructure/src/lib/observability/generation-job-logger.ts`
- `libs/infrastructure/src/lib/observability/generation-job-logger.spec.ts`
- `libs/infrastructure/src/lib/observability/index.ts`
- `libs/infrastructure/src/lib/persistence/prisma/repositories/prisma-generation-job.repository.ts`

### Review Findings

- [x] [Review][Patch] Swagger documenta `201`/`200` em `generation-jobs`, mas os endpoints retornam `501 Not Implemented` [`apps/api/src/app/modules/generation-jobs/generation-jobs.controller.ts:37-67`]
- [x] [Review][Patch] `ApiExceptionFilter` não propaga o campo opcional `details` do envelope de erro arquitetural [`apps/api/src/app/common/filters/api-exception.filter.ts:38-43`]
- [x] [Review][Defer] `GenerationJobLogger` é instanciado com `new` no repositório, sem DI Nest [`libs/infrastructure/src/lib/persistence/prisma/repositories/prisma-generation-job.repository.ts:19`] — deferred, observabilidade mínima aceitável nesta fase
- [x] [Review][Defer] Ausência de teste e2e validando formato `{ error }` nos endpoints de `generation-jobs` — deferred, coberto parcialmente por testes unitários do filtro

## Change Log

- 2026-06-17: story 1.3 criada e iniciada a partir do pedido do usuario para avancar apos conclusao da 1.1.
- 2026-06-17: implementados contratos iniciais da API, Swagger em `/docs`, filtro global de erros e observabilidade estruturada de `GenerationJob`.
- 2026-06-17: code review story 1.3 — 2 patch, 2 defer, 4 dismissed; ACs 1–3 atendidos com ressalva na precisão do Swagger.
- 2026-06-17: patches do code review aplicados — Swagger alinhado ao `501` atual e `ApiExceptionFilter` passa a incluir `details`.