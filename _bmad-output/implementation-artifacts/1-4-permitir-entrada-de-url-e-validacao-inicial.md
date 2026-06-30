# Story 1.4: Permitir entrada de URL e validacao inicial

Status: done

## Story

Como musico casual/intermediario,  
Quero colar uma URL valida de YouTube na Home e receber validacao imediata,  
Para que eu saiba rapidamente se posso iniciar a geracao.

## Acceptance Criteria

1. Dado que o usuario acessa a Home, quando ele visualiza a tela inicial, entao deve existir um campo dominante para colar a URL de Origem e deve existir um CTA principal para iniciar a geracao.
2. Dado que o usuario informa uma URL invalida ou nao suportada, quando tenta iniciar o fluxo, entao o sistema deve exibir erro claro no mesmo contexto da Home e nao deve redirecionar o usuario para outra tela.
3. Dado que o usuario informa uma URL valida, quando submete a entrada, entao o frontend deve chamar `POST /generation-jobs` com `{ sourceUrl }` conforme contrato em `libs/contracts`.

## Tasks / Subtasks

- [x] Definir regras canonicas de URL de origem (AC: 2, 3)
  - [x] Criar `libs/domain/src/lib/generation/source-url.ts` com `normalizeSourceUrl()`, `isSupportedSourceUrl()` e `extractYoutubeVideoId()` puros.
  - [x] Criar espelho em `libs/contracts/src/lib/generation-jobs/source-url-validation.ts` com as mesmas regras para o frontend (padrao de `generationJobStatuses` / `generationJobStatusValues`).
  - [x] Aceitar no minimo: `youtube.com/watch?v=`, `youtu.be/`, `youtube.com/shorts/`.
  - [x] Rejeitar vazio, host nao-YouTube, ID ausente/malformado; aplicar trim antes de validar.
  - [x] Exportar nos barrels `libs/domain/src/lib/generation/index.ts` e `libs/contracts/src/lib/generation-jobs/index.ts`.
  - [x] Testes com fixtures compartilhados entre `domain` e `contracts`.
- [x] Implementar validacao server-side no BFF (AC: 2)
  - [x] Criar helper de aplicacao fino em `libs/application/src/lib/generation-jobs/validate-source-url-submission.ts` que delega ao dominio e lanca erro de dominio tipado para URL invalida.
  - [x] Atualizar `generation-jobs.controller.ts`: validar `sourceUrl` antes de qualquer logica futura; URL invalida -> `400` via `BadRequestException` mapeado pelo `ApiExceptionFilter`.
  - [x] Manter `POST /generation-jobs` sem criar/persistir `GenerationJob`; URL valida continua retornando `501 Not Implemented` ate a historia 1.5.
  - [x] Atualizar Swagger do `POST` para documentar `400` (validacao) alem do `501` atual.
  - [x] Atualizar `generation-jobs.controller.spec.ts` para cobrir `400` e preservar `501` em URL valida.
- [x] Construir a URL Intake Bar na Home (AC: 1, 2)
  - [x] Criar `url-intake-bar.tsx` com campo URL, CTA "Gerar cifra", estados UX e erro contextual.
  - [x] Criar `use-url-intake.ts` para estado local (`idle` | `typing` | `valid` | `invalid` | `submitting`) sem misturar estado de job.
  - [x] Refatorar `url-intake-card.tsx` para compor `UrlIntakeBar` + copy de valor do produto.
  - [x] Atualizar `app.tsx` e `app.spec.tsx` com copy de Home do MVP (sair do texto de bootstrap da 1.1).
  - [x] Adicionar estilos em `styles.css` para input, CTA e erro usando tokens existentes (`--accent-dark`, `--text-muted`, `--border`).
  - [x] Garantir a11y: `label` explicita, `aria-invalid`, `aria-describedby`, submit por Enter, foco visivel.
- [x] Integrar frontend com o BFF (AC: 3)
  - [x] Criar `apps/web/src/shared/lib/api-client.ts` (parse de envelope `{ data }` / `{ error }`).
  - [x] Criar `apps/web/src/shared/lib/generation-jobs-api.ts` com `submitGenerationJob(sourceUrl)`.
  - [x] Criar `apps/web/.env.example` com `VITE_API_BASE_URL=http://localhost:3000`.
  - [x] Configurar proxy em `vite.config.mts` (`/generation-jobs` -> `http://localhost:3000`) ou CORS minimo em `apps/api/src/main.ts` para dev local.
  - [x] Validar URL no cliente via `@cifraup/contracts` antes do POST; em URL valida, chamar API e tratar `501` sem sair da Home.
- [x] Validar regressao e qualidade (AC: 1, 2, 3)
  - [x] TDD: testes vermelhos antes da implementacao em cada camada.
  - [x] Rodar: `nx test domain`, `nx test contracts`, `nx test application`, `nx test api`, `nx test web`, `nx run api-e2e:e2e`, `nx build web`, `nx build api`, `nx run-many -t lint`.

### Review Findings

- [x] [Review][Patch] `POST /generation-jobs` sem `sourceUrl` valida responde `500` em vez de `400`, porque `body.sourceUrl` pode chegar `undefined`/`null` e a validacao atual chama `trim()` sem type guard [apps/api/src/app/modules/generation-jobs/generation-jobs.controller.ts:47]
- [x] [Review][Patch] `apps/web/.env.example` instrui `VITE_API_BASE_URL=http://localhost:3000`, o que bypassa o proxy do Vite configurado nesta story e tende a quebrar o fluxo local por CORS [apps/web/.env.example:1]
- [x] [Review][Patch] A validacao client/server aceita pseudo-schemes como `httpx://youtube.com/watch?v=dQw4w9WgXcQ`, porque trata qualquer prefixo iniciado por `http` como URL parseavel valida [libs/domain/src/lib/generation/source-url.ts:15]
- [x] [Review][Patch] Uma resposta atrasada de submit pode sobrescrever o estado de uma URL nova digitada pelo usuario, porque o hook aplica `setStatus`/`setInfoMessage` apos o `await` sem verificar se o input atual ainda corresponde a requisicao concluida [apps/web/src/features/url-intake/use-url-intake.ts:42]
- [x] [Review][Patch] O CTA `Gerar cifra` nao ganhou estilo de foco visivel, embora a story exija navegacao por teclado com foco claro [apps/web/src/styles.css:80]

## Dev Notes

### Contexto da historia

- Cobre **FR1** e **FR2** do PRD: entrada por URL na Home e validacao de formato antes do processamento.
- Primeira historia do Epic 1 com entrega direta ao usuario final. As historias 1.1–1.3 prepararam monorepo, persistencia, contratos API e observabilidade.
- Esta historia entrega a **Home acionavel** e a **validacao inicial** client/server. Nao entrega criacao de job, polling, processamento, editor nem autenticacao.
- Risco principal: antecipar escopo da 1.5 (persistir `GenerationJob`, retornar `jobId`) ou da 1.7 (`Processing Status Strip`, navegacao para editor).

### Inteligencia das historias anteriores

**Historia 1.1**
- `apps/web` com `AppShell`, `PageContainer`, `ThemeProvider`, Vitest + Testing Library.
- `UrlIntakeCard` criado como placeholder de bootstrap — ainda nao e intake real.
- ESLint: `scope:web` so pode depender de `layer:contracts`.

**Historia 1.2**
- Entidades `SongReference`, `GenerationJob`, `GenerationResult` e repositorios Prisma prontos.
- `PrismaClient` restrito a `libs/infrastructure`; controllers nao acessam ORM.
- Padrao de enum duplicado domain/contracts com testes paralelos.

**Historia 1.3**
- Contratos em `libs/contracts`: `CreateGenerationJobRequest`, envelopes `{ data }` / `{ error }`.
- `GenerationJobsModule` registrado em `AppModule`; `ApiExceptionFilter` global ativo.
- `POST /generation-jobs` e `GET /generation-jobs/:jobId` documentados no Swagger (`/docs`), ambos retornam `501`.
- Review 1.3 corrigiu Swagger para refletir `501` e filtro para propagar `details`.

### Estado atual dos arquivos a modificar

**`apps/web/src/features/url-intake/url-intake-card.tsx`**
- Hoje: grid de tres `StatusCard` informativos sobre monorepo.
- Mudanca: compositor da Home com `UrlIntakeBar` e texto de valor do produto.
- Preservar: export `UrlIntakeCard` usado por `app.tsx`.

**`apps/web/src/app/app.tsx`**
- Hoje: headline "Fundacao do fluxo principal pronta para evolucao".
- Mudanca: copy de Home MVP (acao unica, colar URL, gerar cifra).
- Preservar: composicao `ThemeProvider` -> `AppShell` -> `PageContainer` -> feature.

**`apps/web/src/app/app.spec.tsx`**
- Hoje: assertiva do headline de bootstrap.
- Mudanca: assertivas da nova Home (campo URL, CTA, sem redirect em erro).

**`apps/web/vite.config.mts`**
- Hoje: porta `4200`, sem proxy para API.
- Mudanca: proxy dev para `POST /generation-jobs` ou documentar CORS alternativo.

**`apps/api/src/app/modules/generation-jobs/generation-jobs.controller.ts`**
- Hoje: `void body` + `NotImplementedException` para qualquer POST.
- Mudanca: validar `sourceUrl` via application/domain; `400` se invalida; `501` se valida.
- Preservar: assinatura Swagger, envelope de resposta, `GET :jobId` inalterado (501).

**`apps/api/src/app/modules/generation-jobs/dto/create-generation-job-request.dto.ts`**
- Hoje: apenas `@ApiProperty` em `sourceUrl`, sem validacao runtime.
- Mudanca: pode ganhar decorators leves, mas regra de negocio fica em dominio (nao regex no DTO).

**`apps/api/src/main.ts`**
- Hoje: Fastify + Swagger, sem CORS.
- Mudanca opcional: registrar `@fastify/cors` para `http://localhost:4200` se nao usar proxy Vite.

**`libs/domain/src/lib/generation/index.ts`**
- Hoje: exporta entidades e repositorios de geracao.
- Mudanca: exportar `source-url.ts`.

**`libs/contracts/src/lib/generation-jobs/index.ts`**
- Hoje: exporta tipos de request/response de jobs.
- Mudanca: exportar validacao espelhada de URL.

### Guardrails de implementacao

- Regra de URL suportada: **dominio canonico** + **espelho em contracts** para web. Nunca regex de negocio dentro de JSX.
- `apps/web` **nao importa** `@cifraup/domain` (boundary ESLint). Usar `@cifraup/contracts`.
- Controller Nest: validar entrada, delegar regra ao dominio/application, retornar response — sem Prisma, sem pipeline.
- `POST /generation-jobs` nesta historia: valida e retorna `501` para URL valida. **Nao** retornar `201` com `jobId` (escopo 1.5).
- Erros permanecem **inline na Home**; sem React Router, sem redirect, sem tela 5.2 de confirmacao de metadados (FR3 e futura).
- Nao criar `apps/web/features/generation-jobs` (polling e da 1.5+).
- Nao implementar `Processing Status Strip`, pipeline, `GenerationResult`, editor, Supabase Auth.
- Preservar `GET /health`, Swagger `/docs`, testes `api-e2e` verdes.
- `class-validator` **nao esta instalado** no workspace; preferir validacao via funcoes puras de dominio + `BadRequestException` em vez de introduzir stack paralela sem necessidade.
- Mensagens de erro em portugues claro para o usuario; codigos de API em ingles (`validation_error`).

### Escopo explicito 1.4 vs 1.5 vs 1.7

| Entrega | 1.4 | 1.5 | 1.7 |
|---------|-----|-----|-----|
| URL Intake Bar na Home | Sim | — | — |
| Validacao client + server | Sim | Revalida no use case | — |
| Frontend chama `POST /generation-jobs` | Sim | — | — |
| `400` para URL invalida | Sim | Sim | — |
| `501` / stub para URL valida | Sim | Substitui por `201` | — |
| Criar/persistir `GenerationJob` | Nao | Sim | — |
| Retornar `jobId` | Nao | Sim | — |
| `GET /generation-jobs/:jobId` | Nao | Sim | — |
| Polling / estado remoto do job | Nao | Sim | — |
| Processing Status Strip | Nao | Parcial | Sim |
| Abrir editor com cifra | Nao | Nao | Sim |

### Estrutura alvo

```text
libs/domain/src/lib/generation/
  source-url.ts
  source-url.spec.ts
libs/application/src/lib/generation-jobs/
  validate-source-url-submission.ts
  validate-source-url-submission.spec.ts
  index.ts
libs/contracts/src/lib/generation-jobs/
  source-url-validation.ts
  source-url-validation.spec.ts
apps/web/
  .env.example
  src/features/url-intake/
    url-intake-bar.tsx
    url-intake-bar.spec.tsx
    url-intake-card.tsx
    url-intake-card.spec.tsx
    use-url-intake.ts
  src/shared/lib/
    api-client.ts
    api-client.spec.ts
    generation-jobs-api.ts
    generation-jobs-api.spec.ts
apps/api/src/app/modules/generation-jobs/
  generation-jobs.controller.ts
  generation-jobs.controller.spec.ts
```

### UX — URL Intake Bar e Home

**Referencia:** `ux-design-specification.md` (URL Intake Bar), `ux-definition-2026-05-18.md` (5.1 Home / Entrada).

**Home deve conter:**
- Campo dominante para colar URL (protagonista visual abaixo do hero).
- CTA principal: **Gerar cifra**.
- Explicacao curta de valor (1–2 frases).
- Aviso discreto: dedilhado/tablatura so em casos suportados.

**Copy sugerida (ajustavel na implementacao):**
- Titulo: "Transforme um video do YouTube em cifra editavel"
- Descricao: "Cole a URL da musica e gere uma cifra inicial para revisar e salvar."
- Label do campo: "URL do YouTube"
- Placeholder: "https://www.youtube.com/watch?v=..."
- CTA: "Gerar cifra"
- Erro invalido: "Nao foi possivel validar a URL. Use um link de video do YouTube."
- Erro de rede: "Nao foi possivel conectar ao servidor. Tente novamente."
- Pos-501 (valida, backend ainda nao cria job): mensagem neutra na Home, sem redirect — ex.: "URL valida. A geracao completa sera habilitada na proxima etapa."

**Estados do componente:** vazio, digitando, URL valida, URL invalida, processando.

**A11y minima (WCAG 2.1 AA):**
- `label` associada ao input (`htmlFor` / `id`).
- Erro em elemento com `role="alert"` ou `aria-live="polite"`.
- `aria-invalid="true"` quando invalida; `aria-describedby` apontando para mensagem de erro.
- CTA e input navegaveis por teclado; Enter submete quando valido.
- Contraste de erro usando token existente ou variante derivada de `--text-main` / vermelho queimado da UX spec.

### Formatos de URL suportados (MVP)

| Formato | Exemplo valido |
|---------|----------------|
| Watch | `https://www.youtube.com/watch?v=dQw4w9WgXcQ` |
| Short link | `https://youtu.be/dQw4w9WgXcQ` |
| Shorts | `https://www.youtube.com/shorts/dQw4w9WgXcQ` |

**Casos de teste obrigatorios (fixtures compartilhados):**
- URL valida com `www` e sem `www`
- `youtu.be` com e sem `https://`
- Shorts com ID de 11 caracteres
- Rejeitar: string vazia, `https://google.com`, `not-a-url`, `youtube.com` sem video ID, `watch?v=` sem ID

**Normalizacao:** `trim()` de espacos; opcionalmente remover trailing slash. Nao resolver metadados nem canonicalizar query params alem do necessario para extrair ID.

### Contrato API

**Request**
```http
POST /generation-jobs
Content-Type: application/json

{ "sourceUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }
```

**Resposta invalida (esta historia)**
```http
HTTP/1.1 400 Bad Request

{
  "error": {
    "code": "validation_error",
    "message": "sourceUrl must be a valid YouTube URL",
    "details": { "sourceUrl": "must be a valid YouTube URL" }
  }
}
```

**Resposta valida (ate historia 1.5)**
```http
HTTP/1.1 501 Not Implemented

{
  "error": {
    "code": "not_implemented",
    "message": "Generation job submission will be implemented in upcoming stories"
  }
}
```

O frontend satisfaz AC3 ao **disparar o POST** com body correto apos validacao client-side. Resposta `501` e esperada nesta fase.

### Padrao de implementacao do cliente HTTP

```typescript
// apps/web/src/shared/lib/generation-jobs-api.ts — orientacao
import type { ApiErrorResponse, ApiSuccessResponse, CreateGenerationJobRequest, CreateGenerationJobResponse } from '@cifraup/contracts';

export async function submitGenerationJob(sourceUrl: string): Promise<ApiSuccessResponse<CreateGenerationJobResponse>> {
  // POST para ${VITE_API_BASE_URL}/generation-jobs
  // Se !response.ok, lancar erro tipado com error.code e error.message do envelope
}
```

Usar `fetch` nativo. Nao introduzir React Query nesta historia.

### Testing Requirements

**TDD obrigatorio** — registrar ciclo vermelho antes de implementar.

| Camada | O que testar |
|--------|--------------|
| `domain` | `isSupportedSourceUrl`, `extractYoutubeVideoId`, `normalizeSourceUrl` |
| `contracts` | espelho com mesmos fixtures do domain |
| `application` | `validateSourceUrlSubmission` rejeita URL invalida |
| `api` | controller: `400` invalida, `501` valida; filtro preserva envelope |
| `web` | `UrlIntakeBar` renderiza campo+CTA; erro inline; Enter submete; `app.spec` atualizado |
| `web` | `generation-jobs-api` parseia erro `validation_error` e `not_implemented` |

**Regressao obrigatoria:**
```bash
npx nx test domain
npx nx test contracts
npx nx test application
npx nx test api
npx nx test web
npx nx run api-e2e:e2e
npx nx build web
npx nx build api
npx nx run-many -t lint
```

### Library / Framework Requirements

- React 19 + TypeScript + Vite 8 + Vitest 4 + Testing Library 16.
- NestJS 11 + Fastify 5; sem Express.
- Tipos via `@cifraup/contracts`; paths ja configurados em `tsconfig.base.json`.
- Nao adicionar React Router, React Query, Zustand, WebSocket.
- CORS: `@fastify/cors` somente se proxy Vite nao for suficiente para o fluxo de dev.

## Architecture Compliance

- Boundaries: `domain` (regra pura) -> `application` (orquestracao fina) -> `api` (HTTP) / `contracts` (tipos+espelho FE).
- `apps/web/features/url-intake` cuida **somente** da entrada; estado de job fica para `features/generation-jobs` (1.5+).
- Separar estado de input/validacao de estado de processamento do job (`architecture.md` State Boundaries).
- JSON externo em `camelCase`; campo `sourceUrl` conforme contrato existente.
- Envelope `{ data }` / `{ error: { code, message, details? } }` sem excecoes.

## Project Structure Notes

- `url-intake-card.tsx` permanece ponto de entrada da feature; `url-intake-bar.tsx` concentra UI interativa.
- Estilos novos em `apps/web/src/styles.css` seguindo tokens de `shared/styles/tokens.css`.
- `StatusCard` pode permanecer em `shared/components` para uso futuro; remover do intake principal.
- Nao reorganizar `_bmad-output/implementation-artifacts/review-prompts/`.

## Git Intelligence Summary

- Ultimo commit consolidado: `6af3ae1 storie 1` (bootstrap 1.1).
- Trabalho das historias 1.2 e 1.3 existe no working tree nao commitado; esta historia compoe sobre esse estado.
- Nao ha intake de URL previo no repositorio; esta historia estabelece o primeiro padrao.
- `AppModule` ja importa `GenerationJobsModule`; `ApiExceptionFilter` ja registrado globalmente.

## References

- `_bmad-output/planning-artifacts/epics.md` — Epic 1 / Historia 1.4, FR1, FR2, UX-DR1
- `_bmad-output/planning-artifacts/architecture.md` — feature boundaries, POST /generation-jobs, state separation
- `_bmad-output/planning-artifacts/ux-design-specification.md` — URL Intake Bar, feedback, a11y
- `_bmad-output/ux-definition-2026-05-18.md` — Home 5.1, campo URL, erro contextual
- `_bmad-output/project-context.md` — stack, boundaries, testing, anti-patterns
- `_bmad-output/implementation-artifacts/1-3-definir-contratos-iniciais-da-api-e-observabilidade-minima-do-fluxo-principal.md`
- `_bmad-output/implementation-artifacts/1-2-configurar-persistencia-inicial-do-fluxo-de-geracao.md`
- `_bmad-output/implementation-artifacts/1-1-inicializar-a-fundacao-do-produto-para-o-fluxo-principal.md`

## Dev Agent Record

### Agent Model Used

Grok

### Debug Log References

- Story recriada a pedido do usuario apos primeira versao considerada insuficiente.
- Implementacao iniciada via `dev-story`; sprint atualizado para `in-progress`.
- Fixtures de URL duplicadas em `domain` e `contracts` (boundary ESLint impede import cruzado em testes).
- Proxy Vite adotado em vez de CORS no Fastify para dev local.
- Validacoes finais: `nx test domain/contracts/application/api/web`, `nx run api-e2e:e2e`, `nx build web/api`, `nx run-many -t lint` — todos verdes.

### Completion Notes List

- Validacao canonica de URLs YouTube em `libs/domain` e espelho em `libs/contracts` (`watch`, `youtu.be`, `shorts`).
- `validateSourceUrlSubmission` em `libs/application` com `InvalidSourceUrlError`.
- `POST /generation-jobs` retorna `400` para URL invalida e mantem `501` para URL valida (escopo 1.5).
- Home com `UrlIntakeBar`: campo dominante, CTA "Gerar cifra", erro inline, a11y basica.
- Cliente HTTP em `shared/lib` com parse do envelope de erro; proxy Vite para `/generation-jobs`.
- Todos os ACs 1–3 atendidos; regressao completa verde.

### File List

- `_bmad-output/implementation-artifacts/1-4-permitir-entrada-de-url-e-validacao-inicial.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `libs/domain/src/lib/generation/source-url.ts`
- `libs/domain/src/lib/generation/source-url.spec.ts`
- `libs/domain/src/lib/generation/index.ts`
- `libs/contracts/src/lib/generation-jobs/source-url-validation.ts`
- `libs/contracts/src/lib/generation-jobs/source-url-validation.spec.ts`
- `libs/contracts/src/lib/generation-jobs/index.ts`
- `libs/application/src/lib/generation-jobs/validate-source-url-submission.ts`
- `libs/application/src/lib/generation-jobs/validate-source-url-submission.spec.ts`
- `libs/application/src/lib/generation-jobs/index.ts`
- `libs/application/src/lib/application.ts`
- `apps/web/.env.example`
- `apps/web/vite.config.mts`
- `apps/web/src/styles.css`
- `apps/web/src/app/app.tsx`
- `apps/web/src/app/app.spec.tsx`
- `apps/web/src/features/url-intake/url-intake-bar.tsx`
- `apps/web/src/features/url-intake/url-intake-bar.spec.tsx`
- `apps/web/src/features/url-intake/url-intake-card.tsx`
- `apps/web/src/features/url-intake/url-intake-card.spec.tsx`
- `apps/web/src/features/url-intake/use-url-intake.ts`
- `apps/web/src/shared/lib/api-client.ts`
- `apps/web/src/shared/lib/api-client.spec.ts`
- `apps/web/src/shared/lib/generation-jobs-api.ts`
- `apps/web/src/shared/lib/generation-jobs-api.spec.ts`
- `apps/api/src/app/modules/generation-jobs/generation-jobs.controller.ts`
- `apps/api/src/app/modules/generation-jobs/generation-jobs.controller.spec.ts`

## Change Log

- 2026-06-17: story 1.4 criada (primeira versao).
- 2026-06-17: story 1.4 recriada com analise exaustiva, estado arquivo-a-arquivo, limites 1.4/1.5/1.7, copy UX, fixtures de teste e file list previsto.
- 2026-06-17: implementada URL Intake Bar, validacao client/server, integracao `POST /generation-jobs` e testes/builds verdes; status `review`.
