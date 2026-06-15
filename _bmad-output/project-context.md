---
project_name: 'CifraUP'
user_name: 'JeffersonSilva'
date: '2026-06-09'
sections_completed: ['technology_stack', 'language_rules', 'framework_rules', 'testing_rules', 'quality_rules', 'workflow_rules', 'anti_patterns']
existing_patterns_found: 6
status: 'complete'
rule_count: 50
optimized_for_llm: true
---

# Project Context for AI Agents

_This file contains critical rules and patterns that AI agents must follow when implementing code in this project. Focus on unobvious details that agents might otherwise miss._

---

## Technology Stack & Versions

- Frontend: `React` com `TypeScript`
- Monorepo/workspace: `Nx v22`
- Backend/BFF: `Node.js` com `TypeScript`
- Backend framework: `NestJS 11`
- HTTP platform: `Fastify 5`
- ORM: `Prisma`
- Database: `PostgreSQL 17/18` com preferencia por `18` quando o provedor suportar sem atrito
- Authentication: `Supabase Auth` com `Google login`
- API style: `REST` com `OpenAPI/Swagger`
- Architecture style: `SOLID + domain pattern`
- Async workflow: `GenerationJob + polling`
- Package manager target: `pnpm`

**Version/compatibility notes**
- As versoes acima sao a referencia arquitetural que deve guiar a inicializacao do projeto.
- Nenhum agente deve trocar stack, framework principal ou estilo arquitetural sem atualizar primeiro `architecture.md` e `project-context.md`.
- `Prisma` deve ser usado com `PostgreSQL`, nao substituido por outro ORM por conveniencia local.
- `NestJS` deve rodar sobre `Fastify`, nao sobre `Express`, salvo revisao arquitetural explicita.
- `Supabase` entra apenas como camada de autenticacao no MVP; nao deve ser assumido como backend completo do produto.

## Critical Implementation Rules

### Language-Specific Rules

- Todo codigo novo deve usar `TypeScript`.
- Nao introduzir `JavaScript` puro em `apps` ou `libs`, exceto quando alguma ferramenta exigir arquivo de configuracao especifico.
- O backend deve tratar `TypeScript` como linguagem de dominio e aplicacao, nao apenas de transporte HTTP.
- Tipos e contratos compartilhados entre frontend e backend devem viver em `libs/contracts`, nao duplicados em cada app.
- `DTOs` HTTP pertencem a `apps/api` ou `libs/contracts`; entidades de dominio nao devem ser reutilizadas como DTO de request/response.
- `use cases` nao podem depender de tipos do ORM.
- `Prisma` types nao devem vazar para `domain` nem `application`.
- Preferir `async/await` a encadeamento manual de `Promise`.
- Erros de dominio, aplicacao e infraestrutura devem permanecer separados por camada; nao usar um unico tipo generico para tudo.
- Funcoes e metodos devem usar nomes orientados por intencao de negocio (`submitGenerationJob`, `saveArrangement`, `getGenerationJobStatus`), nao por detalhe tecnico.
- Arquivos TypeScript devem seguir `kebab-case`.
- Classes, enums e components em `PascalCase`; funcoes, variaveis e metodos em `camelCase`.
- JSON exposto pela API deve usar `camelCase`, mesmo que banco e schema fisico usem `snake_case`.
- Nunca importar `@prisma/client` fora de `libs/infrastructure`.
- Nunca colocar regra de negocio relevante em controller Nest, presenter HTTP ou component React.

### Framework-Specific Rules

- `apps/web` usa `React` apenas como camada de interface; regra de negocio nao deve morar em component.
- Estado remoto e estado local do editor devem permanecer separados no frontend.
- `GenerationJob` state nao deve ser misturado ao conteudo editado da cifra.
- Componentes de feature vivem dentro da feature correspondente; componentes genericos de UI ficam em camada compartilhada.
- `apps/api` usa `NestJS` como composicao HTTP principal e `Fastify` como plataforma HTTP.
- Controllers Nest devem receber request, validar DTO, chamar `use case` e retornar response/presenter; nada alem disso.
- `guards`, `pipes`, `interceptors` e `decorators` sao para concerns HTTP transversais, nao para regra de negocio.
- Modulos Nest devem ser organizados por feature de produto (`auth`, `generation-jobs`, `saved-arrangements`, `health`), nao por tipo tecnico generico.
- `Prisma` vive apenas em `libs/infrastructure/persistence`.
- Repositorios Prisma implementam interfaces definidas em `domain` ou `application`; nunca o contrario.
- O pipeline de geracao entra por adapter/port em `libs/infrastructure/pipeline`, sem acoplamento direto do dominio ao provider.
- `Supabase Auth` entra apenas como adapter de autenticacao; o restante do produto nao deve depender do ecossistema Supabase.
- O fluxo assincrono do MVP deve seguir `submit job -> poll status -> render result`; nao introduzir websocket sem nova decisao arquitetural.
- `confidenceState` e contrato de produto entre backend e frontend, nao detalhe interno descartavel.

### Testing Rules

- Testes unitarios devem ficar co-localizados com o codigo da camada correspondente em `*.spec.ts`.
- Testes de integracao do backend devem cobrir repositorios Prisma, bindings principais e fluxo HTTP critico.
- Testes e2e devem viver nas apps, nao nas libs.
- `domain` deve ter testes puros, sem banco, sem HTTP e sem framework.
- `application` deve ser testada com mocks/fakes de repositorio e adapters.
- `infrastructure` deve ter testes de integracao especificos, especialmente persistencia e auth adapters.
- Controllers HTTP devem ser validados por contrato/status/body, nao por detalhes internos de implementacao.
- Sempre testar ownership da biblioteca: acesso permitido ao dono e negado a outro usuario.
- Sempre testar transicao de estados de `GenerationJob`: `pending`, `processing`, `completed`, `completed_with_review`, `failed`.
- Nao usar testes e2e para substituir testes unitarios de regra de negocio.

### Code Quality & Style Rules

- Respeitar estritamente os boundarys `domain` / `application` / `infrastructure` / `interfaces`.
- Preferir codigo pequeno, explicito e orientado por caso de uso.
- Nao criar `services` genericos inchados sem responsabilidade clara.
- Nao duplicar contratos de API entre frontend e backend; compartilhar via `libs/contracts`.
- Responses REST devem manter formato consistente: `{ data: ... }` em sucesso e `{ error: { code, message, details } }` em falha.
- Datas em APIs devem usar ISO 8601 string.
- Nao expor `snake_case` na API publica sem necessidade arquitetural.
- Comentarios devem existir apenas quando evitarem ambiguidade real; evitar comentario obvio.
- Todo arquivo novo deve nascer na camada correta; nao “estacionar” logica em `shared` por conveniencia.
- Se uma decisao local quebrar pattern arquitetural, atualizar antes `architecture.md` e `project-context.md`.

### Development Workflow Rules

- O bootstrap do projeto deve seguir a arquitetura aprovada, nao atalhos ad hoc.
- Prioridade inicial: monorepo `Nx`, `apps/web`, `apps/api`, `libs/domain`, `libs/application`, `libs/infrastructure`, `libs/contracts`.
- Nao introduzir tecnologia nova no fluxo principal sem decisao arquitetural explicita.
- Mudancas de stack, auth, ORM, API style ou boundarys exigem atualizacao de `architecture.md` e `project-context.md`.
- Sempre preferir a opcao mais restritiva quando houver duvida entre conveniencia e boundary arquitetural.
- Artefatos BMAD em `_bmad-output` nao devem ser misturados com codigo runtime.
- O repositorio deve evoluir de forma que `web` e `api` possam ser buildados e deployados separadamente.
- Quando novos patterns recorrentes surgirem na implementacao, registrar no contexto em vez de deixar conhecimento implicito.

### Critical Don't-Miss Rules

- Nunca acessar `PrismaClient` diretamente de controller, use case ou component React.
- Nunca retornar payload cru de provider externo como contrato publico da API.
- Nunca tratar `GenerationResult` como equivalente a `SavedArrangement`.
- Nunca sobrescrever silenciosamente a versao validada pelo usuario com novo resultado de pipeline.
- Nunca mostrar `Tab Sugestiva` como se tivesse o mesmo peso de confianca da cifra principal.
- Nunca misturar estado de polling com estado do editor em uma unica store sem separacao clara.
- Nunca permitir acesso a item da biblioteca sem validacao de ownership.
- Nunca usar `Supabase` como backend generico do produto so porque ele existe para auth.
- Nunca mover regra de negocio para schema Prisma, decorator Nest ou component React por conveniencia.
- Se houver conflito entre velocidade e boundary arquitetural, preservar primeiro o boundary.

---

## Usage Guidelines

**For AI Agents:**

- Leia este arquivo antes de implementar qualquer codigo.
- Siga todas as regras exatamente como documentadas.
- Em caso de duvida, prefira a opcao mais restritiva.
- Atualize este arquivo quando novos patterns recorrentes surgirem.

**For Humans:**

- Mantenha este arquivo enxuto e focado no que agentes realmente esquecem.
- Atualize quando stack, boundarys ou contratos mudarem.
- Revise periodicamente para remover regras que ficaram obvias ou desatualizadas.
- Use este arquivo junto com `architecture.md` como fonte de verdade tecnica.

Last Updated: 2026-06-09
