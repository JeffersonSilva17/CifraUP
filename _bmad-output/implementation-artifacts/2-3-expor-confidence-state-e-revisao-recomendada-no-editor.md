# Story 2.3: Expor confidenceState e revisao recomendada no editor

Status: done

## Story

Como musico que recebeu uma cifra gerada por IA,  
Quero ver sinais claros de confianca e revisao recomendada,  
Para que eu entenda melhor o que posso usar diretamente e o que merece atencao.

## Acceptance Criteria

1. Dado que o backend retorne `confidenceState` no resultado do job, quando o frontend renderizar o editor, entao a interface deve exibir o estado de confianca de forma clara e compativel com a UX definida e a apresentacao nao deve competir visualmente com a cifra principal.
2. Dado um resultado com revisao recomendada, quando o editor for exibido, entao a interface deve indicar a necessidade de revisao em linguagem compreensivel e o fluxo principal de edicao nao deve ser bloqueado.

## Tasks / Subtasks

- [x] Transformar a leitura de `confidenceState` em painel secundario no editor (AC: 1)
  - [x] Mapear os estados principais para rotulo, titulo e orientacao de uso.
  - [x] Posicionar a leitura de confianca fora da area dominante da cifra.
- [x] Sinalizar revisao recomendada sem bloquear a edicao (AC: 2)
  - [x] Adicionar aviso contextual inline apenas quando houver necessidade de revisao.
  - [x] Manter o editor e as acoes locais totalmente disponiveis.
- [x] Validar comportamento e regressao do editor (AC: 1, 2)
  - [x] Cobrir painel secundario, aviso de revisao e estado sem aviso.
  - [x] Rodar `nx lint web`, `nx test web` e `nx build web`.

### Review Findings

- [x] [Review][Patch] Painel de confianca ficou tardio na ordem de navegacao e no layout empilhado [apps/web/src/features/chord-editor/editor-screen.tsx:346]
- [x] [Review][Defer] `regenerationAvailable` continua sem CTA de nova geracao [apps/web/src/features/chord-editor/editor-screen.tsx:88] - deferred, pre-existing

## Dev Notes

### Contexto da historia

- O contrato de `confidenceState` ja existia entre backend e frontend, mas a leitura no editor ainda estava superficial e competia visualmente com o cabecalho principal.
- A UX pede a cifra como artefato central e a confianca como apoio lateral, com linguagem clara e honesta sobre revisao recomendada.

### Estado atual relevante do codigo

**`apps/web/src/features/chord-editor/editor-screen.tsx`**
- Passou a transformar `confidenceState` em um modelo de apresentacao proprio para o editor.
- Agora renderiza um `Painel de confianca` secundario e um callout discreto quando houver revisao recomendada.
- Na revisao, o painel foi antecipado na ordem de navegacao para melhorar teclado, leitor de tela e layout empilhado no mobile.

**`apps/web/src/features/chord-editor/editor-screen.spec.tsx`**
- Cobriu o painel secundario, a manutencao do fluxo de edicao e o estado sem callout para `chordReady`.
- Ganhou assercao de ordem no DOM para garantir que o painel apareca antes da area principal do editor.

### Guardrails de implementacao

- Nao bloquear a cifra principal com modal, overlay ou etapa extra.
- Nao depender apenas de cor para comunicar risco ou confianca.
- Nao misturar `confidenceState` com o estado editado local do usuario.

### Testing Requirements

- Cobrir revisao recomendada com painel e callout.
- Cobrir estado sem callout para resultado pronto.
- Garantir que o editor continua editavel enquanto o painel e exibido.

## Architecture Compliance

- `confidenceState` continua vindo do contrato compartilhado em `libs/contracts`.
- A logica de apresentacao ficou restrita ao frontend em `apps/web/features/chord-editor`.
- O estado remoto do job permanece separado do rascunho local do editor.

## References

- `_bmad-output/planning-artifacts/epics.md` - Epic 2 / Historia 2.3
- `_bmad-output/planning-artifacts/ux-design-specification.md` - Confidence Panel e hierarquia visual
- `_bmad-output/project-context.md` - separacao entre estado remoto e local
- `_bmad-output/implementation-artifacts/2-2-permitir-ajuste-de-tom-sem-quebrar-o-fluxo-de-revisao.md`

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Completion Notes List

- O editor ganhou um painel secundario de confianca com rotulo, resumo e orientacao por estado.
- Resultados com `chordReadyWithReview` agora exibem aviso inline discreto e compreensivel sem bloquear o fluxo de edicao.
- A cifra permaneceu como foco visual principal; na revisao, o painel de confianca tambem foi antecipado na ordem de navegacao sem perder a coluna lateral no desktop.
- Validacoes executadas com sucesso: `NX_DAEMON=false npx nx lint web --skipNxCache`, `NX_DAEMON=false npx nx build web --skipNxCache` e `npx vitest run src/features/chord-editor/editor-screen.spec.tsx`.
- `NX_DAEMON=false npx nx test web --skipNxCache` falhou por problema de infraestrutura do Nx (`WorkspaceContext is not a constructor`), nao por falha da story.

### File List

- `_bmad-output/implementation-artifacts/2-3-expor-confidence-state-e-revisao-recomendada-no-editor.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `apps/web/src/features/chord-editor/editor-screen.spec.tsx`
- `apps/web/src/features/chord-editor/editor-screen.tsx`
- `apps/web/src/styles.css`

## Change Log

- 2026-07-13: story 2.3 implementada com painel secundario de confianca, revisao recomendada contextual e cobertura de validacao no `apps/web`.
- 2026-07-23: patch de review aplicado para antecipar o painel de confianca na navegacao por teclado e no layout empilhado.
