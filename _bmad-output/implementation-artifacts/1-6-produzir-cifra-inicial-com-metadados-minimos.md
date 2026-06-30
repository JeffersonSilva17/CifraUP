# Story 1.6: Produzir Cifra Inicial com metadados minimos

Status: done

## Story

Como musico que enviou uma musica,  
Quero que o sistema resolva os metadados minimos e gere uma Cifra Inicial,  
Para que eu receba uma base tocavel sem comecar do zero.

## Acceptance Criteria

1. Dado um `GenerationJob` valido em processamento, quando o pipeline concluir com sucesso, entao o sistema deve gerar e persistir um `GenerationResult` separado do job e o resultado deve conter pelo menos a Cifra Inicial, metadados minimos, tom estimado e sugestao simples de capo quando aplicavel e o sistema deve manter `GenerationResult` separado de `SavedArrangement`.
2. Dado que a referencia da musica esteja ambigua ou insuficiente, quando o sistema detectar necessidade de confirmacao minima, entao ele deve retornar informacao suficiente para permitir confirmacao ou ajuste de metadados sem inflar o fluxo com cadastro extenso.

## Tasks / Subtasks

- [x] Evoluir contrato e persistencia do resultado inicial (AC: 1, 2)
  - [x] Estender `GenerationResult` no schema Prisma, dominio, mappers e contratos compartilhados para suportar metadados minimos e capo sem misturar isso em `GenerationJob`.
  - [x] Manter `GenerationResult` como recurso separado e vinculado por `generationJobId`, sem antecipar `SavedArrangement`, `User` ou ownership.
  - [x] Atualizar `GenerationResultPayload` para expor pelo menos `content`, `metadata.title`, `metadata.artist`, `metadata.key` e `metadata.capo`.
  - [x] Gerar migration Prisma, regenerar client e ajustar repositorios/testes de infraestrutura.
- [x] Introduzir o processamento assincrono do job via porta de pipeline (AC: 1, 2)
  - [x] Criar porta de aplicacao para processar um `GenerationJob` sem acoplar dominio ao provider externo.
  - [x] Implementar use case dedicado para carregar job + source reference, marcar `processing`, obter resultado do pipeline, persistir `GenerationResult` e finalizar o job como `completed`, `completed_with_review` ou `failed`.
  - [x] Implementar adapter inicial em `libs/infrastructure/pipeline/` que entregue uma Cifra Inicial minima e deterministica sem bloquear o fluxo por ausencia de provider definitivo.
  - [x] Garantir que falhas do pipeline atualizem o job para `failed` com `failureReason`, sem deixar job preso em `pending`/`processing`.
- [x] Disparar o processamento a partir do fluxo ja criado na 1.5 (AC: 1)
  - [x] Atualizar o fluxo de criacao do job para acionar o processamento em background sem transformar `POST /generation-jobs` em operacao longa.
  - [x] Preservar `201` imediato com `{ data: { jobId, status: 'pending' } }` e deixar o resultado aparecer apenas via polling.
  - [x] Evitar logica de pipeline no controller Nest; o controller apenas chama use cases/ports da aplicacao.
- [x] Preencher o polling com resultado e sinais de revisao (AC: 1, 2)
  - [x] Atualizar `GetGenerationJobStatusUseCase` para consultar `GenerationResultRepository` e popular `result`/`confidenceState`.
  - [x] Quando o resultado estiver consistente, retornar `status: completed` com `confidenceState: 'chordReady'`.
  - [x] Quando houver ambiguidade de metadados ou necessidade de validacao humana leve, retornar `status: completed_with_review` com `confidenceState: 'chordReadyWithReview'` e campos parciais/nulos onde a resolucao nao for confiavel.
  - [x] Nao introduzir UI de confirmacao ainda; apenas garantir que o contrato entregue dados suficientes para a 1.7 abrir esse contexto depois.
- [x] Preservar o frontend da 1.5 e preparar a entrega para a 1.7 (AC: 1, 2)
  - [x] Manter `UrlIntakeCard`, `Processing Status Strip` e polling na Home sem redirecionar para editor nesta story.
  - [x] Garantir que o hook de polling preserve em estado o payload completo do job concluido, inclusive `result` e `confidenceState`.
  - [x] Ajustar copy/testes minimos do status strip apenas se necessario para refletir `completed`/`completed_with_review` sem antecipar a tela do editor.
- [x] Validar regressao e qualidade (AC: 1, 2)
  - [x] TDD real em `application`, `infrastructure`, `api`, `api-e2e` e pontos necessarios de `web`.
  - [x] Cobrir caminho feliz `pending -> processing -> completed` com `GenerationResult` persistido.
  - [x] Cobrir caminho de revisao `pending -> processing -> completed_with_review` com metadados parciais.
  - [x] Cobrir caminho de falha `pending -> processing -> failed` com erro padronizado preservando o `jobId`.
  - [x] Rodar `nx test domain`, `nx test contracts`, `nx test application`, `nx test infrastructure`, `nx test api`, `nx test web`, `nx run api-e2e:e2e`, `nx build api`, `nx build web`.

### Review Findings

- [x] [Review][Patch] Barrel de contratos duplica tipos canonicos da feature [libs/contracts/src/lib/contracts.ts:36]
- [x] [Review][Patch] `key` arbitraria pode divergir da progressao gerada no resultado [libs/infrastructure/src/lib/pipeline/default-generation-pipeline.adapter.ts:35]
- [x] [Review][Patch] Fake Prisma do e2e nao simula unicidade nem foreign keys do fluxo real [apps/api-e2e/src/api/api.spec.ts:43]
- [x] [Review][Patch] Polling e2e usa janela fixa de 200 ms e tende a falhar em CI [apps/api-e2e/src/api/api.spec.ts:254]
- [x] [Review][Patch] Smoke e2e nao comprova a transicao `pending -> processing -> completed` exigida pela story [apps/api-e2e/src/api/api.spec.ts:254]
- [x] [Review][Patch] Barrel raiz de `@cifraup/infrastructure` expande desnecessariamente a superficie Prisma [libs/infrastructure/src/lib/infrastructure.ts:1]

## Dev Notes

### Contexto da historia

- Esta historia fecha o que a 1.5 deixou propositalmente incompleto: o job ja existe, o polling ja existe, mas `result` e `confidenceState` ainda saem `null`.
- O objetivo aqui e entregar o ciclo minimo de processamento que permita ao backend produzir um `GenerationResult` real o bastante para sustentar a 1.7.
- O risco principal e cair em um dos dois extremos:
  - manter um placeholder cosmetico que nao gera resultado util;
  - antecipar editor completo, `SavedArrangement`, auth, `Tab Sugestiva` ou fluxo de revisao de Epic 2.

### Inteligencia das historias anteriores

**Historia 1.2**
- `schema.prisma`, migration inicial e repositorios Prisma para `SongReference`, `GenerationJob` e `GenerationResult` ja existem.
- Hoje o model `GenerationResult` persiste apenas `content`; metadados e capo ainda nao existem no schema.
- `PrismaClient` continua restrito a `libs/infrastructure`.

**Historia 1.3**
- Os envelopes da API, `confidenceState` e DTOs Swagger ja foram introduzidos.
- `confidenceStates` existentes em `libs/contracts` sao: `chordReady`, `chordReadyWithReview`, `tabSuggestionUnavailable`, `regenerationAvailable`.
- O logger de jobs ja cobre criacao e update de status.

**Historia 1.4**
- A Home ja valida `sourceUrl` e permanece como ponto unico de entrada do fluxo principal.
- A regra compartilhada de URL esta espelhada entre `domain` e `contracts`; nao recriar validacao local.

**Historia 1.5**
- `POST /generation-jobs` ja cria `SongReference` + `GenerationJob` e retorna `201`.
- `GET /generation-jobs/:jobId` ja expoe polling consistente, mas ainda mapeia `result: null` e `confidenceState: null`.
- O frontend ja armazena `jobId`, faz polling e mantem separacao entre estado da URL e estado do job.

### Estado atual relevante do codigo

**`apps/api/prisma/schema.prisma`**
- Hoje `GenerationResult` possui apenas `content`, `generationJobId`, `createdAt` e `updatedAt`.
- Esta story precisa evoluir a modelagem para suportar metadados minimos e capo sem colapsar `GenerationJob` e `GenerationResult`.

**`libs/domain/src/lib/generation/generation-result.ts`**
- Hoje o dominio conhece apenas `content`.
- A estrutura precisa crescer de forma explicita para acomodar metadados minimos do resultado gerado.

**`libs/contracts/src/lib/generation-jobs/generation-result-payload.ts`**
- Hoje o payload ja carrega `metadata.title`, `metadata.artist` e `metadata.key`, mas ainda nao inclui `capo`.
- O contrato deve continuar enxuto e orientado a produto; evitar campos internos do provider/pipeline.

**`libs/application/src/lib/generation-jobs/get-generation-job-status.use-case.ts`**
- Hoje consulta apenas `GenerationJobRepository` e `SongReferenceRepository`.
- O use case precisa passar a ler `GenerationResultRepository` e preencher `result`/`confidenceState`.

**`apps/api/src/app/modules/generation-jobs/generation-jobs.module.ts`**
- Hoje injeta apenas `CreateGenerationJobUseCase` e `GetGenerationJobStatusUseCase`.
- Esta story provavelmente exigira novos providers/use cases para processamento e leitura de resultado.

**`apps/api/src/app/modules/generation-jobs/generation-jobs.controller.ts`**
- Hoje o controller cria o job e consulta o status.
- Preservar o controller fino; ele nao deve conhecer pipeline, Prisma nem heuristicas de metadados.

**`apps/web/src/features/generation-jobs/use-generation-job-polling.ts`**
- O hook ja guarda `job`, `currentStatus`, `jobId`, `errorMessage` e controla stale responses.
- Preservar essa separacao e usar o estado `job` para carregar `result` completo sem redirecionar ainda.

**`apps/web/src/features/generation-jobs/processing-status-strip.tsx`**
- Hoje ja diferencia `completed` e `completed_with_review`.
- A story pode ajustar mensagens, mas nao deve transformar o strip em editor nem em painel de metadados definitivo.

### Guardrails de implementacao

- O pipeline deve entrar por porta/adaptador, em `libs/application` + `libs/infrastructure/pipeline`, nunca direto no controller.
- Se ainda nao houver provider externo aprovado, implemente um adapter inicial deterministicamente testavel. O importante aqui e fechar o ciclo arquitetural `job -> pipeline -> result -> polling`, nao escolher o vendor final.
- `POST /generation-jobs` deve continuar rapido. Nao bloquear a resposta aguardando a geracao completa.
- O processamento deve atualizar o job para `processing` antes de persistir o resultado final.
- Em caso de sucesso:
  - persistir `GenerationResult`;
  - atualizar job para `completed` ou `completed_with_review`;
  - preencher `completedAt`.
- Em caso de falha:
  - nao persistir resultado inconsistente;
  - atualizar job para `failed` com `failureReason`;
  - manter o `jobId` consultavel.
- Nao usar `confidenceState` para introduzir concerns de `Tab Sugestiva` ainda. Nesta story, o foco e `chordReady` vs `chordReadyWithReview`.
- Nao criar tela/modal de confirmacao de metadados nesta story. A ambiguidade deve sair no contrato, nao em nova navegacao.
- `GenerationResult` e `SavedArrangement` devem continuar separados fisica e semanticamente.
- Nao importar `@prisma/client` fora de `libs/infrastructure`.

### Escopo explicito 1.5 vs 1.6 vs 1.7

| Entrega | 1.5 | 1.6 | 1.7 |
|---------|-----|-----|-----|
| Criar `GenerationJob` | Sim | Ja existe | Ja existe |
| Disparar processamento real do job | Nao | Sim | Ja pronto |
| Persistir `GenerationResult` | Nao | Sim | Ja pronto |
| Popular `result` no polling | Nao | Sim | Sim |
| Popular `confidenceState` no polling | Base nula | Sim | Sim |
| Resolver metadados minimos | Nao | Sim | Consome |
| Sugerir capo simples | Nao | Sim | Consome |
| Abrir editor com cifra | Nao | Nao | Sim |
| UX de confirmacao/ajuste de metadados | Nao | Contrato apenas | Sim/seguinte |

### Estrutura alvo sugerida

```text
apps/api/prisma/
  schema.prisma
  migrations/<timestamp>_generation_result_metadata/
apps/api/src/app/modules/generation-jobs/
  generation-jobs.controller.ts
  generation-jobs.controller.spec.ts
  generation-jobs.module.ts
  dto/generation-result-payload.dto.ts
  dto/generation-job-status-response.dto.ts
libs/domain/src/lib/generation/
  generation-result.ts
  generation-result.repository.ts
libs/application/src/lib/generation-jobs/
  create-generation-job.use-case.ts
  create-generation-job.use-case.spec.ts
  get-generation-job-status.use-case.ts
  get-generation-job-status.use-case.spec.ts
  process-generation-job.use-case.ts
  process-generation-job.use-case.spec.ts
  generation-pipeline.port.ts
libs/contracts/src/lib/generation-jobs/
  generation-result-payload.ts
  generation-job-status-response.ts
libs/infrastructure/src/lib/pipeline/
  generation-pipeline.adapter.ts
  generation-pipeline.adapter.spec.ts
libs/infrastructure/src/lib/persistence/prisma/
  mappers/prisma-generation.mapper.ts
  repositories/prisma-generation-result.repository.ts
apps/api-e2e/src/api/
  api.spec.ts
```

### UX e produto

**Referencia:** `ux-design-specification.md` (`Processing Status Strip`, `Chord Sheet Editor`, `Confidence Panel`) e PRD (`FR-3`, `FR-4`, `FR-5`).

**Resultado minimo esperado nesta story**
- Cifra inicial textual nao vazia.
- Metadados minimos com `title`, `artist`, `key` e `capo` quando houver base.
- Sinal de revisao via `completed_with_review` + `chordReadyWithReview` quando a referencia estiver ambigua ou parcial.
- Nenhuma tela adicional antes da 1.7.

**Importante para nao inflar escopo**
- O usuario ainda nao edita a cifra aqui.
- O sistema ainda nao entrega `Tab Sugestiva`.
- A Home continua como contexto do polling; o editor continua reservado para a 1.7.

### Contratos e comportamento esperado

**Fluxo esperado**
1. `POST /generation-jobs` continua retornando `201` com `jobId` e `status: pending`.
2. O processamento em background move o job para `processing`.
3. Ao concluir:
   - `completed` + `chordReady` quando metadados/cifra estiverem suficientemente consistentes;
   - `completed_with_review` + `chordReadyWithReview` quando houver ambiguidade ou campos parciais;
   - `failed` quando o pipeline nao conseguir produzir um resultado utilizavel.

**GET /generation-jobs/:jobId em sucesso pleno**
```http
HTTP/1.1 200 OK

{
  "data": {
    "jobId": "<uuid>",
    "status": "completed",
    "confidenceState": "chordReady",
    "sourceUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "failureReason": null,
    "result": {
      "content": "[G] [D] [Em] [C]\n...",
      "metadata": {
        "title": "Wonderwall",
        "artist": "Oasis",
        "key": "G",
        "capo": 2
      }
    },
    "createdAt": "2026-06-24T00:00:00.000Z",
    "updatedAt": "2026-06-24T00:00:06.000Z",
    "completedAt": "2026-06-24T00:00:06.000Z"
  }
}
```

**GET /generation-jobs/:jobId em sucesso com revisao**
```http
HTTP/1.1 200 OK

{
  "data": {
    "jobId": "<uuid>",
    "status": "completed_with_review",
    "confidenceState": "chordReadyWithReview",
    "sourceUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "failureReason": null,
    "result": {
      "content": "[Am] [F] [C] [G]\n...",
      "metadata": {
        "title": "Titulo a confirmar",
        "artist": null,
        "key": "Am",
        "capo": null
      }
    },
    "createdAt": "2026-06-24T00:00:00.000Z",
    "updatedAt": "2026-06-24T00:00:08.000Z",
    "completedAt": "2026-06-24T00:00:08.000Z"
  }
}
```

**Regra recomendada para ambiguidade**
- Use `completed_with_review` quando a cifra puder ser entregue, mas algum ponto relevante de metadados exigir confirmacao leve.
- Nao falhar o job apenas porque `artist` ou `capo` ficaram `null`, desde que a Cifra Inicial continue util.
- Reserve `failed` para ausencia de resultado utilizavel ou erro operacional do pipeline.

### Testing Requirements

- `domain`
  - cobrir a estrutura expandida de `GenerationResult` e invariantes basicas de status.
- `contracts`
  - validar shape atualizado de `GenerationResultPayload` e uso de `confidenceState`.
- `application`
  - testar processamento feliz para `completed`;
  - testar caminho de revisao para `completed_with_review`;
  - testar falha operacional para `failed`;
  - testar que `CreateGenerationJobUseCase` continua retornando rapido e apenas dispara o processamento.
- `infrastructure`
  - testar adapter do pipeline;
  - testar mappers/repositorio Prisma com metadata + capo;
  - testar persistence de `GenerationResult` separado do job.
- `api`
  - controller/DTOs devem refletir `result` real e `confidenceState`;
  - erro de pipeline nao pode vazar stack ou excecao crua.
- `api-e2e`
  - smoke de criacao seguido de polling ate estado terminal com `result` preenchido;
  - smoke de caminho `completed_with_review`.
- `web`
  - hook de polling deve preservar `job.result` e `confidenceState`;
  - UI atual nao deve quebrar quando o payload deixar de ser `null`.

### Library / Framework Requirements

- Reusar a stack atual: React 19, Vite 8, Vitest 4, NestJS 11, Fastify 5, Prisma 7, PostgreSQL.
- Nao introduzir fila externa, websocket, React Query, Zustand ou novo provider de IA por conveniencia.
- Se o processamento em background for in-process, usar mecanismo simples e controlado (`queueMicrotask`, `setTimeout(0)` ou port equivalente) com testes deterministas.
- Toda evolucao de schema exige migration versionada e client Prisma regenerado.

## Architecture Compliance

- `domain` continua puro e nao conhece provider/pipeline.
- `application` orquestra job, result e porta de pipeline.
- `infrastructure` implementa pipeline e Prisma.
- `apps/api` continua apenas compondo HTTP e DI.
- `apps/web` continua sem importar `@cifraup/domain` e sem misturar polling com estado do editor.

## Project Structure Notes

- O diretorio `libs/infrastructure/src/lib/pipeline/` ainda nao existe; esta story provavelmente o cria pela primeira vez.
- A modelagem nova deve evoluir o que ja existe, nao duplicar payload/result em outra pasta paralela.
- `apps/api-e2e/src/api/api.spec.ts` hoje usa `PrismaService` in-memory; preserve essa abordagem se ela continuar suficiente para provar o wiring do modulo.
- Nao mexer em `saved-arrangements`, auth ou rotas de editor nesta story.

## Git Intelligence Summary

- O historico consolidado em git ainda e raso (`6af3ae1 storie 1` como ultimo commit relevante visivel), entao o estado real do projeto esta mais bem representado pelos artefatos `1.4` e `1.5` do que pelo log.
- A `1.5` acabou de estabilizar o polling, o cliente HTTP e o `api-e2e`; esta story deve construir em cima desses ajustes, nao reabrir os problemas resolvidos ali.
- O working tree segue rico em mudancas nao consolidadas; evitar refactors cosméticos fora do fluxo de `generation-jobs`.

## References

- `_bmad-output/planning-artifacts/epics.md` - Epic 1 / Historia 1.6
- `_bmad-output/planning-artifacts/architecture.md` - pipeline boundary, `GenerationResult`, polling, contracts
- `_bmad-output/planning-artifacts/ux-design-specification.md` - Cifra Inicial, `Processing Status Strip`, `Chord Sheet Editor`, `Confidence Panel`
- `_bmad-output/planning-artifacts/prds/prd-CifraUP-2026-05-18/prd.md` - `FR-3`, `FR-4`, `FR-5`
- `_bmad-output/planning-artifacts/implementation-readiness-report-2026-06-15.md` - alerta para aprofundar cenarios de falha em `1.6`
- `_bmad-output/project-context.md` - stack, testing, anti-patterns e boundaries
- `_bmad-output/implementation-artifacts/1-5-criar-e-rastrear-o-generation-job.md`
- `_bmad-output/implementation-artifacts/1-4-permitir-entrada-de-url-e-validacao-inicial.md`
- `_bmad-output/implementation-artifacts/1-3-definir-contratos-iniciais-da-api-e-observabilidade-minima-do-fluxo-principal.md`
- `_bmad-output/implementation-artifacts/1-2-configurar-persistencia-inicial-do-fluxo-de-geracao.md`

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- Story 1.6 criada automaticamente a partir da primeira entrada `backlog` apos o fechamento da 1.5.
- O resolver Python da skill nao estava disponivel no ambiente; workflow resolvido manualmente a partir de `customize.toml`, `config.yaml` e dos artefatos BMAD existentes.
- Contexto consolidado com foco em `epics.md`, `architecture.md`, `ux-design-specification.md`, `project-context.md`, PRD e learnings da 1.5.
- `pnpm prisma generate`
- `npx nx test contracts --skipNxCache`
- `npx nx test application --skipNxCache`
- `npx nx test infrastructure --skipNxCache`
- `npx nx test api --skipNxCache`
- `npx nx test domain --skipNxCache`
- `npx nx test web --skipNxCache`
- `npx nx run api-e2e:e2e --skipNxCache`
- `npx nx build api --skipNxCache`
- `npx nx build web --skipNxCache`
- `npx nx reset`

### Completion Notes List

- `GenerationResult` passou a persistir `title`, `artist`, `key` e `capo`, mantendo separacao fisica de `GenerationJob` e sem antecipar `SavedArrangement`.
- O fluxo de criacao do job agora dispara processamento assincrono em background pela camada de aplicacao, com porta de pipeline e adapter inicial deterministico em `infrastructure`.
- O polling passou a retornar `result` e `confidenceState` reais para os estados `completed` e `completed_with_review`, e preserva `failed` com `failureReason`.
- O frontend da 1.5 nao precisou de ajuste estrutural; os testes do `web` confirmaram que o hook e o status strip continuam aceitando o payload completo.
- Testes e builds exigidos pela story foram executados com sucesso; o unico ruido observado foi instabilidade do daemon do Nx, contornada com `npx nx reset` e execucoes sequenciais.

### File List

- `apps/api/prisma/schema.prisma`
- `apps/api/prisma/migrations/20260629000000_generation_result_metadata/migration.sql`
- `apps/api/src/app/modules/generation-jobs/dto/generation-result-payload.dto.ts`
- `apps/api/src/app/modules/generation-jobs/generation-jobs.controller.spec.ts`
- `apps/api/src/app/modules/generation-jobs/generation-jobs.module.ts`
- `apps/api-e2e/src/api/api.spec.ts`
- `libs/contracts/src/lib/contracts.ts`
- `libs/contracts/src/lib/generation-jobs/generation-result-payload.ts`
- `libs/domain/src/lib/generation/generation-result.ts`
- `libs/application/src/lib/generation/index.ts`
- `libs/application/src/lib/generation/repository-tokens.ts`
- `libs/application/src/lib/generation-jobs/create-generation-job.use-case.ts`
- `libs/application/src/lib/generation-jobs/create-generation-job.use-case.spec.ts`
- `libs/application/src/lib/generation-jobs/generation-pipeline.port.ts`
- `libs/application/src/lib/generation-jobs/get-generation-job-status.use-case.ts`
- `libs/application/src/lib/generation-jobs/get-generation-job-status.use-case.spec.ts`
- `libs/application/src/lib/generation-jobs/index.ts`
- `libs/application/src/lib/generation-jobs/process-generation-job.use-case.ts`
- `libs/application/src/lib/generation-jobs/process-generation-job.use-case.spec.ts`
- `libs/infrastructure/src/lib/infrastructure.ts`
- `libs/infrastructure/src/lib/pipeline/index.ts`
- `libs/infrastructure/src/lib/pipeline/default-generation-pipeline.adapter.ts`
- `libs/infrastructure/src/lib/pipeline/default-generation-pipeline.adapter.spec.ts`
- `libs/infrastructure/src/lib/persistence/prisma/mappers/prisma-generation.mapper.ts`
- `libs/infrastructure/src/lib/generated/prisma/*`
- `_bmad-output/implementation-artifacts/1-6-produzir-cifra-inicial-com-metadados-minimos.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`

## Change Log

- 2026-06-24: story 1.6 criada com contexto de pipeline minimo, evolucao de contrato/persistencia do `GenerationResult` e preparacao do polling para resultado real.
- 2026-06-29: implementado o processamento assincrono do `GenerationJob`, persistencia de metadados minimos/capo em `GenerationResult`, adapter inicial de pipeline, retorno real no polling e cobertura de testes/builds da story.
