---
type: ux-definition
created: "2026-05-18"
status: draft
language: portugues
sources:
  - "product-definition-2026-05-18.md"
  - "prd-2026-05-18.md"
---

# UX Definition

## 1. Objetivo De UX

Levar o usuario de uma musica encontrada no YouTube ate uma cifra utilizavel com o menor atrito possivel, preservando confianca e controle quando a IA estiver incerta.

## 2. Principios De UX

- velocidade primeiro;
- clareza acima de sofisticacao visual;
- IA como assistente revisavel, nao autoridade absoluta;
- ocultar complexidade tecnica;
- nao mostrar tablatura/dedilhado quando a confianca for baixa.

## 3. Usuario Alvo

- musico casual/intermediario de violao ou guitarra;
- chega com intencao pratica: tocar agora, estudar hoje, ensaiar rapido;
- aceita revisar, mas nao aceita fluxo longo ou confuso.

## 4. Jornada Principal

1. Usuario chega na landing ou home.
2. Cola a URL de YouTube.
3. Sistema valida e inicia processamento.
4. Usuario confirma dados minimos se houver ambiguidade.
5. Sistema entrega cifra inicial.
6. Sistema mostra sugestao opcional de tablatura/dedilhado quando aplicavel.
7. Usuario edita.
8. Usuario salva.
9. Usuario reencontra o material na biblioteca pessoal.

## 5. Telas Principais

### 5.1 Home / Entrada

Objetivo:
- iniciar o fluxo principal imediatamente.

Conteudo:
- campo dominante para colar URL;
- CTA principal: gerar cifra;
- explicacao curta de valor;
- aviso discreto de que dedilhado/tablatura so aparece em casos suportados.

Comportamento:
- usuario nao deve precisar navegar por menus para comecar;
- home deve deixar claro que o produto nao e um catalogo tradicional.

### 5.2 Validacao / Confirmacao

Objetivo:
- resolver ambiguidade minima antes da geracao final.

Conteudo:
- preview da URL recebida;
- titulo identificado ou campo para ajuste;
- artista opcional quando necessario;
- CTA: continuar geracao.

Comportamento:
- esta etapa deve aparecer apenas quando realmente precisar;
- se os metadados forem claros, sistema pode pular essa tela.

### 5.3 Processamento

Objetivo:
- manter confianca durante espera.

Conteudo:
- estado de progresso simples;
- mensagem explicando que a cifra esta sendo preparada;
- mensagem separada indicando que tablatura/dedilhado so sera exibida se houver confianca.

Comportamento:
- nao prometer precisao alta;
- nao usar jargao tecnico;
- permitir retorno claro em caso de falha.

### 5.4 Editor Principal

Objetivo:
- ser o centro do produto.

Conteudo:
- cabecalho com titulo, artista, tom estimado, capo quando houver;
- area principal com cifra editavel;
- painel secundario para sugestao de tablatura/dedilhado, quando disponivel;
- acoes de salvar, ajustar tom e voltar para biblioteca.

Comportamento:
- cifra ocupa protagonismo visual;
- tablatura/dedilhado aparece como apoio lateral ou bloco destacavel, nao como camada dominante;
- ausencia de tablatura deve ser tratada com naturalidade, sem parecer erro.

### 5.5 Biblioteca Pessoal

Objetivo:
- dar continuidade de uso.

Conteudo:
- lista de materiais salvos;
- titulo, data e status basico;
- CTA para reabrir.

Comportamento:
- biblioteca deve parecer privada e utilitaria;
- foco em recuperar rapido, nao em explorar socialmente.

## 6. Componentes Criticos

### Campo De URL

- aceita colar facilmente;
- mostra erro claro para URL invalida;
- deve suportar colar e enviar sem friccao.

### Editor De Cifra

- texto editavel;
- estrutura simples;
- ajuste de acordes e tom sem modal complexo;
- salvar sempre acessivel.

### Painel De Tablatura / Dedilhado

- exibido apenas quando houver suporte;
- deve incluir aviso curto de que a sugestao e revisavel;
- deve ser facil ocultar para quem quiser focar so na cifra.

## 7. Estados E Excecoes

### URL Invalida

- mensagem clara e curta;
- manter usuario no mesmo contexto de entrada.

### Geracao Parcial

- se cifra estiver pronta e tablatura nao, exibir cifra normalmente;
- nunca bloquear a entrega principal por falta da secundaria.

### Baixa Confianca Em Tablatura

- ocultar sugestao;
- opcionalmente informar que a cifra foi gerada sem padrao de dedilhado confiavel.

### Falha De Processamento

- explicar que nao foi possivel gerar;
- oferecer nova tentativa;
- nao culpar o usuario com mensagens tecnicas.

## 8. Hierarquia De Informacao

1. URL / acao principal.
2. Cifra gerada.
3. Controles de revisao.
4. Tablatura/dedilhado opcional.
5. Biblioteca pessoal.

## 9. Decisoes De UX Ja Fechadas

- produto entra por URL, nao por busca interna ampla;
- cifra e o elemento principal da experiencia;
- tablatura/dedilhado e suporte secundario;
- revisao manual faz parte do fluxo normal;
- salvamento em biblioteca pessoal e parte do caso principal.

## 10. Decisoes De UX Ainda Em Aberto

- usuario precisa autenticar antes de gerar ou apenas antes de salvar;
- melhor formato para ajuste de tom: botao dedicado, menu ou atalho no editor;
- melhor disposicao da tablatura: painel lateral, aba ou bloco abaixo da cifra;
- nivel de detalhe do feedback durante processamento.

## 11. Wireflow Em Texto

Home -> Validacao opcional -> Processamento -> Editor principal -> Salvamento -> Biblioteca pessoal -> Reabertura no editor

## 12. Riscos De UX

- editor virar um bloco de texto dificil de corrigir;
- fluxo de validacao atrapalhar a promessa de rapidez;
- tablatura parecer promessa central e decepcionar quando ausente;
- biblioteca pessoal ficar secundaria demais e enfraquecer recorrencia.

## 13. Resultado Esperado

Usuario sente que a plataforma encurta o caminho ate tocar a musica, sem vender perfeicao e sem exigir comportamento de usuario avancado.
