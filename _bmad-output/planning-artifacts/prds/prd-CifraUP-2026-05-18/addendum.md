## Overflow And Downstream Notes

- Este addendum preserva profundidade util que nao deve inflar o PRD principal.
- UX detalhada ja rascunhada em `J:\CifraUP\_bmad-output\ux-definition-2026-05-18.md`.
- Arquitetura logica inicial ja rascunhada em `J:\CifraUP\_bmad-output\architecture-outline-2026-05-18.md`.

## Competitive Context

- Ultimate Guitar se posiciona oficialmente como plataforma para aprender e tocar musicas, com `Official Tabs`, recursos de acompanhamento e padroes de strumming visiveis em sua vitrine oficial.
- Songsterr se posiciona como arquivo de tabs com player online e ritmo, incluindo proposta de aprendizado mais interativo.
- Implicacao para CifraUP: nao faz sentido entrar por volume de repertorio ou player completo logo no MVP; o espaco mais defendivel continua sendo geracao sob demanda + edicao + apoio pratico de dedilhado.

## Technical Overflow

- Separar `resultado gerado` de `arranjo salvo` continua sendo decisao arquitetural forte.
- Score separado para cifra e tablatura continua recomendado.
- Fluxo assincrono de geracao continua sendo a opcao mais segura para UX e backend.

## UX Overflow

- A Home deve ser uma superficie de acao unica, nao uma pagina de descoberta de repertorio.
- O Editor Principal deve dar protagonismo a Cifra Editavel.
- A Tab Sugestiva deve aparecer como apoio lateral ou bloco secundario, nunca como eixo principal da interface.

## Open Strategic Cautions

- Risco juridico com conteudo de terceiros ainda precisa de fechamento antes de qualquer plano de lancamento.
- Se a qualidade da Cifra Inicial for inconsistente demais, a proposta de valor inteira enfraquece independentemente da existencia de dedilhado.
