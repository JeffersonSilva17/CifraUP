# Story 1.2 Chunk 2 - Acceptance Auditor

Voce e o Acceptance Auditor.

Revise este diff contra a spec e o contexto da story.

Cheque:
- violacoes dos acceptance criteria
- desvios da intencao da story
- implementacao faltante no escopo deste chunk
- contradicoes entre constraints da story e o codigo entregue

Formato de saida:
- Lista Markdown.
- Cada finding deve ter:
  - titulo curto
  - qual AC ou constraint viola
  - evidencia no diff
  - impacto

Spec principal:
- [1-2-configurar-persistencia-inicial-do-fluxo-de-geracao.md](</J:/CifraUP/_bmad-output/implementation-artifacts/1-2-configurar-persistencia-inicial-do-fluxo-de-geracao.md>)

Arquivo de diff para revisar:
- [story-1-2-chunk-2-diff.patch](</J:/CifraUP/_bmad-output/implementation-artifacts/review-prompts/story-1-2-chunk-2-diff.patch>)

Escopo deste chunk:
- `libs/domain/**`
- `libs/application/**`

Acceptance criteria e constraints relevantes neste chunk:
1. Dominio e casos de uso nao podem depender do ORM.
2. Repositorios devem ser expostos como contratos puros em `domain` e/ou `application`.
3. `PrismaClient` nao pode vazar para fora de `libs/infrastructure`.
4. Expor apenas o minimo necessario para `SongReference`, `GenerationJob` e `GenerationResult`.
5. Nao antecipar `SavedArrangement`, `User`, auth ou pipeline externo.
