# Story 2.1: Permitir edicao manual da Cifra Editavel

Status: done

## Story

Como musico que recebeu uma cifra inicial,  
Quero editar livremente o conteudo da cifra no editor,  
Para que eu possa corrigir acordes, estrutura e trechos antes de salvar minha versao.

## Acceptance Criteria

1. Dado que a Cifra Inicial foi carregada no editor, quando o usuario interagir com o conteudo da cifra, entao ele deve conseguir alterar acordes e estrutura textual e deve conseguir remover ou adicionar trechos relevantes.
2. Dado que o usuario esteja editando a cifra, quando houver mudancas locais, entao o estado editado deve permanecer separado do `GenerationResult` original e a cifra editada deve passar a ser a fonte temporaria de verdade ate o salvamento.

## Tasks / Subtasks

- [x] Consolidar a base da edicao manual sobre o editor entregue na 1.7 (AC: 1, 2)
  - [x] Preservar o `Chord Sheet Editor` como artefato central do fluxo.
  - [x] Manter a digitacao livre no `textarea`, sem acoplar a logica de edicao ao estado remoto do job.
  - [x] Garantir que o usuario possa alterar acordes, linhas e estrutura textual diretamente no conteudo carregado.
- [x] Tornar o rascunho local a fonte temporaria de verdade ate o salvamento (AC: 2)
  - [x] Persistir o rascunho editado por `jobId` em storage local de sessao.
  - [x] Restaurar o rascunho local ao reabrir o mesmo editor, sem sobrescrever o `GenerationResult` original.
  - [x] Permitir restaurar explicitamente o conteudo original gerado.
- [x] Preservar boundaries e evitar antecipacao de escopo (AC: 1, 2)
  - [x] Nao introduzir salvamento, autosave remoto, autenticacao, transposicao de tom ou `Tab Sugestiva`.
  - [x] Manter separados: `GenerationJob`, `GenerationResult` e rascunho local editado.
  - [x] Reusar apenas contratos e estrutura ja aprovados no `apps/web`.
- [x] Validar regressao e qualidade (AC: 1, 2)
  - [x] Cobrir persistencia e limpeza do rascunho local em testes de unidade.
  - [x] Cobrir restauracao do rascunho no editor e o retorno ao original.
  - [x] Rodar `nx test web` e `nx build web`.

### Review Findings

- [x] [Review][Patch] Change set da 2.1 inclui ajuste de tom e transposicao, contrariando o guardrail da propria story que proibe antecipar `transposicao` [apps/web/src/features/chord-editor/editor-screen.tsx:10]
- [x] [Review][Patch] Story tracking da 2.1 tambem avanca a 2.2 para `review`, contaminando a revisao isolada e quebrando a rastreabilidade por story [\_bmad-output/implementation-artifacts/sprint-status.yaml:56]

## Dev Notes

### Contexto da historia

- A `1.7` ja havia entregue o editor inicial com estado local separado do payload original, mas ainda faltava promover esse rascunho a fonte temporaria de verdade no fluxo.
- O principal risco da `2.1` e misturar edicao local com polling/job state, o que continua proibido pelo `project-context.md`.
- O recorte desta historia permanece estritamente no frontend, sem tocar `contracts`, `api`, persistencia definitiva ou fluxo de salvamento.

### Inteligencia da historia anterior

**Historia 1.7**
- O editor ja abre a partir de `GenerationResult` pronto, com `draftContent` local e botao de restaurar original.
- `editor-session.ts` ja persiste o payload do job por `jobId`, o que permite evoluir a story sem introduzir nova infra.
- `EditorRoute` ja sabe recuperar o job da sessao e reabrir o contexto do editor por URL.

### Estado atual relevante do codigo

**`apps/web/src/features/chord-editor/editor-screen.tsx`**
- Ja renderiza cabecalho, cifra editavel, metadados e acoes locais.
- Passou a carregar rascunho persistido por `jobId` e a manter o rascunho local como fonte temporaria de verdade.

**`apps/web/src/features/chord-editor/editor-session.ts`**
- Antes guardava apenas o payload original do job.
- Agora tambem persiste, le e limpa o rascunho local do editor sem contaminar o `GenerationResult`.

**`apps/web/src/features/chord-editor/chord-sheet-editor.tsx`**
- Continua sendo um `textarea` simples e deliberado para o MVP.
- O escopo desta historia e permitir edicao livre, nao criar editor rico ou parser musical.

### Guardrails de implementacao

- Nao adicionar dependencia nova para edicao.
- Nao introduzir store global para o rascunho.
- Nao sobrescrever o `GenerationResult` original com as mudancas locais.
- Nao acoplar o rascunho a `useGenerationJobPolling`.
- Nao antecipar `SavedArrangement`, autosave, diff visual, transposicao nem `Tab Sugestiva`.

### UX e produto

- O usuario deve perceber quando esta trabalhando em cima do rascunho local e quando voltou ao conteudo original.
- O editor continua desktop-first, direto e sem atrito.
- O texto editado precisa sobreviver a reabertura do mesmo job durante a sessao atual.

### Testing Requirements

- Validar que o rascunho local continua separado do payload original.
- Validar restauracao do original.
- Validar reabertura do editor com rascunho persistido para o mesmo `jobId`.
- Validar que a limpeza do rascunho nao remove o payload original do job armazenado.

## Architecture Compliance

- `apps/web/features/chord-editor` continua responsavel apenas pelo artefato editavel e pelo rascunho local.
- `apps/web/features/generation-jobs` continua responsavel apenas pelo polling e estado do job.
- O frontend continua consumindo o `GenerationResult` sem redefinir contratos.
- O estado remoto do job e o estado local da cifra permanecem separados.

## References

- `_bmad-output/planning-artifacts/epics.md` - Epic 2 / Historia 2.1
- `_bmad-output/project-context.md` - regras de separacao entre estado remoto e estado local do editor
- `_bmad-output/planning-artifacts/architecture.md` - boundaries de `apps/web/features/chord-editor`
- `_bmad-output/implementation-artifacts/1-7-exibir-progresso-e-entregar-a-cifra-inicial-no-editor.md`

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- Story 2.1 criada a partir do backlog da Epic 2 e do editor entregue na 1.7.
- O melhor corte para cumprir o AC sem inflar escopo foi promover o rascunho local a fonte temporaria de verdade por `jobId`.
- A implementacao permaneceu toda em `apps/web/features/chord-editor`.

### Completion Notes List

- Persistencia de rascunho local adicionada em `sessionStorage`, separada do payload original do job.
- O editor agora restaura o rascunho local ao reabrir o mesmo `jobId`.
- O usuario consegue voltar explicitamente ao conteudo original sem perder o job original armazenado.
- Regressao do `web` validada com testes unitarios e de interface.
- ✅ Resolved review finding [patch]: remover antecipacao indevida do ajuste de tom do escopo da 2.1.
- ✅ Resolved review finding [patch]: restaurar rastreabilidade da 2.2 como story separada pronta para desenvolvimento.

### File List

- `_bmad-output/implementation-artifacts/2-1-permitir-edicao-manual-da-cifra-editavel.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `apps/web/src/features/chord-editor/chord-sheet-editor.tsx`
- `apps/web/src/features/chord-editor/editor-screen.tsx`
- `apps/web/src/features/chord-editor/editor-screen.spec.tsx`
- `apps/web/src/features/chord-editor/editor-session.ts`
- `apps/web/src/features/chord-editor/editor-session.spec.ts`

## Change Log

- 2026-07-05: story 2.1 criada e implementada com persistencia de rascunho local por `jobId`, restauracao do original e cobertura de regressao do editor.
- 2026-07-12: code review da 2.1 aplicado; escopo de transposicao removido e story 2.2 devolvida a `ready-for-dev`.
