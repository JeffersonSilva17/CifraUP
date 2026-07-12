# Story 2.2: Permitir ajuste de tom sem quebrar o fluxo de revisao

Status: ready-for-dev

## Story

Como musico que quer tocar em outra tonalidade,  
Quero ajustar o tom da cifra antes de salvar,  
Para que o material gerado fique mais util para minha pratica.

## Acceptance Criteria

1. Dado que o usuario esteja no editor com uma Cifra Editavel carregada, quando ele solicitar ajuste de tom, entao a funcionalidade deve estar disponivel sem fluxo complexo e o resultado ajustado deve permanecer no mesmo contexto de edicao.
2. Dado que o tom seja ajustado em semitons suportados pela regra de transposicao do MVP, quando a cifra for atualizada, entao acordes e tom exibido devem refletir a nova tonalidade de forma consistente e a cifra transposta deve preservar a estrutura textual editada pelo usuario.
3. Dado que a operacao de transposicao nao possa ser aplicada ao trecho atual, quando o usuario solicitar o ajuste, entao o sistema deve informar erro claro no mesmo contexto do editor e nao deve descartar as edicoes locais existentes.

## Tasks / Subtasks

- [ ] Introduzir a regra local de transposicao para o MVP no `apps/web` (AC: 2, 3)
  - [ ] Criar um util puro para transpor acordes simples e slash chords por semitom.
  - [ ] Atualizar a tonalidade exibida no editor junto com o conteudo transposto.
  - [ ] Tratar falhas de tom ausente ou trecho sem acordes suportados com mensagem clara.
- [ ] Expor ajuste de tom no contexto do editor sem fluxo complexo (AC: 1)
  - [ ] Adicionar acoes locais de subir e descer um semitom direto no editor.
  - [ ] Manter o usuario na mesma tela e preservar o estado editado atual.
- [ ] Preservar o rascunho local como fonte temporaria de verdade (AC: 2, 3)
  - [ ] Persistir tambem a tonalidade local junto do conteudo editado por `jobId`.
  - [ ] Garantir que restaurar o original reverta conteudo e tonalidade.
- [ ] Validar regressao e qualidade (AC: 1, 2, 3)
  - [ ] Cobrir transposicao bem-sucedida, erro inline e preservacao das edicoes locais.
  - [ ] Rodar `nx test web` e `nx build web`.

## Dev Notes

### Contexto da historia

- A `2.1` tornou o rascunho local a fonte temporaria de verdade; a `2.2` precisa operar em cima desse rascunho, nao em cima do payload original do job.
- O principal risco aqui e criar uma transposicao que descarte texto livre ou sobrescreva silenciosamente o estado local do usuario.
- O recorte do MVP permite uma regra local de transposicao no frontend, sem dependencia nova e sem backend.

### Estado atual relevante do codigo

**`apps/web/src/features/chord-editor/editor-screen.tsx`**
- Ja concentra o artefato principal, os metadados secundarios e as acoes locais.
- Agora passa a controlar `content` e `key` do rascunho local no mesmo estado.

**`apps/web/src/features/chord-editor/editor-session.ts`**
- Evoluiu de texto puro para objeto de rascunho (`content` + `key`) persistido por `jobId`.

**`apps/web/src/features/chord-editor/transpose-chord-sheet.ts`**
- Novo util puro com regra de transposicao do MVP para acordes simples, sufixos e slash chords.

### Guardrails de implementacao

- Nao adicionar lib externa de teoria musical.
- Nao criar fluxo modal, wizard ou tela separada para ajuste de tom.
- Nao mutar `GenerationResult`.
- Nao descartar rascunho local em caso de erro de transposicao.
- Nao antecipar salvamento, `Tab Sugestiva` ou acoplamento com backend.

### Testing Requirements

- Cobrir transposicao de acordes e tonalidade exibida.
- Cobrir preservacao de estrutura textual e rascunho ja editado.
- Cobrir falha quando a tonalidade estiver ausente ou o trecho nao puder ser transposto.

## Architecture Compliance

- A regra continua em `apps/web/features/chord-editor`, sem poluir `generation-jobs`.
- O estado remoto do job continua separado do estado local do editor.
- Nenhum contrato HTTP ou shared contract foi alterado para esta story.

## References

- `_bmad-output/planning-artifacts/epics.md` - Epic 2 / Historia 2.2
- `_bmad-output/project-context.md` - separacao entre estado remoto e local
- `_bmad-output/implementation-artifacts/2-1-permitir-edicao-manual-da-cifra-editavel.md`

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Completion Notes List

- Story 2.2 preparada para desenvolvimento isolado apos o fechamento correto da 2.1.

### File List

- `_bmad-output/implementation-artifacts/2-2-permitir-ajuste-de-tom-sem-quebrar-o-fluxo-de-revisao.md`

## Change Log

- 2026-07-09: story 2.2 criada com contexto e guardrails para implementar ajuste de tom apos o fechamento da 2.1.
