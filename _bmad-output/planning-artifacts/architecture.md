---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - "J:\\CifraUP\\_bmad-output\\planning-artifacts\\prds\\prd-CifraUP-2026-05-18\\prd.md"
  - "J:\\CifraUP\\_bmad-output\\planning-artifacts\\prds\\prd-CifraUP-2026-05-18\\addendum.md"
  - "J:\\CifraUP\\_bmad-output\\planning-artifacts\\ux-design-specification.md"
  - "J:\\CifraUP\\_bmad-output\\architecture-outline-2026-05-18.md"
workflowType: 'architecture'
project_name: 'CifraUP'
user_name: 'JeffersonSilva'
date: '2026-06-04'
lastStep: 8
status: 'complete'
completedAt: '2026-06-08'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
O CifraUP possui 11 requisitos funcionais distribuidos em 6 blocos arquiteturais: entrada por URL, confirmacao minima de metadados, geracao de cifra inicial, revisao/edicao, Tab Sugestiva com dedilhado e biblioteca pessoal. Arquiteturalmente, isso implica uma separacao clara entre camadas de ingestao, orquestracao de processamento, entrega do resultado inicial, experiencia de edicao e persistencia da versao aprovada pelo usuario. O fluxo principal e linear, mas exige suporte a fallback e reprocessamento no caso de baixa confianca da tablatura.

**Non-Functional Requirements:**
Os principais NFRs identificados sao: biblioteca privada por padrao, fluxo inicial com baixo atrito, preferencia por omitir Tab Sugestiva em cenarios incertos, suporte desktop-first com responsividade para tablet/mobile, conformidade alvo com WCAG 2.1 AA, tema claro/escuro, login com Google no momento do salvamento, progresso visivel durante processamento e preservacao da continuidade entre sessoes. Esses requisitos influenciam diretamente estrategia de autenticacao, modelagem de estados, contratos assincronos, acessibilidade e estrutura da UI.

**Scale & Complexity:**
O projeto tem escopo de MVP bem delimitado, mas com complexidade tecnica media por depender de pipeline de IA, confianca diferenciada entre cifra e tablatura, editor com persistencia e integracao entre autenticacao, processamento e biblioteca.

- Primary domain: full-stack web com processamento assincrono orientado a IA
- Complexity level: media
- Estimated architectural components: 7 a 9 componentes centrais

### Technical Constraints & Dependencies

O produto depende de uma entrada unica por URL de YouTube no MVP, sem upload local de arquivo. O processamento principal precisa ser assincrono para proteger a UX e acomodar latencia do pipeline. A arquitetura deve separar `resultado gerado` de `arranjo salvo`, manter rastreabilidade minima da origem sem virar catalogo publico e permitir que a Tab Sugestiva seja condicionada por limiar proprio de confianca. A autenticacao inicial deve ser restrita a Google para reduzir complexidade. Tambem existe dependencia de definicao juridica minima para uso de conteudo de terceiros antes de qualquer lancamento.

### Cross-Cutting Concerns Identified

- autenticacao contextual e associacao segura de biblioteca privada ao usuario
- latencia e observabilidade do pipeline de geracao
- confianca e politicas de exposicao diferentes para cifra e tablatura
- persistencia separada entre artefato gerado e versao aprovada
- acessibilidade e legibilidade do editor musical
- reprocessamento seguro sem sobrescrever a versao validada pelo usuario
- estados de erro, retry e fallback coerentes com a UX definida

## Starter Template Evaluation

### Primary Technology Domain

`full-stack web` baseado em `React frontend + Node.js backend/BFF`, com persistencia relacional, compartilhamento de tipos entre camadas e backend organizado por `domain pattern`.

### Starter Options Considered

**1. Nx integrated workspace + React + Node**
Boa opcao para monorepo real com `apps` e `libs` separadas. Favorece crescimento organizado, compartilhamento de contratos e separacao clara entre `web`, `api` e modulos de dominio.

**2. Turborepo + React + Node**
Boa opcao para monorepo mais leve e menos opinativo. Exige mais montagem manual da arquitetura, o que pode ser positivo para equipes muito confortaveis com composicao propria, mas aumenta o trabalho inicial.

**3. Next.js full-stack**
Nao e a melhor base para este caso. Apesar de acelerar UI + backend simples, ela tende a aproximar demais frontend e backend, enquanto o CifraUP se beneficia de uma separacao mais explicita entre `web`, `BFF/API`, dominio e pipeline de processamento.

### Selected Starter: `Nx integrated workspace`

**Rationale for Selection:**
O CifraUP precisa de uma base que facilite:
- separacao entre `frontend`, `backend/BFF` e `libs compartilhadas`;
- evolucao futura para pipeline/processamento assincrono;
- organizacao por `domain pattern`;
- uso consistente de `TypeScript` em toda a stack;
- isolamento da infraestrutura de dados e autenticacao.

Nesse contexto, `Nx integrated workspace` e a opcao mais coerente como fundacao arquitetural.

**Initialization Command:**

```bash
npx create-nx-workspace@latest cifraup --preset=apps --workspaceType=integrated --packageManager=pnpm
```

Depois, dentro do workspace:

```bash
nx add @nx/react
nx add @nx/node
```

### Architectural Decisions Provided by Starter

**Language & Runtime:**
- `TypeScript` como linguagem principal
- `Node.js` como runtime do backend
- `React` como stack do frontend

**Monorepo Foundation:**
- separacao entre `apps` e `libs`
- boa base para `web`, `api`, `worker` e `shared contracts`
- organizacao favoravel a boundaries de dominio

**Code Organization Direction:**
A estrutura recomendada deve favorecer pelo menos estas camadas:
- `apps/web`
- `apps/api`
- `libs/domain`
- `libs/application`
- `libs/infrastructure`
- `libs/contracts`

O monorepo existe para separar concerns, compartilhar contratos e impedir mistura prematura entre UI, dominio e persistencia.

**ORM & Persistence Direction:**
A camada de persistencia deve usar `Prisma` com `PostgreSQL`.

A escolha por `Prisma` foi feita porque:
- integra bem com `PostgreSQL`;
- oferece tipagem forte e migrations;
- se encaixa melhor em backend Node com `SOLID` e `domain pattern` do que ORMs mais centrados em Active Record;
- ajuda a manter separacao clara entre entidades de dominio, casos de uso e repositorios de infraestrutura.

**Development Pattern Direction:**
O backend deve seguir:
- principios `SOLID`;
- separacao entre `domain`, `application`, `infrastructure` e `interfaces`;
- repositorios como interfaces de dominio/aplicacao;
- implementacoes Prisma isoladas na infraestrutura;
- `use cases` ou `services` de aplicacao sem acoplamento direto ao ORM;
- controllers HTTP focados em entrada/saida, nao em regra de negocio.

**Architectural Guardrails:**
- `Prisma Client` so pode existir na camada de `infrastructure`;
- `use cases` nao podem depender diretamente do ORM;
- regras de negocio relevantes nao devem morar em controllers nem em schemas de persistencia;
- entidades de dominio nao devem ser tratadas como espelho do schema Prisma.

**Note:**
A inicializacao do monorepo e a configuracao base de `React + Node + Prisma` devem virar a primeira historia tecnica de implementacao, mas so depois de fecharmos as decisoes da etapa seguinte.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Backend framework: `NestJS 11`
- HTTP platform: `Fastify 5`
- Database: `PostgreSQL 17/18`, com preferencia por `18` quando o provedor suportar sem atrito
- ORM: `Prisma`
- Authentication approach: `Google login` via `Supabase Auth`
- API pattern: `REST` com documentacao `OpenAPI`
- Async processing approach: `job orchestration + polling` no MVP

**Important Decisions (Shape Architecture):**
- organizacao em `domain`, `application`, `infrastructure`, `interfaces`
- `BFF/API` unico no inicio, com possibilidade de extrair worker depois
- contratos compartilhados entre front e back no monorepo
- separacao explicita entre `GenerationJob`, `GenerationResult` e `SavedArrangement`
- retorno explicito de `confidence state` para a UI

**Deferred Decisions (Post-MVP):**
- fila dedicada com broker externo
- event bus interno
- cache distribuido
- processamento em tempo real por websocket
- multi-provider auth

### Data Architecture

**Database Choice:**
O banco principal sera `PostgreSQL`, com direcao preferencial para `PostgreSQL 18` e fallback pragmatico para `17` se houver restricoes do provedor escolhido. A escolha favorece integridade relacional, modelagem clara do dominio e evolucao segura de entidades como `users`, `song_references`, `generation_jobs`, `generation_results` e `saved_arrangements`.

**ORM / Persistence:**
A camada de persistencia utilizara `Prisma`. O `Prisma Client` sera restrito a `libs/infrastructure`, e os casos de uso dependerao apenas de interfaces de repositorio. Isso preserva `SOLID` e evita acoplamento do dominio ao ORM.

**Modeling Approach:**
A modelagem deve separar:
- `SongReference`
- `GenerationJob`
- `GenerationResult`
- `SavedArrangement`
- `User`
- estruturas auxiliares de `study_priority` e status de biblioteca

`GenerationJob` representa o ciclo do processamento. `GenerationResult` representa o payload produzido pelo job. `SavedArrangement` representa a versao final validada e persistida pelo usuario.

**Migration Strategy:**
Migrations devem ser controladas por `Prisma Migrate`, mantendo historico versionado no repositorio.

**Validation Strategy:**
A validacao deve existir em duas bordas:
- entrada HTTP/DTO no backend
- contratos compartilhados entre front e back

### Authentication & Security

**Authentication Method:**
A autenticacao inicial sera `Google login` apenas.

**Provider Strategy:**
A recomendacao para o MVP e usar `Supabase Auth` como camada gerenciada de autenticacao social. O Google atua como identity provider, enquanto o Supabase atua como auth broker, sessao/JWT issuer e integrador do fluxo OAuth. O uso de Supabase fica restrito ao papel de autenticacao, sem ancorar toda a arquitetura do produto no restante do ecossistema.

**Authorization Pattern:**
A Biblioteca Pessoal deve ser privada por padrao. O backend deve autorizar acesso sempre com base no usuario autenticado e na posse do recurso salvo.

**Security Guardrails:**
- nenhum recurso da biblioteca pode ser acessivel sem autenticacao
- tokens e sessoes nao devem ser gerenciados manualmente no MVP se o Supabase Auth for adotado
- endpoints de leitura e escrita devem validar ownership do `SavedArrangement`
- logs nao devem expor conteudo sensivel nem tokens

### API & Communication Patterns

**API Style:**
A API do CifraUP sera `REST`. Isso combina melhor com o escopo do MVP, com o fluxo BFF e com a natureza direta das operacoes: validar URL, iniciar geracao, consultar status, salvar arranjo, listar biblioteca e reabrir item salvo.

**Documentation:**
A API deve expor documentacao `OpenAPI/Swagger` desde cedo para facilitar consistencia entre agentes e implementacao.

**Error Handling:**
Os erros devem ser padronizados por categoria:
- validacao de entrada
- autenticacao/autorizacao
- falha de processamento
- indisponibilidade de apoio secundario
- falha de persistencia

**Async Communication:**
A geracao de cifra deve operar como `job assincrono`. O frontend envia a URL, recebe um `job_id` e consulta status por polling no MVP. WebSockets ficam fora do escopo inicial.

**Job State Model:**
Estados minimos recomendados:
- `pending`
- `processing`
- `completed`
- `completed_with_review`
- `failed`

**Confidence Contract:**
O backend deve retornar `confidence state` de forma explicita e orientada a UX, para que a interface consiga distinguir:
- cifra pronta
- cifra pronta com revisao recomendada
- Tab Sugestiva indisponivel nesta versao
- possibilidade de nova geracao

### Frontend Architecture

**Frontend Integration Pattern:**
O frontend React conversa apenas com o `BFF/API`, nunca diretamente com o banco ou com o pipeline de geracao. O BFF consolida autenticacao, orquestracao e contratos de resposta.

**State Boundaries:**
O frontend deve separar:
- estado de input e validacao de URL
- estado de processamento do job
- estado do editor
- estado da biblioteca
- estado de autenticacao

**Performance Priorities:**
- resposta rapida na submissao da URL
- feedback claro durante polling
- editor fluido
- reabertura rapida da biblioteca pessoal

### Infrastructure & Deployment

**Monorepo & Workspace:**
O projeto permanece em `Nx v22`, com monorepo integrado para `web`, `api` e `libs`.

**Backend Runtime:**
A recomendacao e `NestJS 11` sobre `Fastify 5`, porque essa combinacao oferece estrutura forte para `SOLID + domain pattern` sem abrir mao de desempenho e boa ergonomia de API.

**Pipeline Boundary:**
O pipeline de geracao deve ser tratado como adaptador externo ao nucleo da aplicacao. O dominio e os casos de uso nao devem depender diretamente da tecnologia especifica usada para gerar cifra, metadados, tom ou Tab Sugestiva.

**Deployment Shape:**
O MVP pode iniciar com:
- `web` deployado separadamente
- `api` deployada como servico Node
- `PostgreSQL` gerenciado
- auth gerenciada externamente
- pipeline de geracao na mesma aplicacao ou em worker simples, desde que isolado logicamente

**Monitoring & Logging:**
Logs estruturados e rastreio basico de jobs sao obrigatorios desde o MVP para diagnosticar latencia, falhas de geracao e erros de ownership/autenticacao.

### Quality Guardrails

- testes de unidade para `use cases`
- testes de integracao para repositorios Prisma
- testes de contrato para endpoints REST principais
- testes de ownership/autorizacao da biblioteca
- testes de transicao de estados de `GenerationJob`

### Decision Impact Analysis

**Implementation Sequence:**
1. inicializar monorepo `Nx`
2. criar `web`, `api` e `libs` base
3. configurar `NestJS + Fastify`
4. configurar `Prisma + PostgreSQL`
5. implementar autenticacao com `Google + Supabase Auth`
6. modelar fluxo de `GenerationJob` e `GenerationResult`
7. implementar endpoints REST principais
8. integrar frontend ao BFF
9. fechar observabilidade minima e politicas de erro

**Cross-Component Dependencies:**
- a escolha de `NestJS` influencia validacao, controllers, guards e organizacao de modulos
- a escolha de `Supabase Auth` influencia fluxo de login, middleware de autenticacao e ownership da biblioteca
- a escolha de `Prisma + PostgreSQL` influencia modelagem do dominio salvo vs gerado
- a escolha de `job + polling` influencia UX de progresso, endpoints e observabilidade

## Implementation Patterns & Consistency Rules

### Pattern Categories Defined

**Critical Conflict Points Identified:**
6 areas where AI agents could make different choices:
- naming across database, API and code
- project structure by layer and feature
- API response and error formats
- async job/state communication
- validation and ownership enforcement
- test placement and scope by layer

### Naming Patterns

**Database Naming Conventions:**
- tabelas em `snake_case` plural: `users`, `song_references`, `generation_jobs`, `generation_results`, `saved_arrangements`
- colunas em `snake_case`: `user_id`, `source_url`, `created_at`
- foreign keys no formato `<entity>_id`
- enums e status com valores lowercase underscore: `completed_with_review`
- indices nomeados por responsabilidade: `idx_generation_jobs_status`, `idx_saved_arrangements_user_id`

**API Naming Conventions:**
- endpoints REST em plural e kebab-case quando houver multiplas palavras
- exemplos:
  - `POST /generation-jobs`
  - `GET /generation-jobs/:jobId`
  - `POST /saved-arrangements`
  - `GET /saved-arrangements`
  - `GET /saved-arrangements/:arrangementId`
- route params em `camelCase` no codigo (`jobId`, `arrangementId`)
- query params em `camelCase`
- headers customizados evitados no MVP; quando necessarios, seguir convencoes HTTP padrao

**Code Naming Conventions:**
- classes e componentes: `PascalCase`
- funcoes, variaveis e metodos: `camelCase`
- arquivos TypeScript: `kebab-case.ts` ou `kebab-case.tsx`
- DTOs com sufixo explicito: `create-generation-job.dto.ts`
- use cases com verbo + alvo: `submit-generation-job.use-case.ts`
- repositories com papel explicito: `saved-arrangement.repository.ts`
- Prisma implementations com prefixo/sufixo de infraestrutura: `prisma-saved-arrangement.repository.ts`

### Structure Patterns

**Project Organization:**
- organizacao primaria por camada e secundaria por feature
- `apps/web`: UI, rotas, estado de tela, integracao com BFF
- `apps/api`: controllers Nest, modules HTTP, bootstrap
- `libs/domain`: entidades, value objects, regras de negocio, contratos puros
- `libs/application`: use cases, orchestrators, portas de entrada/saida
- `libs/infrastructure`: Prisma, auth adapters, pipeline adapters, logging adapters
- `libs/contracts`: DTOs compartilhados, schemas, tipos de API
- `libs/ui` pode existir depois se o front precisar de componentes compartilhados fora da app

**File Structure Patterns:**
- testes unitarios co-localizados com arquivos da camada: `*.spec.ts`
- testes de integracao em pastas dedicadas por app/lib quando envolver banco ou HTTP
- configs centralizadas na raiz quando forem globais; configs especificas dentro da app/lib correspondente
- documentacao tecnica longa permanece em `_bmad-output/planning-artifacts`

### Format Patterns

**API Response Formats:**
- respostas de sucesso simples podem retornar payload direto quando o recurso for unico e inequivoco
- respostas assincronas e de leitura de colecao devem usar estrutura padronizada
- padrao recomendado:
  - sucesso sincrono simples:
    - `{ "data": ... }`
  - erro:
    - `{ "error": { "code": "...", "message": "...", "details": ... } }`
  - job status:
    - `{ "data": { "jobId": "...", "status": "...", "confidenceState": "...", ... } }`
- evitar formatos diferentes por endpoint

**Data Exchange Formats:**
- JSON externo sempre em `camelCase`
- banco e Prisma schema podem manter `snake_case` no nivel fisico
- datas em ISO 8601 string
- booleanos sempre `true/false`
- nulos explicitos quando necessario; nao usar string vazia para representar ausencia
- arrays usados apenas para listas reais; recurso unico sempre como objeto

### Communication Patterns

**Event System Patterns:**
- no MVP, o sistema pode operar sem event bus publico formal
- internamente, nomes de eventos assincronos devem seguir `domain.action` em lowercase:
  - `generation.job.created`
  - `generation.job.completed`
  - `generation.job.failed`
- payloads devem sempre carregar `jobId`, `occurredAt` e contexto minimo necessario
- versao de evento so entra quando houver mais de um consumidor real

**State Management Patterns:**
- no frontend, separar estado remoto de estado local de edicao
- `job status` nunca deve ser misturado ao conteudo editado da cifra
- estado do editor e fonte temporaria de verdade ate o salvamento
- acoes nomeadas por intencao:
  - `submitGenerationJob`
  - `refreshGenerationJobStatus`
  - `saveArrangement`
  - `loadSavedArrangement`

### Process Patterns

**Error Handling Patterns:**
- validacao de entrada retorna `400`
- autenticacao ausente/invalida retorna `401`
- ownership/autorizacao negada retorna `403`
- recurso nao encontrado retorna `404`
- conflito de estado retorna `409` quando aplicavel
- falha inesperada retorna `500`
- mensagens para usuario devem ser claras e nao vazar detalhes internos
- logs tecnicos podem conter detalhe operacional, mas sem tokens ou dados sensiveis

**Loading State Patterns:**
- frontend deve usar estados explicitos por fluxo:
  - `idle`
  - `submitting`
  - `processing`
  - `completed`
  - `completedWithReview`
  - `failed`
- retry deve existir apenas em pontos definidos:
  - reenvio de URL
  - reconsulta de job
  - nova geracao de tab/dedilhado
  - salvamento apos erro transitorio
- loading global deve ser evitado quando o estado puder ser local ao fluxo

### Enforcement Guidelines

**All AI Agents MUST:**
- respeitar a separacao `domain` / `application` / `infrastructure` / `interfaces`
- impedir qualquer acesso direto ao `Prisma Client` fora de `libs/infrastructure`
- usar contratos REST, status de job e `confidenceState` no formato padronizado
- manter JSON externo em `camelCase` e persistencia fisica em convencao definida
- implementar ownership checks em qualquer leitura/escrita da biblioteca
- co-localizar testes unitarios e separar claramente testes de integracao

**Pattern Enforcement:**
- code review deve validar naming, layering e formato de resposta
- qualquer desvio relevante deve ser registrado como decisao arquitetural ou ajuste de padrao
- novos patterns so devem ser adicionados quando eliminarem ambiguidade real entre agentes

### Pattern Examples

**Good Examples:**
- `POST /generation-jobs` cria um job e retorna `{ data: { jobId, status } }`
- `GET /generation-jobs/:jobId` retorna `{ data: { jobId, status, confidenceState, result } }`
- `SubmitGenerationJobUseCase` depende de `GenerationJobRepository`, nao de `PrismaClient`
- `PrismaSavedArrangementRepository` fica em `libs/infrastructure`

**Anti-Patterns:**
- controller chamando `prisma.savedArrangement.create(...)` diretamente
- endpoint `/generateSongNow` fora do padrao REST definido
- resposta de erro diferente em cada controller
- misturar estado de polling com estado do editor em uma unica store sem separacao
- expor `snake_case` na API publica sem necessidade

## Project Structure & Boundaries

### Complete Project Directory Structure

```text
cifraup/
├── README.md
├── package.json
├── pnpm-workspace.yaml
├── nx.json
├── tsconfig.base.json
├── .gitignore
├── .env.example
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── quality.yml
├── apps/
│   ├── web/
│   │   ├── project.json
│   │   ├── tsconfig.json
│   │   ├── vite.config.ts
│   │   ├── index.html
│   │   ├── public/
│   │   │   └── assets/
│   │   └── src/
│   │       ├── main.tsx
│   │       ├── app/
│   │       │   ├── app.tsx
│   │       │   ├── providers/
│   │       │   │   ├── router-provider.tsx
│   │       │   │   ├── query-provider.tsx
│   │       │   │   └── theme-provider.tsx
│   │       │   ├── router/
│   │       │   │   ├── index.tsx
│   │       │   │   └── routes/
│   │       │   │       ├── home.route.tsx
│   │       │   │       ├── editor.route.tsx
│   │       │   │       ├── library.route.tsx
│   │       │   │       └── auth-callback.route.tsx
│   │       │   └── layout/
│   │       │       ├── app-shell.tsx
│   │       │       └── page-container.tsx
│   │       ├── features/
│   │       │   ├── url-intake/
│   │       │   ├── generation-jobs/
│   │       │   ├── chord-editor/
│   │       │   ├── tab-suggestion/
│   │       │   ├── library/
│   │       │   └── auth/
│   │       ├── shared/
│   │       │   ├── components/
│   │       │   ├── hooks/
│   │       │   ├── lib/
│   │       │   └── styles/
│   │       └── test/
│   └── api/
│       ├── project.json
│       ├── tsconfig.app.json
│       ├── tsconfig.spec.json
│       ├── nest-cli.json
│       ├── webpack.config.js
│       ├── .env.example
│       ├── prisma/
│       │   ├── schema.prisma
│       │   ├── migrations/
│       │   └── seed.ts
│       ├── src/
│       │   ├── main.ts
│       │   ├── app/
│       │   │   ├── app.module.ts
│       │   │   ├── config/
│       │   │   ├── common/
│       │   │   └── modules/
│       │   │       ├── auth/
│       │   │       ├── generation-jobs/
│       │   │       ├── saved-arrangements/
│       │   │       └── health/
│       │   └── test/
│       │       ├── setup/
│       │       ├── integration/
│       │       └── e2e/
├── libs/
│   ├── contracts/
│   ├── domain/
│   ├── application/
│   ├── infrastructure/
│   └── test-utils/
├── tools/
│   ├── scripts/
│   └── generators/
└── docs/
    └── architecture/
```

### Architectural Boundaries

**API Boundaries:**
- o frontend fala apenas com `apps/api`
- endpoints publicos iniciais:
  - `POST /generation-jobs`
  - `GET /generation-jobs/:jobId`
  - `POST /saved-arrangements`
  - `GET /saved-arrangements`
  - `GET /saved-arrangements/:arrangementId`
  - `GET /auth/session`
- `apps/api` compoe modulos HTTP, autenticacao e wiring de dependencias, mas nao deve expor contratos acoplados ao ORM nem detalhes do pipeline externo
- controllers e presenters em `apps/api` nao podem importar `PrismaClient` nem adapters do pipeline diretamente
- toda interacao com persistencia e pipeline deve ocorrer via `use cases` e portas definidas nas camadas de `application` e `domain`

**Component Boundaries:**
- `apps/web/features/url-intake` cuida apenas da entrada da URL
- `apps/web/features/generation-jobs` cuida de polling e estado do job
- `apps/web/features/chord-editor` cuida do artefato principal editavel
- `apps/web/features/tab-suggestion` cuida da camada secundaria
- `apps/web/features/library` cuida da biblioteca pessoal
- componentes compartilhados de UI ficam fora das features

**Service Boundaries:**
- `libs/application` orquestra
- `libs/domain` define contratos e regras
- `libs/infrastructure` implementa portas externas
- `apps/api` compoe modulos Nest e expoe HTTP

**Data Boundaries:**
- `Prisma` vive apenas em `libs/infrastructure`
- `schema.prisma` vive em `apps/api/prisma`
- entidades de dominio nao dependem de Prisma
- `GenerationJob`, `GenerationResult` e `SavedArrangement` permanecem separados fisica e logicamente

### Requirements to Structure Mapping

**Feature Mapping:**
- `Entrada por URL de Origem` → `apps/web/features/url-intake`, `apps/api/src/app/modules/generation-jobs`, `libs/application/generation-jobs`
- `Confirmacao minima de metadados` → `apps/web/features/url-intake`, `libs/application/generation-jobs`, `libs/contracts/generation-jobs`
- `Geracao de Cifra Inicial` → `apps/api/src/app/modules/generation-jobs`, `libs/application/generation-jobs`, `libs/infrastructure/pipeline`
- `Revisao e Edicao da Cifra` → `apps/web/features/chord-editor`, `libs/contracts/saved-arrangements`
- `Tab Sugestiva para Violao/Guitarra` → `apps/web/features/tab-suggestion`, `libs/infrastructure/pipeline`, `libs/contracts/common/confidence-state.contract.ts`
- `Biblioteca Pessoal` → `apps/web/features/library`, `apps/api/src/app/modules/saved-arrangements`, `libs/application/saved-arrangements`

**Cross-Cutting Concerns:**
- autenticacao → `apps/api/src/app/modules/auth`, `libs/infrastructure/auth`, `apps/web/features/auth`
- observabilidade → `libs/infrastructure/observability`
- contratos API → `libs/contracts`
- testes compartilhados/fixtures → `libs/test-utils`

### Integration Points

**Internal Communication:**
- `apps/web` consome contratos de `libs/contracts`
- `apps/api` usa `libs/application`
- `libs/application` depende de interfaces de `libs/domain`
- `libs/infrastructure` implementa essas interfaces
- modulos Nest fazem binding entre interfaces e implementacoes concretas

**External Integrations:**
- `Supabase Auth` entra por `libs/infrastructure/auth`
- pipeline de geracao entra por `libs/infrastructure/pipeline`
- PostgreSQL entra por `apps/api/prisma` + `libs/infrastructure/persistence`

**Data Flow:**
- URL entra pelo frontend
- frontend chama `POST /generation-jobs`
- backend cria `GenerationJob`
- adapter de pipeline produz ou atualiza `GenerationResult`
- frontend consulta status por polling
- usuario revisa
- frontend chama `POST /saved-arrangements`
- backend persiste `SavedArrangement`

### File Organization Patterns

**Configuration Files:**
- configs globais na raiz
- configs da API dentro de `apps/api`
- configs do front dentro de `apps/web`
- exemplos de env em cada app que precise de runtime proprio

**Source Organization:**
- organizacao por responsabilidade primeiro, por feature depois
- nenhuma regra de negocio relevante dentro de controllers ou componentes React
- nenhum acesso direto a infraestrutura fora da camada permitida

**Test Organization:**
- unit tests co-localizados: `*.spec.ts`
- integration/e2e em pastas dedicadas de app
- fixtures e builders compartilhados em `libs/test-utils`

**Asset Organization:**
- assets do front em `apps/web/public/assets`
- docs de apoio fora do runtime da aplicacao
- nada de misturar artefatos BMAD com codigo-fonte executavel

### Development Workflow Integration

**Development Server Structure:**
- `apps/web` roda separado do `apps/api`
- contratos compartilhados evitam drift entre UI e backend
- monorepo permite executar lint/test/build por app ou lib

**Build Process Structure:**
- builds separados por `web`, `api` e `libs`
- `apps/api` empacota backend e migrations
- `apps/web` gera bundle independente

**Deployment Structure:**
- `web` e `api` podem ser deployados separadamente
- `PostgreSQL` e auth sao servicos externos
- pipeline pode iniciar acoplado logicamente a `api` e ser extraido depois

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:**
As decisoes principais sao compativeis entre si. `React + TypeScript` no frontend, `Nx` como monorepo, `NestJS 11` sobre `Fastify 5` no backend, `Prisma` com `PostgreSQL 17/18` e `Supabase Auth + Google` formam uma stack coerente para o escopo do CifraUP. O modelo de `job + polling` tambem se alinha com a UX definida e com a necessidade de processamento assincrono.

**Pattern Consistency:**
Os patterns definidos reforcam as escolhas arquiteturais. Naming, layering, formatos de resposta, ownership e regras de acesso ao ORM estao alinhados com `SOLID + domain pattern`. Nao ha conflito entre os padroes de implementacao e a stack escolhida.

**Structure Alignment:**
A estrutura proposta suporta os boundaries declarados. `apps/web`, `apps/api`, `libs/domain`, `libs/application`, `libs/infrastructure` e `libs/contracts` refletem corretamente as responsabilidades separadas e ajudam a prevenir acoplamento indevido entre UI, HTTP, dominio e persistencia.

### Requirements Coverage Validation ✅

**Epic/Feature Coverage:**
Mesmo sem epicos formais ainda, todos os blocos funcionais do PRD foram mapeados para componentes estruturais:
- entrada por URL
- confirmacao minima de metadados
- geracao de cifra inicial
- revisao e edicao
- Tab Sugestiva com dedilhado
- biblioteca pessoal

**Functional Requirements Coverage:**
Todos os 11 requisitos funcionais possuem suporte arquitetural. O fluxo `URL -> GenerationJob -> GenerationResult -> SavedArrangement` cobre o ciclo principal do produto e separa corretamente artefato gerado de versao aprovada pelo usuario.

**Non-Functional Requirements Coverage:**
Os NFRs principais tambem estao contemplados:
- autenticacao e privacidade
- acessibilidade
- desktop-first com responsividade
- observabilidade minima
- baixo atrito no fluxo inicial
- fallback para baixa confianca
- separacao entre produto principal e apoio secundario

### Implementation Readiness Validation ✅

**Decision Completeness:**
As decisoes criticas estao documentadas com stack e versoes-base. Auth, banco, API, backend framework, modelo assincrono e boundaries principais ja podem guiar implementacao consistente.

**Structure Completeness:**
A estrutura do projeto esta suficientemente definida para handoff a agentes de implementacao. Apps, libs, modulos principais, responsabilidades e pontos de integracao foram especificados.

**Pattern Completeness:**
Os pontos de conflito mais provaveis entre agentes foram cobertos: naming, responses, layering, ownership, loading states, testes e fronteiras de infraestrutura.

### Gap Analysis Results

**Critical Gaps:**
- Nenhum gap critico identificado.

**Important Gaps:**
- o contrato detalhado do adapter de pipeline ainda precisara ser refinado na implementacao
- o provedor de deploy/hosting ainda nao foi congelado
- a estrategia de cache foi corretamente deferida, mas permanece aberta

**Nice-to-Have Gaps:**
- detalhar contratos OpenAPI iniciais endpoint por endpoint
- detalhar convencoes de observabilidade/log correlation por `jobId`
- adicionar exemplo de binding DI no Nest para repositorios principais

### Validation Issues Addressed

- A fronteira entre `apps/api` e infraestrutura foi reforcada para impedir vazamento de `PrismaClient` ou detalhes de pipeline externo.
- A separacao entre `GenerationJob`, `GenerationResult` e `SavedArrangement` foi explicitada para evitar mistura entre ciclo de processamento e estado final do usuario.
- O papel do `Supabase Auth` foi limitado ao contexto de autenticacao, sem contaminar a arquitetura inteira do produto.

### Architecture Completeness Checklist

**Requirements Analysis**

- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed
- [x] Technical constraints identified
- [x] Cross-cutting concerns mapped

**Architectural Decisions**

- [x] Critical decisions documented with versions
- [x] Technology stack fully specified
- [x] Integration patterns defined
- [x] Performance considerations addressed

**Implementation Patterns**

- [x] Naming conventions established
- [x] Structure patterns defined
- [x] Communication patterns specified
- [x] Process patterns documented

**Project Structure**

- [x] Complete directory structure defined
- [x] Component boundaries established
- [x] Integration points mapped
- [x] Requirements to structure mapping complete

### Architecture Readiness Assessment

**Overall Status:** READY FOR IMPLEMENTATION

**Confidence Level:** high

**Key Strengths:**
- stack coerente com o produto e com o nivel de complexidade do MVP
- separacao forte entre dominio, aplicacao, infraestrutura e interfaces
- boundaries claros entre geracao, persistencia e artefato salvo
- boa base para backlog tecnico consistente
- patterns suficientes para reduzir drift entre agentes

**Areas for Future Enhancement:**
- detalhar contrato do pipeline externo
- congelar estrategia de deploy
- revisar cache e eventing apos validacao do MVP

### Implementation Handoff

**AI Agent Guidelines:**

- Follow all architectural decisions exactly as documented
- Use implementation patterns consistently across all components
- Respect project structure and boundaries
- Refer to this document for all architectural questions

**First Implementation Priority:**
Inicializar o monorepo `Nx`, gerar `apps/web` e `apps/api`, configurar `NestJS + Fastify`, e estabelecer as libs base `domain`, `application`, `infrastructure` e `contracts`.
