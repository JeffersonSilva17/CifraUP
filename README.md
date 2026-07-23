# CifraUP

Monorepo Nx do MVP do CifraUP.

## Estrutura

- `apps/web`: frontend React + TypeScript
- `apps/api`: BFF/API NestJS 11 sobre Fastify 5
- `libs/domain`: contratos e regras de dominio
- `libs/application`: orquestracao de casos de uso
- `libs/infrastructure`: adapters e detalhes de integracao
- `libs/contracts`: contratos compartilhados entre frontend e backend

## Comandos uteis

```sh
corepack pnpm install
npx nx test web
npx nx test api
npx nx run api-e2e:e2e
npx nx build web
npx nx build api
```

## CI no GitHub

- Workflow: `.github/workflows/ci.yml`
- Disparos: `pull_request` para `main`, `push` em `main` e execucao manual
- Etapas: validacao do Prisma, lint, testes Nx, `api-e2e` e build

Se voce quiser bloquear merge quando algo falhar, ative branch protection na `main` e marque esse workflow como required check no GitHub.

## Documentacao da API

- OpenAPI/Swagger: `GET /docs`
- Contratos iniciais documentados: `POST /generation-jobs`, `GET /generation-jobs/:jobId`, `GET /health`

## Healthcheck

- Endpoint: `GET /health`
- Resposta:

```json
{
  "data": {
    "status": "ok"
  }
}
```
