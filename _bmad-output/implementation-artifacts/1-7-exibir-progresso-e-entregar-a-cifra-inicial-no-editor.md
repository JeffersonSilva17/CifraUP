# Story 1.7: Exibir progresso e entregar a Cifra Inicial no editor

Status: done

## Story

Como musico que aguarda o resultado,  
Quero acompanhar o progresso e receber a Cifra Inicial em um editor legivel,  
Para que eu possa comecar a revisar e tocar imediatamente.

## Acceptance Criteria

1. Dado que o job ainda esta em andamento, quando o frontend consultar o status, entao a interface deve exibir progresso perceptivel sem spinner isolado e deve comunicar claramente o estado atual do processamento.
2. Dado que o job chegue a `completed` ou `completed_with_review`, quando o frontend receber o resultado, entao a aplicacao deve abrir a Cifra Inicial em um contexto imediatamente editavel, a tela deve diferenciar cabecalho, corpo da cifra e acoes principais, a cifra deve ser o artefato central da tela e o contrato deve permitir sinalizar `confidenceState` para a interface.

## Tasks / Subtasks

- [ ] Estruturar a navegacao minima entre Home e editor sem dependencia nova (AC: 2)
  - [ ] Introduzir uma camada minima de roteamento no `apps/web` compativel com a estrutura prevista pela arquitetura (`home` e `editor`), sem adicionar `react-router-dom`.
  - [ ] Preservar a Home como ponto de entrada do fluxo e permitir abrir o editor por estado local/URL quando o job estiver pronto.
  - [ ] Garantir navegacao reversivel (voltar para Home) sem perder a separacao entre estado de polling e estado do editor.
- [ ] Entregar a transicao do polling para o editor (AC: 1, 2)
  - [ ] Atualizar o fluxo de `generation-jobs` para continuar mostrando progresso perceptivel enquanto `pending`/`processing`.
  - [ ] Quando o job atingir `completed` ou `completed_with_review`, abrir automaticamente o editor com o `GenerationResult` recebido.
  - [ ] Manter o payload do job acessivel ao editor sem acoplar a feature de edicao ao estado de polling.
- [ ] Criar o contexto inicial do editor de cifra (AC: 2)
  - [ ] Implementar `apps/web/src/features/chord-editor/` com um `Chord Sheet Editor` inicial usando o `result.content` retornado pela API.
  - [ ] Diferenciar visualmente cabecalho do arranjo, corpo da cifra e acoes principais.
  - [ ] Tornar a cifra imediatamente editavel no frontend, com estado local proprio e sem sobrescrever o `GenerationResult` original.
  - [ ] Exibir metadados minimos (`title`, `artist`, `key`, `capo`) e `confidenceState` em contexto secundario.
- [ ] Preservar contratos, boundaries e comportamento do MVP (AC: 1, 2)
  - [ ] Nao introduzir persistencia de `SavedArrangement` nesta story.
  - [ ] Nao introduzir `Tab Sugestiva`, auth, modal de save ou publicacao.
  - [ ] Nao mover regra de negocio para componentes; o frontend deve apenas consumir os contratos existentes.
- [ ] Validar regressao e qualidade (AC: 1, 2)
  - [ ] Cobrir navegacao Home -> polling -> editor no `web`.
  - [ ] Cobrir renderizacao de `completed` e `completed_with_review` no editor.
  - [ ] Cobrir que o estado editado fica separado do payload original.
  - [ ] Rodar `nx test web`, `nx test contracts`, `nx build web` e qualquer teste adicional tocado pela implementacao.

### Review Findings

- [x] [Review][Patch] Alinhar o confidence panel ao `confidenceState` real do contrato [apps/web/src/features/chord-editor/editor-screen.tsx:11]
- [x] [Review][Patch] Tratar estados terminais sem `result` como falha recuperavel no polling [apps/web/src/features/generation-jobs/use-generation-job-polling.ts:11]
- [x] [Review][Patch] Retomar acompanhamento ao abrir `/editor` sem sessao pronta e manter progresso perceptivel [apps/web/src/app/router/routes/editor.route.tsx:1]
- [x] [Review][Patch] Evitar loop de historico ao voltar do editor [apps/web/src/app/router/routes/editor.route.tsx:114]
- [x] [Review][Patch] Proteger `sessionStorage` indisponivel durante persistencia e leitura da sessao do editor [apps/web/src/features/chord-editor/editor-session.ts:1]
- [x] [Review][Patch] Resetar o rascunho local quando um novo job for aberto no editor [apps/web/src/features/chord-editor/editor-screen.tsx:26]
- [x] [Review][Patch] Expor retry tambem para `failed` e fortalecer a cobertura de testes do fluxo [apps/web/src/features/generation-jobs/processing-status-strip.tsx:1]

## Dev Notes

### Contexto da historia

- A `1.6` fechou o ciclo tecnico `job -> processamento -> result -> polling`, mas a Home ainda continua como destino final da experiencia.
- O objetivo da `1.7` e entregar a primeira versao do `Chord Sheet Editor` e tirar a cifra pronta do contexto de espera.
- O risco principal aqui e misturar o estado do editor com o estado de polling, o que contraria o `project-context.md` e vai quebrar as historias da Epic 2.

### Inteligencia das historias anteriores

**Historia 1.5**
- `POST /generation-jobs` e `GET /generation-jobs/:jobId` ja estao ligados ao frontend.
- O hook `useGenerationJobPolling` ja conhece `job`, `jobId`, `currentStatus`, `errorMessage` e protege contra stale responses.

**Historia 1.6**
- `GenerationResult` agora retorna `content`, `metadata.title`, `metadata.artist`, `metadata.key` e `metadata.capo`.
- `confidenceState` ja chega como `chordReady` ou `chordReadyWithReview`.
- O resultado do job ja fica disponivel no frontend; falta abrir e renderizar isso no editor.

### Estado atual relevante do codigo

**`apps/web/src/app/app.tsx`**
- Hoje a aplicacao ainda funciona como uma pagina unica.
- A Home foi enriquecida visualmente, mas ainda nao existe separacao real entre tela inicial e contexto do editor.

**`apps/web/src/main.tsx`**
- Hoje renderiza apenas `App`, sem provider de roteamento.
- A story pode introduzir um roteamento minimo proprio, desde que nao adicione dependencia nova.

**`apps/web/src/features/generation-jobs/use-generation-job-polling.ts`**
- Ja mantem `job` completo quando o backend retorna terminal success.
- Esse hook e o melhor ponto para disparar a transicao para o editor, mas sem virar a fonte de verdade do estado editado.

**`apps/web/src/features/generation-jobs/processing-status-strip.tsx`**
- Ja cobre mensagens de `pending`, `processing`, `completed`, `completed_with_review` e `failed`.
- Preserve a funcao de progresso; nao transforme o strip no proprio editor.

**`libs/contracts/src/lib/generation-jobs/generation-job-status-response.ts`**
- Ja expoe `confidenceState`, `result`, `createdAt`, `updatedAt` e `completedAt`.
- A story deve consumir o contrato, nao redefini-lo.

### Guardrails de implementacao

- Nao adicionar `react-router-dom`, React Query, Zustand ou qualquer dependencia nova para resolver navegacao/estado.
- Se for necessario roteamento, use uma camada minima local no `apps/web` com `window.history`/`URLSearchParams` ou provider proprio leve.
- O estado do editor deve nascer separado do `GenerationResult` original assim que a cifra for aberta.
- O editor deve receber a cifra pronta para uso imediato: abrir a tela ja com o texto editavel, sem passo extra de confirmacao.
- `confidenceState` deve aparecer como apoio visual secundario, sem competir com a cifra principal.
- Nao introduzir salvamento, autosave, auth ou biblioteca nesta story.
- Nao regrida a Home: o fluxo `URL -> polling -> editor` deve continuar funcional mesmo com a nova camada visual.

### UX e produto

**Referencia:** `ux-design-specification.md`

**Processing Status Strip**
- mostrar etapa atual, estado do job e mensagem curta;
- progresso perceptivel sem spinner solto;
- retry apenas em falha.

**Chord Sheet Editor**
- artefato central da tela;
- cabecalho do arranjo, corpo da cifra, acoes principais;
- leitura e edicao ativa;
- foco visual forte, legibilidade e navegacao por teclado.

**Confidence Panel**
- painel secundario;
- rotulos textuais, nao depender so de cor;
- nao competir visualmente com a cifra.

### Estrategia alvo sugerida

```text
apps/web/src/
  app/
    providers/
      router-provider.tsx
    router/
      index.tsx
      routes/
        home.route.tsx
        editor.route.tsx
  features/
    generation-jobs/
      use-generation-job-polling.ts
      processing-status-strip.tsx
    chord-editor/
      chord-sheet-editor.tsx
      chord-sheet-editor.spec.tsx
      editor-screen.tsx
      editor-screen.spec.tsx
```

Observacao:
- se a implementacao ficar mais simples sem reproduzir exatamente todos esses nomes, preserve pelo menos os boundaries `home` vs `editor` e `generation-jobs` vs `chord-editor`.

### Testing Requirements

- `web`
  - cobrir a navegacao da Home para o editor quando o job terminal chega com `result`;
  - cobrir `completed` e `completed_with_review`;
  - cobrir separacao entre `GenerationResult` original e estado editado local;
  - cobrir renderizacao de metadados e `confidenceState`;
  - cobrir retorno para Home ou reinicio do fluxo sem quebrar a sessao atual.
- `contracts`
  - so tocar se a story exigir ajuste real de shape; caso contrario, manter regressao verde.

### Library / Framework Requirements

- Reusar React 19 + Vite 8 + Vitest 4.
- Nao adicionar dependencia de roteamento nova nesta story.
- Preferir componentes simples e estado explicito a abstrações prematuras.

## Architecture Compliance

- `apps/web/features/url-intake` continua cuidando apenas da entrada da URL.
- `apps/web/features/generation-jobs` continua cuidando do polling e estado do job.
- `apps/web/features/chord-editor` passa a cuidar do artefato principal editavel.
- O frontend continua falando apenas com `apps/api` via contratos de `libs/contracts`.
- `GenerationJob`, `GenerationResult` e estado editado local continuam semanticamente separados.

## Project Structure Notes

- A estrutura prevista pela arquitetura ja menciona `home.route.tsx` e `editor.route.tsx`, mas esses arquivos ainda nao existem no codigo atual.
- Isso significa que a `1.7` pode inaugurar uma navegacao minima propria no `apps/web`.
- O backend ja entrega tudo que a story precisa para abrir o editor; o trabalho aqui e predominantemente de `web`.

## Git Intelligence Summary

- A `1.6` acabou de estabilizar o polling com `result` real e `confidenceState`; a `1.7` deve consumir essa entrega, nao refaze-la.
- O `web` ainda esta leve em estrutura de rotas e features de editor, entao a implementacao precisa criar a base sem inflar escopo com Epic 2/3.

## References

- `_bmad-output/planning-artifacts/epics.md` - Epic 1 / Historia 1.7
- `_bmad-output/planning-artifacts/architecture.md` - boundaries do `web`, features e rotas previstas
- `_bmad-output/planning-artifacts/ux-design-specification.md` - `Processing Status Strip`, `Chord Sheet Editor`, `Confidence Panel`
- `_bmad-output/planning-artifacts/prds/prd-CifraUP-2026-05-18/prd.md` - `FR-4`, `FR-5`, `FR-6`
- `_bmad-output/project-context.md` - stack, boundaries e anti-patterns
- `_bmad-output/implementation-artifacts/1-6-produzir-cifra-inicial-com-metadados-minimos.md`
- `_bmad-output/implementation-artifacts/1-5-criar-e-rastrear-o-generation-job.md`

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- Story 1.7 criada manualmente a partir da Epic 1 apos fechamento da 1.6.
- A arquitetura de referencia do `web` ja previa `home.route.tsx` e `editor.route.tsx`, mas o codigo atual ainda nao implementa essa camada.
- A `1.7` foi preparada para entregar o primeiro `Chord Sheet Editor` sem puxar dependencias novas nem antecipar `SavedArrangement`.

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.
- Story preparada para transicionar do polling da Home para um editor legivel e imediatamente editavel.
- Guardrails adicionados para evitar mistura entre estado do polling e estado do editor.

### File List

- `_bmad-output/implementation-artifacts/1-7-exibir-progresso-e-entregar-a-cifra-inicial-no-editor.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`

## Change Log

- 2026-06-30: story 1.7 criada com foco em navegacao minima, entrega da cifra no editor e separacao entre polling e estado editado local.
