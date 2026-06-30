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
