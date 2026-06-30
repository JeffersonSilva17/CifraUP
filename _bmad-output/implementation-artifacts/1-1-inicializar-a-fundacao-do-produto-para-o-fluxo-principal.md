# Story 1.1: Inicializar a fundacao do produto para o fluxo principal

Status: done

## Story

Como equipe de produto,  
Quero a estrutura base do monorepo e das aplicacoes inicializada conforme a arquitetura,  
Para que o fluxo principal possa ser implementado sem desvio de stack ou de boundaries.

## Acceptance Criteria

1. Dado o repositorio do projeto ainda sem codigo de aplicacao, quando a fundacao do projeto for criada, entao deve existir um monorepo `Nx` com `apps/web`, `apps/api`, `libs/domain`, `libs/application`, `libs/infrastructure` e `libs/contracts`.
2. Dado o bootstrap do backend, quando a fundacao da API for concluida, entao o backend deve estar configurado com `NestJS + Fastify`.
3. Dado o bootstrap do frontend, quando a fundacao do workspace for concluida, entao o frontend deve estar configurado com `React + TypeScript`.
4. Dado o backend inicializado, quando a aplicacao subir localmente, entao o projeto deve expor um endpoint de healthcheck funcional.
5. Dado a estrutura inicial do repositorio, quando as apps e libs forem geradas, entao os boundaries arquiteturais principais devem estar refletidos na estrutura de pastas.

## Tasks / Subtasks

- [x] Inicializar o workspace `Nx` integrado com `pnpm` (AC: 1, 5)
  - [x] Criar os arquivos-base de workspace na raiz (`package.json`, `pnpm-workspace.yaml`, `nx.json`, `tsconfig.base.json`, configs de lint/test/build conforme os geradores escolhidos).
  - [x] Garantir que os artefatos BMAD existentes permanecam fora do runtime e nao sejam movidos para `apps` ou `libs`.
- [x] Gerar a app `web` com `React + TypeScript` seguindo a estrutura arquitetural aprovada (AC: 1, 3, 5)
  - [x] Criar `apps/web` com entrypoint funcional e estrutura inicial alinhada ao blueprint da arquitetura (`src/main.tsx`, `src/app`, `src/shared`).
  - [x] Manter a regra de que UI contem composicao e estado de tela, nao regra de negocio.
- [x] Gerar a app `api` com `NestJS 11` e configurar `Fastify` como plataforma HTTP (AC: 1, 2, 4, 5)
  - [x] Criar `apps/api` com bootstrap Nest explicito sobre Fastify, nao Express.
  - [x] Adicionar um modulo/rota de healthcheck minima, preferencialmente `GET /health`.
  - [x] Padronizar a resposta do healthcheck no formato arquitetural de sucesso com `camelCase`.
- [x] Criar as libs-base e refletir os boundaries no repositorio (AC: 1, 5)
  - [x] Criar `libs/domain`, `libs/application`, `libs/infrastructure` e `libs/contracts`.
  - [x] Registrar convencoes minimas de uso por camada para evitar imports indevidos ja na fundacao.
  - [x] Preparar aliases/paths TypeScript e wiring de workspace para compartilhamento futuro sem duplicar contratos.
- [x] Adicionar verificacoes minimas para provar que a fundacao funciona (AC: 2, 3, 4)
  - [x] Incluir ao menos um teste/smoke check do endpoint de healthcheck.
  - [x] Garantir que `web` e `api` consigam ao menos executar `build` ou equivalente de scaffold sem exigir persistencia, auth ou pipeline nesta historia.

## Dev Notes

### Contexto da historia

- Esta e uma historia habilitadora. O objetivo e criar a fundacao do produto, nao iniciar persistencia, auth ou pipeline.
- O repositorio hoje contem apenas artefatos BMAD e nenhum codigo runtime de aplicacao. Isso reduz risco de regressao, mas aumenta a importancia de acertar a estrutura inicial.
- O primeiro backlog elegivel em `sprint-status.yaml` era `1-1-inicializar-a-fundacao-do-produto-para-o-fluxo-principal`; por ser a primeira historia do epic, `epic-1` deve ficar `in-progress`.

### Estado atual do repositorio

- `git log` mostra apenas o commit inicial `1ae6c57 primeiro commit`.
- `git status --short` mostra artefatos de planejamento/implementacao BMAD ainda nao rastreados. Nao os remover nem reorganizar como parte desta historia.
- `rg --files` mostra que ainda nao existem `apps/`, `libs/` nem arquivos de bootstrap de monorepo. A implementacao parte praticamente do zero.

### Guardrails de implementacao

- Usar `pnpm` como package manager do workspace. Nao trocar para `npm` ou `yarn`.
- Inicializar monorepo `Nx` integrado. A arquitetura e o `project-context.md` tratam isso como fundacao obrigatoria.
- `apps/api` deve usar `NestJS` sobre `Fastify`; nao aceitar o default `Express` do ecossistema Nest.
- Nao introduzir `Prisma`, `Supabase Auth`, filas, websocket ou pipeline de geracao nesta historia. Esses itens pertencem a historias posteriores.
- Nao colocar regra de negocio relevante em `apps/web` nem em controllers Nest. Nesta historia basta preparar a estrutura correta para isso.
- `libs/contracts` deve existir desde o inicio para evitar duplicacao futura entre frontend e backend.
- `libs/infrastructure` e o unico lugar autorizado futuramente para detalhes de ORM/adapters externos. Mesmo sem `Prisma` agora, a pasta precisa existir para consolidar esse boundary desde o bootstrap.
- JSON exposto pela API deve usar `camelCase`.
- O formato de sucesso da API deve seguir `{ data: ... }`. Para o healthcheck, manter isso desde o primeiro endpoint.

### Estrutura alvo minima

```text
apps/
  web/
  api/
libs/
  domain/
  application/
  infrastructure/
  contracts/
```

- Em `apps/web`, priorizar a base descrita pela arquitetura: `src/main.tsx`, `src/app`, `src/shared`.
- Em `apps/api`, priorizar bootstrap Nest e diretorio `src/app/modules/health`.
- Se os geradores do `Nx` produzirem estrutura levemente diferente, manter o spirit do boundary arquitetural e documentar qualquer desvio pequeno no PR/commit.

### Healthcheck

- O endpoint de healthcheck deve ser simples e confiavel, sem dependencias de banco, auth ou provider externo.
- Resposta recomendada:

```json
{
  "data": {
    "status": "ok"
  }
}
```

- Se houver enriquecimento adicional como timestamp ou service name, manter `camelCase` e nao adicionar acoplamento desnecessario.

### Testes

- Como esta historia define a fundacao, o teste mais importante e um smoke test do backend para o healthcheck.
- Nao compensar ausencia de teste de API com teste e2e pesado. Um teste de contrato/status/body para `GET /health` e suficiente para esta historia.
- Se o scaffold gerar testes-padrao irrelevantes, ajustar para algo alinhado ao contrato real do healthcheck.

### Sequencia sugerida de implementacao

1. Criar o workspace `Nx` integrado com `pnpm`.
2. Gerar `apps/web`.
3. Gerar `apps/api`.
4. Trocar/configurar explicitamente o HTTP adapter para `Fastify`.
5. Criar `libs/domain`, `libs/application`, `libs/infrastructure` e `libs/contracts`.
6. Adicionar o modulo de healthcheck.
7. Validar build/teste minimo de `web` e `api`.

### Riscos e armadilhas a evitar

- Gerar `NestJS` com `platform-express` por padrao e esquecer de migrar para `Fastify`.
- Criar `libs/shared` generica cedo demais e comecar a estacionar nela responsabilidades que a arquitetura ja separou.
- Adicionar persistencia nesta historia so por conveniencia do scaffold.
- Deixar o healthcheck fora do padrao de resposta REST definido para o produto.
- Misturar artefatos `_bmad-output` com diretorios de runtime do monorepo.

## Architecture Compliance

- Respeitar estritamente os boundaries `domain` / `application` / `infrastructure` / `interfaces`.
- `apps/web` fala com a API; `apps/api` compoe HTTP; `libs/application` orquestra; `libs/domain` define contratos e regras; `libs/infrastructure` implementa adapters.
- A fundacao deve preparar o caminho para os modulos por feature descritos na arquitetura: `auth`, `generation-jobs`, `saved-arrangements`, `health`.
- O bootstrap desta historia deve favorecer builds e deploys separados de `web` e `api`.

## Library / Framework Requirements

- `Nx`: usar linha atual major 22 da documentacao oficial. A arquitetura do projeto ja foi escrita com `Nx v22` como referencia.
- `React`: usar `React` com `TypeScript`; a documentacao oficial atual aponta React 19 como major atual, com docs da linha `19.2`.
- `NestJS`: usar `NestJS 11`, consistente com a arquitetura e com o guia oficial de migracao 10 -> 11.
- `Fastify`: usar linha atual v5 (`latest` docs em `v5.8.x` na consulta feita em 2026-06-15).
- `Prisma`: nao configurar nesta historia, mas manter compatibilidade estrutural para a historia 1.2. Observacao util para a proxima etapa: a release atual oficial consultada em 2026-06-15 e `Prisma ORM v7.7.0`.

### Referencias oficiais consultadas em 2026-06-15

- Nx docs: https://nx.dev/docs/getting-started/intro
- Nx changelog/release line 22: https://nx.dev/changelog
- React versions: https://react.dev/versions
- React 19: https://react.dev/blog/2024/12/05/react-19
- NestJS docs: https://docs.nestjs.com/
- NestJS migration guide v11: https://docs.nestjs.com/migration-guide
- Fastify docs latest: https://fastify.io/docs/latest/
- Fastify getting started: https://fastify.io/docs/latest/Guides/Getting-Started/
- Prisma changelog: https://www.prisma.io/changelog

## Project Structure Notes

- Nao ha arquivos de aplicacao existentes para atualizar; a maior parte do trabalho sera criacao de estrutura nova.
- Os diretorios `_bmad` e `_bmad-output` ja existem e devem continuar segregados do codigo executavel.
- O blueprint arquitetural descreve estrutura mais detalhada para o futuro, mas nesta historia basta garantir a fundacao correta e um primeiro endpoint real funcionando.

## Git Intelligence Summary

- Historico atual praticamente vazio: apenas um commit inicial.
- Como nao existe implementacao previa, nao ha learnings de historias anteriores para reaproveitar.
- Existem arquivos BMAD nao rastreados no working tree; trata-los como contexto do projeto, nao como alvo de limpeza.

## References

- `_bmad-output/planning-artifacts/epics.md` - Epic 1 / Historia 1.1
- `_bmad-output/planning-artifacts/architecture.md` - Starter template, stack, boundaries, project structure, API patterns
- `_bmad-output/planning-artifacts/ux-design-specification.md` - desktop-first, hierarquia de interface e guardrails de acessibilidade
- `_bmad-output/planning-artifacts/prds/prd-CifraUP-2026-05-18/prd.md` - visao do MVP e escopo funcional
- `_bmad-output/project-context.md` - regras de stack, boundaries, testing e anti-patterns

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- `sprint-status.yaml` lido integralmente para selecao automatica da proxima historia.
- Nenhum script Python da skill foi executado porque `python` nao estava disponivel no ambiente; a resolucao de customizacao foi feita manualmente conforme fallback da skill.
- `corepack pnpm install` usado na raiz para entregar o workspace final com `pnpm`.
- Teste vermelho registrado primeiro em `apps/api-e2e/src/api/api.spec.ts`, falhando com `404` antes da implementacao do `/health`.
- Validacoes executadas no workspace final: `npx nx test api`, `npx nx run api-e2e:e2e`, `npx nx test web`, `npx nx test contracts`, `npx nx test domain`, `npx nx test application`, `npx nx test infrastructure`, `npx nx build api`, `npx nx build web`, `npx nx build contracts`, `npx nx build domain`, `npx nx build application`, `npx nx build infrastructure`.
- `npx nx reset` executado apos promover o workspace para a raiz para limpar o daemon/cache do Nx.

### Completion Notes List

- Workspace `Nx v22` promovido para a raiz com `pnpm`, `apps/web`, `apps/api`, `libs/domain`, `libs/application`, `libs/infrastructure` e `libs/contracts`.
- `apps/api` foi configurada com `NestJS 11` sobre `Fastify`, sem `platform-express`, e passou a expor `GET /health` retornando `{ data: { status: 'ok' } }`.
- `apps/api-e2e` cobre o smoke test do healthcheck; `apps/api` tambem ganhou teste unitario do controller.
- `apps/web` recebeu um shell inicial com `app/layout`, `app/providers`, `features/url-intake` e `shared/components|styles`, preservando a separacao entre interface e regra de negocio.
- As libs base receberam package names `@cifraup/*`, tags por camada e marcadores minimos de boundary para apoiar evolucao futura sem ambiguidade.
- `README.md` foi reescrito para o contexto do projeto e o workspace final foi validado com testes e builds no layout definitivo.

### File List

- `.editorconfig`
- `.gitignore`
- `.prettierignore`
- `.prettierrc`
- `.vscode/extensions.json`
- `README.md`
- `apps/api/project.json`
- `apps/api/src/app/app.module.ts`
- `apps/api/src/app/modules/health/health.controller.spec.ts`
- `apps/api/src/app/modules/health/health.controller.ts`
- `apps/api/src/app/modules/health/health.module.ts`
- `apps/api/src/main.ts`
- `apps/api-e2e/src/api/api.spec.ts`
- `apps/web/project.json`
- `apps/web/src/app/app.spec.tsx`
- `apps/web/src/app/app.tsx`
- `apps/web/src/app/layout/app-shell.tsx`
- `apps/web/src/app/layout/page-container.tsx`
- `apps/web/src/app/providers/theme-provider.tsx`
- `apps/web/src/features/url-intake/url-intake-card.tsx`
- `apps/web/src/main.tsx`
- `apps/web/src/shared/components/status-card.tsx`
- `apps/web/src/shared/styles/tokens.css`
- `apps/web/src/styles.css`
- `jest.config.ts`
- `jest.preset.js`
- `libs/application/package.json`
- `libs/application/project.json`
- `libs/application/src/lib/application.spec.ts`
- `libs/application/src/lib/application.ts`
- `libs/contracts/package.json`
- `libs/contracts/project.json`
- `libs/contracts/src/index.ts`
- `libs/contracts/src/lib/contracts.spec.ts`
- `libs/contracts/src/lib/contracts.ts`
- `libs/contracts/src/lib/health-response.ts`
- `libs/domain/package.json`
- `libs/domain/project.json`
- `libs/domain/src/lib/domain.spec.ts`
- `libs/domain/src/lib/domain.ts`
- `libs/infrastructure/package.json`
- `libs/infrastructure/project.json`
- `libs/infrastructure/src/lib/infrastructure.spec.ts`
- `libs/infrastructure/src/lib/infrastructure.ts`
- `nx.json`
- `package.json`
- `pnpm-lock.yaml`
- `pnpm-workspace.yaml`
- `tsconfig.base.json`
- `vitest.workspace.ts`
- `_bmad-output/implementation-artifacts/1-1-inicializar-a-fundacao-do-produto-para-o-fluxo-principal.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`

### Review Findings

- [x] [Review][Patch] `bootstrap()` sem tratamento de falha de inicialização [`apps/api/src/main.ts:20`]
- [x] [Review][Patch] `PORT` inválido no ambiente resulta em `NaN` e falha silenciosa [`apps/api/src/main.ts:14`]
- [x] [Review][Patch] Boundaries arquiteturais sem enforcement — apenas tags Nx e strings, sem `@nx/enforce-module-boundaries` [`nx.json`]
- [x] [Review][Patch] `defaultBase` do Nx aponta para `master`, mas o repositório usa outra branch default [`nx.json:3`]
- [x] [Review][Defer] `api-e2e` executa `killPort` no teardown e pode encerrar processo local não relacionado [`apps/api-e2e/src/support/global-teardown.ts:7`] — deferred, padrão do scaffold Nx
- [x] [Review][Defer] `apps/web/project.json` declara `targets: {}` e depende exclusivamente de inferência via plugin [`apps/web/project.json:8`] — deferred, builds e testes passam via plugin Vite

## Change Log

- 2026-06-15: inicializado o monorepo Nx com `pnpm`, criadas `web` e `api`, adicionadas as quatro libs-base, configurado `NestJS + Fastify`, implementado `GET /health` com testes e validado build/test no workspace final.
- 2026-06-17: code review story 1.1 — 4 patch, 2 defer, 3 dismissed; ACs 1–4 atendidos; AC5 parcialmente atendido (estrutura ok, enforcement pendente).
- 2026-06-17: patches do code review aplicados — `main.ts` com validação de `PORT` e `.catch()`, `defaultBase` corrigido para `main`, ESLint com `@nx/enforce-module-boundaries` configurado.
