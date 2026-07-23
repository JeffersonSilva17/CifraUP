# Deferred Work

## Deferred from: code review of 1-1-inicializar-a-fundacao-do-produto-para-o-fluxo-principal (2026-06-17)

- `api-e2e` executa `killPort` no teardown e pode encerrar processo local nao relacionado - padrao do scaffold Nx; aceitavel no bootstrap.
- `apps/web/project.json` declara `targets: {}` e depende exclusivamente de inferencia via plugin - builds e testes passam; revisitar se targets explicitos forem necessarios para CI.

## Deferred from: code review of 1-3-definir-contratos-iniciais-da-api-e-observabilidade-minima-do-fluxo-principal (2026-06-17)

- `GenerationJobLogger` instanciado com `new` no repositorio - aceitavel para observabilidade minima; evoluir para DI quando houver adapter formal.
- Ausencia de teste e2e do envelope `{ error }` em `/generation-jobs` - filtro coberto por teste unitario.

## Deferred from: code review of 1-2-configurar-persistencia-inicial-do-fluxo-de-geracao (2026-06-17)

- `package.json` inclui adicoes de tooling/dependencias (`lint`, `@eslint/js`, `@nx/eslint*`, `typescript-eslint`, `@fastify/static`, `@nestjs/swagger`) fora do escopo estrito da story 1.2 - mantido por agora para nao quebrar trabalho posterior ja aberto no workspace; tratar na consolidacao de escopo/commit da story responsavel.

## Deferred from: code review of 1-2-configurar-persistencia-inicial-do-fluxo-de-geracao (2026-06-18)

- `GenerationJobLogger` acoplado ao `PrismaGenerationJobRepository` - escopo da story 1.3; aceitavel na fase atual.
- Sem testes de integracao dos repositorios Prisma - story 1.2 permite validar sem Postgres vivo; cobrir ao wirear na 1.5.
- Erros brutos do Prisma (FK, UUID invalido, unique) nao traduzidos para dominio - deferred ate use cases HTTP.
- Barrel `@cifraup/infrastructure` reexporta `PrismaClient` - sem consumidor externo hoje; revisitar se houver import indevido.

## Deferred from: code review of 2-3-expor-confidence-state-e-revisao-recomendada-no-editor.md (2026-07-15)

- `regenerationAvailable` continua sem CTA de nova geracao no editor - mantido como trabalho futuro porque a historia 2.5 trata explicitamente o fluxo de baixa confianca com proximo passo e regeneracao.
