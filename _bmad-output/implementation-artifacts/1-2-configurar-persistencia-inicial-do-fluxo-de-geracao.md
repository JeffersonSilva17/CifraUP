# Story 1.2: Configurar persistencia inicial do fluxo de geracao

Status: done

## Story

Como equipe de produto,  
Quero deixar pronta a base de persistencia do fluxo de geracao inicial,  
Para que as historias do Epic 1 possam operar sobre entidades e repositorios coerentes com a arquitetura.

## Acceptance Criteria

1. Dado o backend base ja inicializado, quando a camada de persistencia inicial do fluxo principal for preparada, entao `Prisma` deve estar configurado com `PostgreSQL` conforme a arquitetura e deve existir a base de modelagem apenas para `SongReference`, `GenerationJob` e `GenerationResult`.
2. Dado que o dominio e os casos de uso nao podem depender do ORM, quando os repositorios iniciais forem criados, entao `PrismaClient` deve permanecer restrito a `libs/infrastructure` e controllers e casos de uso nao devem acessar `Prisma` diretamente.

## Tasks / Subtasks

- [x] Configurar a base de `Prisma + PostgreSQL` no backend (AC: 1)
  - [x] Adicionar `prisma` e `@prisma/client` ao workspace, sem introduzir outro ORM ou adapter paralelo.
  - [x] Criar `apps/api/prisma/schema.prisma` com datasource `postgresql`, generator de client e nomes fisicos em `snake_case`.
  - [x] Criar `apps/api/.env.example` com `DATABASE_URL` documentada para ambiente local.
- [x] Modelar a persistencia inicial do fluxo principal (AC: 1)
  - [x] Criar modelagem apenas para `SongReference`, `GenerationJob` e `GenerationResult`.
  - [x] Manter `GenerationJob` separado de `GenerationResult`, com enum de status coerente com a arquitetura.
  - [x] Garantir relacionamento entre as tres estruturas sem antecipar `SavedArrangement` ou `User`.
- [x] Definir contratos puros de dominio/aplicacao para persistencia (AC: 2)
  - [x] Criar entidades/tipos de dominio e portas de repositorio sem importar tipos Prisma fora de `libs/infrastructure`.
  - [x] Expor no maximo o que as historias seguintes vao precisar: leitura/escrita inicial de referencias, jobs e resultados.
  - [x] Preservar o boundary atual: controllers continuam sem dependencia de repositorios concretos ou de `PrismaClient`.
- [x] Implementar a primeira camada de infraestrutura de persistencia (AC: 2)
  - [x] Criar `PrismaService` e repositorios Prisma em `libs/infrastructure`.
  - [x] Mapear modelos Prisma para entidades/records de dominio sem transformar entidades em espelho do ORM.
  - [x] Exportar wiring suficiente para uso futuro sem acoplar `apps/api` a detalhes do schema.
- [x] Provar com testes e validacoes que a base de persistencia esta correta (AC: 1, 2)
  - [x] Escrever testes vermelhos primeiro para contratos e mapeamentos centrais.
  - [x] Validar `schema.prisma` e gerar o client Prisma.
  - [x] Rodar os testes e builds afetados, incluindo regressao do backend ja existente.

### Review Findings

- [x] [Review][Patch] Resolver placeholder invalido de `@scarf/scarf` em `allowBuilds` [pnpm-workspace.yaml:7]
- [x] [Review][Defer] Remover do change set da story 1.2 as adicoes de tooling/dependencias que pertencem a outra story (`lint`, `@eslint/js`, `@nx/eslint*`, `typescript-eslint`, `@fastify/static`, `@nestjs/swagger`) [package.json:8] — deferred para evitar quebrar trabalho posterior ja aberto no workspace; tratar na consolidacao de escopo/commit da story responsavel
- [x] [Review][Patch] Carregar `DATABASE_URL` no runtime da API antes do primeiro uso do `PrismaService`, porque `prisma.config.ts` cobre apenas o CLI do Prisma e nao o bootstrap do Nest [libs/infrastructure/src/lib/persistence/prisma/prisma.service.ts:7]
- [x] [Review][Patch] `PrismaPersistenceModule` registra cada repositorio duas vezes (classe concreta + `useClass` por token), criando instancias paralelas no Nest [libs/infrastructure/src/lib/persistence/prisma/prisma-persistence.module.ts:13-35]
- [x] [Review][Patch] `toGenerationJobStatusUpdateInput` so atualiza `failureReason`/`completedAt` quando presentes no input; transicoes como `failed` -> `completed` podem deixar `failureReason` obsoleto [libs/infrastructure/src/lib/persistence/prisma/mappers/prisma-generation.mapper.ts:108-123]
- [x] [Review][Patch] `prisma.config.ts` aponta para `apps/api/prisma/migrations`, mas nao existe migracao inicial; schema nao pode ser aplicado de forma reproduzivel em Postgres fresco [prisma.config.ts:8-9]
- [x] [Review][Defer] `GenerationJobLogger` acoplado ao `PrismaGenerationJobRepository` — escopo da story 1.3, nao da 1.2 [libs/infrastructure/src/lib/persistence/prisma/repositories/prisma-generation-job.repository.ts:14-19] — deferred, observabilidade minima aceitavel nesta fase
- [x] [Review][Defer] Sem testes de integracao dos repositorios Prisma — story permite validar boundaries sem Postgres vivo; cobrir na 1.5 ao wirear persistencia
- [x] [Review][Defer] Erros brutos do Prisma (FK, UUID invalido, P2002) nao traduzidos para erros de dominio — deferred ate controllers/use cases consumirem repositorios
- [x] [Review][Defer] Barrel `@cifraup/infrastructure` reexporta `PrismaClient` via `prisma-generated.ts` — risco futuro de vazamento, sem consumidor externo hoje

## Dev Notes

### Contexto da historia

- Esta e uma historia habilitadora para as proximas etapas do Epic 1. Ela prepara persistencia e boundaries, mas ainda nao implementa endpoints de `generation-jobs`, workflow de pipeline nem autenticacao.
- O frontend nao deve ganhar acesso a persistencia nesta historia. O impacto direto fica concentrado em `apps/api`, `libs/domain`, `libs/application` e `libs/infrastructure`.
- Como a historia 1.1 terminou com a fundacao do monorepo pronta, agora o principal risco e contaminar `apps/api` ou `libs/application` com detalhes do ORM.

### Inteligencia da historia anterior

- A historia 1.1 deixou o workspace `Nx` na raiz com `pnpm`, `apps/web`, `apps/api`, `libs/domain`, `libs/application`, `libs/infrastructure` e `libs/contracts`.
- O backend ja esta em `NestJS 11 + Fastify`, com `GET /health` testado e funcional. Nao quebrar esse endpoint ao introduzir persistencia.
- As libs `domain`, `application` e `infrastructure` existem, mas ainda estao com arquivos placeholder minimos. Esta historia deve substituir placeholders pelo minimo util de modelagem e persistencia.
- O commit mais recente no momento da criacao desta story e `6af3ae1 storie 1`, indicando que o bootstrap da historia 1.1 ja foi consolidado em git antes de prosseguir.

### Estado atual relevante do codigo

- `apps/api/src/app/app.module.ts` importa apenas `HealthModule`.
- `libs/domain/src/lib/domain.ts`, `libs/application/src/lib/application.ts` e `libs/infrastructure/src/lib/infrastructure.ts` ainda expõem apenas constantes placeholder.
- `tsconfig.base.json` ja publica aliases `@cifraup/domain`, `@cifraup/application`, `@cifraup/infrastructure` e `@cifraup/contracts`.
- Ainda nao existe `apps/api/prisma/` nem configuracao de ambiente para banco.

### Guardrails de implementacao

- `Prisma Client` pode existir apenas em `libs/infrastructure`. Nao importar `@prisma/client` em `apps/api`, `libs/domain` ou `libs/application`.
- `schema.prisma` deve viver em `apps/api/prisma/schema.prisma`, como definido na arquitetura.
- Usar `PostgreSQL` como provider do datasource. Nao substituir por `sqlite` so para facilitar testes.
- Nomes fisicos do banco devem seguir `snake_case` plural para tabelas e `snake_case` para colunas. A API publica continua em `camelCase`.
- Modelar somente `SongReference`, `GenerationJob` e `GenerationResult`. Nao antecipar `SavedArrangement`, `User`, auth, ownership ou pipeline externo.
- `GenerationJob` e `GenerationResult` devem permanecer separados fisica e semanticamente.
- Os repositorios devem expor contratos em `domain`/`application` e implementacoes concretas em `infrastructure`.
- Se nao houver banco local disponivel, a historia ainda deve entregar schema valido, client gerado e testes que provem mapping/boundaries sem depender de um Postgres vivo.

### Estrutura alvo sugerida

```text
apps/
  api/
    .env.example
    prisma/
      schema.prisma
libs/
  domain/
    src/lib/generation/
  application/
    src/lib/generation/
  infrastructure/
    src/lib/persistence/prisma/
```

- Em `libs/domain`, priorizar entidades, enums e interfaces puras.
- Em `libs/application`, priorizar portas reexportadas ou contratos de uso futuro, sem framework.
- Em `libs/infrastructure`, concentrar `PrismaService`, mappers e repositorios concretos.

### Modelagem minima esperada

- `SongReference`: representa a URL de origem e metadados basicos necessarios para correlacionar uma geracao.
- `GenerationJob`: representa o ciclo de processamento, com status como `pending`, `processing`, `completed`, `completed_with_review` e `failed`.
- `GenerationResult`: representa o artefato produzido por um job, separado do proprio job.
- Relacoes esperadas:
  - um `SongReference` pode originar multiplos `GenerationJob`
  - um `GenerationJob` pertence a um `SongReference`
  - um `GenerationJob` pode ter zero ou um `GenerationResult` inicial nesta fase

### Testing Requirements

- Seguir TDD real: primeiro criar teste falhando para o contrato/mapping principal antes da implementacao.
- Cobrir ao menos:
  - contratos de repositorio ou factories de dominio sem Prisma
  - mapeamento entre registros Prisma e entidades/records do dominio
  - validacao do schema Prisma
- Regressao minima obrigatoria:
  - `api` tests existentes
  - `api-e2e` smoke do `/health`
  - builds de `domain`, `application`, `infrastructure` e `api`

### Library / Framework Requirements

- `Prisma ORM`: usar a linha atual v7. O changelog oficial mostra `v7.7.0` como release mais recente em 2026-04-07.
- `PostgreSQL`: manter compatibilidade com a direcao arquitetural `17/18`, com preferencia por `18`.
- `NestJS` e `Fastify`: preservar o wiring existente; esta historia nao muda a plataforma HTTP.

### Referencias oficiais consultadas em 2026-06-16

- Prisma changelog: https://www.prisma.io/changelog
- Prisma schema overview: https://www.prisma.io/docs/orm/prisma-schema/overview
- Prisma PostgreSQL connector: https://www.prisma.io/docs/orm/core-concepts/supported-databases/postgresql
- Prisma schema reference: https://www.prisma.io/docs/orm/reference/prisma-schema-reference
- Prisma connection URLs: https://www.prisma.io/docs/orm/reference/connection-urls
- PostgreSQL release notes: https://www.postgresql.org/docs/release/
- PostgreSQL 18.0 release notes: https://www.postgresql.org/docs/release/18.0/

## Architecture Compliance

- Respeitar estritamente os boundaries `domain` / `application` / `infrastructure` / `interfaces`.
- `apps/api` pode compor modulos Nest e wiring futuro, mas nao pode importar `PrismaClient`.
- Entidades de dominio nao podem ser espelhos do schema Prisma; usar mapeamento explicito.
- O banco fisico pode usar `snake_case`; contratos HTTP futuros devem continuar em `camelCase`.
- `GenerationJob`, `GenerationResult` e `SavedArrangement` precisam continuar separados. Nesta historia, apenas os dois primeiros entram na persistencia.

## Project Structure Notes

- Os placeholders atuais podem ser substituidos por estrutura real, desde que os aliases `@cifraup/*` continuem validos.
- O backend ainda nao possui modulo de persistencia registrado no `AppModule`; se algum wiring Nest for necessario, mante-lo minimo e sem quebrar `HealthModule`.
- `apps/api-e2e` ja existe e deve permanecer verde.

## Git Intelligence Summary

- O historico recente indica bootstrap concentrado em uma historia so. Ainda nao ha padrao previo de persistencia para reaproveitar; esta historia estabelece o primeiro.
- O working tree contem prompts de review BMAD nao rastreados em `_bmad-output/implementation-artifacts/review-prompts/`. Nao limpar nem reorganizar isso nesta historia.

## References

- `_bmad-output/planning-artifacts/epics.md` - Epic 1 / Historia 1.2
- `_bmad-output/planning-artifacts/architecture.md` - stack, persistence direction, boundaries, naming, structure
- `_bmad-output/project-context.md` - rules de stack, boundaries, testing e anti-patterns
- `_bmad-output/implementation-artifacts/1-1-inicializar-a-fundacao-do-produto-para-o-fluxo-principal.md` - learnings da historia anterior

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- Story criada a partir da primeira entrada `backlog` em `sprint-status.yaml`.
- Analise previa consolidou o estado do workspace Nx e os learnings da historia 1.1 antes da implementacao.
- `corepack pnpm add -Dw prisma dotenv` e `corepack pnpm add -w @prisma/client @prisma/adapter-pg pg` usados para introduzir o stack real do Prisma 7.
- `pnpm-workspace.yaml` precisou liberar `prisma` e `@prisma/engines` em `allowBuilds` para o CLI funcionar dentro da politica de supply chain do workspace.
- O ciclo vermelho foi registrado com falhas em `domain:test`, `application:test` e `infrastructure:test` por modulos ainda inexistentes antes da implementacao.
- `corepack pnpm exec prisma validate` e `corepack pnpm exec prisma generate` confirmaram schema valido e client gerado em `libs/infrastructure/src/lib/generated/prisma`.
- `npx nx build application` e `npx nx build infrastructure` inicialmente falharam com `TS6059`; o fix foi declarar dependencias `workspace:*` nas libs buildable para respeitar o grafo do Nx.
- Validacoes finais executadas: `npx nx test domain`, `npx nx test application`, `npx nx test infrastructure`, `npx nx test api`, `npx nx run api-e2e:e2e`, `npx nx build domain`, `npx nx build application`, `npx nx build infrastructure`, `npx nx build api`, `corepack pnpm prisma:validate`, `corepack pnpm prisma:generate`.

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.
- Prisma 7 foi configurado com `prisma.config.ts`, `apps/api/prisma/schema.prisma` e `apps/api/.env.example`, mantendo `PostgreSQL` como provider e nomes fisicos em `snake_case`.
- A modelagem inicial ficou restrita a `SongReference`, `GenerationJob` e `GenerationResult`, com separacao explicita entre job e resultado e enum de status coerente com a arquitetura.
- `libs/domain` passou a expor entidades, inputs e interfaces de repositorio puros; `libs/application` passou a expor tokens de wiring para os repositorios.
- `libs/infrastructure` ganhou `PrismaService`, mappers de boundary, repositorios Prisma e um `PrismaPersistenceModule` pronto para wiring futuro sem acoplamento direto de controllers ao ORM.
- O client gerado do Prisma foi mantido dentro de `libs/infrastructure/src/lib/generated/prisma`, preservando a restricao do acesso ao `PrismaClient` na camada de infraestrutura.
- Todos os testes e builds afetados pela historia passaram, incluindo regressao do `/health` em `api` e `api-e2e`.

### File List

- `.gitignore`
- `_bmad-output/implementation-artifacts/1-2-configurar-persistencia-inicial-do-fluxo-de-geracao.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `apps/api/.env.example`
- `apps/api/prisma/schema.prisma`
- `libs/application/package.json`
- `libs/application/src/lib/application.spec.ts`
- `libs/application/src/lib/application.ts`
- `libs/application/src/lib/generation/index.ts`
- `libs/application/src/lib/generation/repository-tokens.ts`
- `libs/domain/src/lib/domain.spec.ts`
- `libs/domain/src/lib/domain.ts`
- `libs/domain/src/lib/generation/generation-job-status.ts`
- `libs/domain/src/lib/generation/generation-job.repository.ts`
- `libs/domain/src/lib/generation/generation-job.ts`
- `libs/domain/src/lib/generation/generation-result.repository.ts`
- `libs/domain/src/lib/generation/generation-result.ts`
- `libs/domain/src/lib/generation/index.ts`
- `libs/domain/src/lib/generation/song-reference.repository.ts`
- `libs/domain/src/lib/generation/song-reference.ts`
- `libs/infrastructure/package.json`
- `libs/infrastructure/src/lib/generated/prisma/browser.ts`
- `libs/infrastructure/src/lib/generated/prisma/client.ts`
- `libs/infrastructure/src/lib/generated/prisma/commonInputTypes.ts`
- `libs/infrastructure/src/lib/generated/prisma/enums.ts`
- `libs/infrastructure/src/lib/generated/prisma/internal/class.ts`
- `libs/infrastructure/src/lib/generated/prisma/internal/prismaNamespace.ts`
- `libs/infrastructure/src/lib/generated/prisma/internal/prismaNamespaceBrowser.ts`
- `libs/infrastructure/src/lib/generated/prisma/models.ts`
- `libs/infrastructure/src/lib/generated/prisma/models/GenerationJob.ts`
- `libs/infrastructure/src/lib/generated/prisma/models/GenerationResult.ts`
- `libs/infrastructure/src/lib/generated/prisma/models/SongReference.ts`
- `libs/infrastructure/src/lib/infrastructure.spec.ts`
- `libs/infrastructure/src/lib/infrastructure.ts`
- `libs/infrastructure/src/lib/persistence/prisma/index.ts`
- `libs/infrastructure/src/lib/persistence/prisma/mappers/prisma-generation.mapper.ts`
- `libs/infrastructure/src/lib/persistence/prisma/prisma-generated.ts`
- `libs/infrastructure/src/lib/persistence/prisma/prisma-persistence.module.ts`
- `libs/infrastructure/src/lib/persistence/prisma/prisma.service.ts`
- `libs/infrastructure/src/lib/persistence/prisma/repositories/prisma-generation-job.repository.ts`
- `libs/infrastructure/src/lib/persistence/prisma/repositories/prisma-generation-result.repository.ts`
- `libs/infrastructure/src/lib/persistence/prisma/repositories/prisma-song-reference.repository.ts`
- `package.json`
- `pnpm-lock.yaml`
- `pnpm-workspace.yaml`
- `prisma.config.ts`

## Change Log

- 2026-06-16: story 1.2 criada com contexto de persistencia, boundaries e guardrails de implementacao.
- 2026-06-16: implementada a base de persistencia com Prisma 7 + PostgreSQL, contratos puros de dominio/aplicacao, repositorios Prisma na infraestrutura e validacao completa de testes/builds.
- 2026-06-18: code review story 1.2 — 3 patches aplicados (providers Nest, limpeza de status update, migration inicial).
