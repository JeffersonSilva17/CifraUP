---
type: product-definition
created: "2026-05-18"
sources:
  - "brainstorming/brainstorming-session-2026-05-13-235115.md"
  - "brainstorming/brainstorming-session-2026-05-13-235115-distillate.md"
  - "brainstorming/brainstorming-session-2026-05-13-235115-distillate-adversarial-review.md"
  - "brainstorming/brainstorming-session-2026-05-18-mvp-narrowing.md"
status: draft
language: portugues
---

# Definicao de Produto

## Produto

Plataforma web focada em transformar uma musica encontrada pelo usuario em material tocavel inicial, com geracao assistida por IA de cifra editavel e, quando aplicavel, tablatura simples com sugestao de dedilhado ou batida para violao/guitarra.

## Proposta de Valor

- Reduzir o tempo entre "quero tocar esta musica" e "tenho uma base util para tocar".
- Entregar mais do que um catalogo estatico: gerar uma primeira versao ajustavel a partir de uma URL de YouTube.
- Cobrir uma dor frequente ignorada ou mal resolvida por muitos materiais existentes: falta de orientacao pratica de dedilhado/batida para violao/guitarra.

## Usuario Principal

- Musico casual a intermediario de violao ou guitarra.
- Usuario que quer tocar por hobby, estudo individual, ensaio informal ou acompanhamento simples.
- Usuario que aceita revisar pequenos erros, mas nao quer construir cifra ou tablatura do zero.

## Usuario Fora Do Foco Inicial

- Arranjador profissional.
- Multi-instrumentista que exige notacao formal completa.
- Professor que precisa material pedagogico refinado e consistente.
- Usuario que espera precisao de partitura profissional.

## Caso de Uso Principal

1. Usuario chega com uma URL de YouTube de uma musica que quer tocar.
2. Sistema processa a referencia e gera uma cifra inicial editavel.
3. Quando houver confianca suficiente e compatibilidade com o recorte do produto, sistema oferece tablatura simples de violao/guitarra com dedilhado ou batida sugerida.
4. Usuario revisa acordes, tom e sugestoes.
5. Usuario salva o resultado na propria biblioteca pessoal para estudo e reutilizacao.

## Saida Principal

- Cifra editavel.
- Elementos minimos:
  - titulo da musica informado ou confirmado pelo usuario;
  - secoes basicas;
  - acordes por linha ou trecho;
  - tom estimado;
  - sugestao simples de capo quando aplicavel.

## Saida Secundaria

- Tablatura simples para violao/guitarra.
- Escopo da tablatura:
  - apenas quando houver confianca suficiente;
  - foco em utilidade pratica;
  - padroes simples de dedilhado ou batida;
  - nao substitui arranjo completo nem notacao formal.

## Diferencial Inicial

- Nao competir por cobertura de biblioteca.
- Competir por velocidade de transformacao de uma musica desejada em material tocavel.
- Acrescentar orientacao pratica de dedilhado/batida onde o usuario tipicamente trava.

## Escopo Do MVP

- Entrada primaria por URL de YouTube.
- Geracao de cifra editavel.
- Revisao manual pelo usuario.
- Biblioteca pessoal privada.
- Tablatura simples com dedilhado/batida para violao/guitarra em casos suportados.

## Fora Do Escopo Do MVP

- Catalogo publico aberto.
- Busca ampla interna por repertorio.
- Upload arbitrario de audio ou video.
- Partitura tradicional.
- Tablatura detalhada para varios instrumentos.
- Arranjos completos por instrumento.
- Sincronizacao nota a nota com audio/video.
- Edicao colaborativa.
- Recursos sociais.
- Monetizacao complexa.

## Fluxo Principal

1. Colar URL.
2. Confirmar metadados basicos da musica, se necessario.
3. Receber cifra inicial.
4. Receber, quando possivel, sugestao opcional de tablatura/dedilhado.
5. Editar e corrigir.
6. Salvar na biblioteca pessoal.

## Requisitos Minimos De Qualidade

- Cifra precisa ser util o bastante para reduzir trabalho manual do usuario.
- A interface de edicao precisa permitir corrigir rapidamente tom, acordes e estrutura.
- Tablatura/dedilhado so deve ser exibida quando a confianca minima for atingida.
- Quando nao houver confianca suficiente, o sistema deve omitir a tablatura em vez de inventar detalhe enganoso.

## Hipoteses Principais

- Usuarios valorizam mais rapidez para tocar do que perfeicao formal de notacao.
- Uma cifra editavel com apoio opcional de dedilhado resolve uma dor mais frequente do que partitura completa.
- O recorte em violao/guitarra aumenta clareza de produto e reduz complexidade inicial.

## Riscos Principais

- Risco tecnico: qualidade inconsistente da geracao musical.
- Risco de UX: revisao manual ficar trabalhosa demais e anular o ganho de tempo.
- Risco juridico: uso de conteudo de terceiros e referencias do YouTube.
- Risco de posicionamento: parecer "mais um site de cifras" sem comunicar o ganho pratico.

## Perguntas Em Aberto

- Como a referencia do YouTube sera processada tecnicamente?
- Qual limiar de confianca libera exibicao de tablatura/dedilhado?
- O que sera armazenado na biblioteca pessoal: apenas resultado final ou tambem referencia de origem?
- Quais disclaimers e limitacoes juridicas precisam existir desde a primeira versao?

## Tese De MVP

Nao entrar no mercado como biblioteca concorrente do Cifra Club. Entrar como ferramenta de estudo e pratica que reduz atrito para gerar e ajustar uma cifra tocavel, com ajuda secundaria de tablatura/dedilhado simples para violao/guitarra quando isso realmente agrega.
