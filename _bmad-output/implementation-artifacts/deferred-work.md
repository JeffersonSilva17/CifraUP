# Deferred Work

## Deferred from: code review of 1-1-inicializar-a-fundacao-do-produto-para-o-fluxo-principal (2026-06-17)

- `api-e2e` executa `killPort` no teardown e pode encerrar processo local não relacionado — padrão do scaffold Nx; aceitável no bootstrap.
- `apps/web/project.json` declara `targets: {}` e depende exclusivamente de inferência via plugin — builds e testes passam; revisitar se targets explícitos forem necessários para CI.

## Deferred from: code review of 1-3-definir-contratos-iniciais-da-api-e-observabilidade-minima-do-fluxo-principal (2026-06-17)

- `GenerationJobLogger` instanciado com `new` no repositório — aceitável para observabilidade mínima; evoluir para DI quando houver adapter formal.
- Ausência de teste e2e do envelope `{ error }` em `/generation-jobs` — filtro coberto por teste unitário.
## Deferred from: code review of 1-2-configurar-persistencia-inicial-do-fluxo-de-geracao (2026-06-17)

- `package.json` inclui adicoes de tooling/dependencias (`lint`, `@eslint/js`, `@nx/eslint*`, `typescript-eslint`, `@fastify/static`, `@nestjs/swagger`) fora do escopo estrito da story 1.2 - mantido por agora para nao quebrar trabalho posterior ja aberto no workspace; tratar na consolidacao de escopo/commit da story responsavel.

## Deferred from: code review of 1-2-configurar-persistencia-inicial-do-fluxo-de-geracao (2026-06-18)

- `GenerationJobLogger` acoplado ao `PrismaGenerationJobRepository` — escopo da story 1.3; aceitavel na fase atual.
- Sem testes de integracao dos repositorios Prisma — story 1.2 permite validar sem Postgres vivo; cobrir ao wirear na 1.5.
- Erros brutos do Prisma (FK, UUID invalido, unique) nao traduzidos para dominio — deferred ate use cases HTTP.
- Barrel `@cifraup/infrastructure` reexporta `PrismaClient` — sem consumidor externo hoje; revisitar se houver import indevido.
