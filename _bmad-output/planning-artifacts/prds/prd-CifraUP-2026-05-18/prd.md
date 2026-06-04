---
title: CifraUP MVP
status: draft
created: 2026-05-18
updated: 2026-05-18
---

# PRD: CifraUP MVP

## 0. Document Purpose

Este PRD define o escopo e os requisitos do MVP do CifraUP para PM, UX, arquitetura e workflows posteriores de epicos/historias. Ele consolida os artefatos previos em um formato BMAD com termos estabilizados, jornadas de usuario, features agrupadas e requisitos funcionais globais. O PRD se apoia nos insumos ja produzidos em `J:\CifraUP\_bmad-output\product-definition-2026-05-18.md`, `J:\CifraUP\_bmad-output\ux-definition-2026-05-18.md` e `J:\CifraUP\_bmad-output\architecture-outline-2026-05-18.md`; esses documentos aprofundam UX e arquitetura, mas nao substituem este PRD.

## 1. Vision

CifraUP e uma plataforma web para transformar rapidamente uma musica que o usuario encontrou em material tocavel inicial. Em vez de competir como biblioteca publica de repertorio, o produto entra pelo caminho mais direto: o usuario chega com uma URL de YouTube e recebe uma Cifra editavel que reduz drasticamente o trabalho de sair do zero.

O diferencial do MVP nao e prometer notacao formal completa. O diferencial e encurtar o caminho entre "quero tocar esta musica" e "ja tenho uma base pratica para tocar", incluindo, quando houver confianca suficiente, uma Tab Sugestiva com dedilhado ou batida simples para Violao/Guitarra. A IA funciona como assistente revisavel, nao como autoridade final.

## 2. Target User

### 2.1 Primary Persona

O usuario principal e um Musico Pratico Casual/Intermediario de Violao/Guitarra. Ele usa YouTube para descobrir ou ouvir musicas, quer estudar, tocar por hobby ou ensaiar rapidamente, aceita corrigir pequenos erros, mas nao quer montar uma cifra ou tablatura inteira manualmente.

### 2.2 Jobs To Be Done

- Quando encontro uma musica que quero tocar, quero gerar rapidamente uma base util para nao comecar do zero.
- Quando a musica depende de uma mao ou batida caracteristica, quero uma sugestao inicial para encurtar a tentativa e erro.
- Quando a geracao vier imperfeita, quero corrigir rapidamente e salvar minha propria versao.

### 2.3 Non-Users (v1)

- Arranjadores profissionais que precisam de notacao formal completa.
- Multi-instrumentistas que esperam suporte amplo por instrumento no MVP.
- Professores que dependem de material pedagogico refinado e consistente.
- Usuarios que buscam uma biblioteca publica massiva para consumo passivo.

### 2.4 Key User Journeys

- **UJ-1. Musico gera uma cifra a partir de uma URL para tocar no mesmo dia.**
  - **Persona + context:** violonista casual encontra uma musica no YouTube e quer tocar ainda hoje.
  - **Entry state:** usuario chega na Home, sem precisar navegar por catalogo.
  - **Path:** cola URL; valida a referencia; confirma metadados se necessario; aguarda processamento; recebe a Cifra Inicial.
  - **Climax:** a Cifra Inicial aparece pronta para leitura e edicao, sinalizando que o usuario ja pode comecar a tocar.
  - **Resolution:** usuario ajusta detalhes, salva e reutiliza depois.

- **UJ-2. Musico usa apoio de dedilhado quando a musica pede uma guia mais pratica.**
  - **Persona + context:** guitarrista intermediario entende acordes, mas trava quando precisa deduzir uma pegada inicial.
  - **Entry state:** Cifra Inicial ja foi gerada.
  - **Path:** sistema avalia confianca; exibe Tab Sugestiva se aplicavel; usuario revisa junto com a cifra.
  - **Climax:** usuario encontra uma orientacao pratica suficiente para destravar o estudo.
  - **Resolution:** usuario usa, ignora ou ajusta a sugestao conforme preferencia.
  - **Edge case:** se a confianca for baixa, a Tab Sugestiva nao aparece e a jornada continua apenas com a cifra.

- **UJ-3. Musico recupera sua propria versao depois de editar.**
  - **Persona + context:** usuario volta dias depois para continuar praticando a mesma musica.
  - **Entry state:** item salvo na Biblioteca Pessoal.
  - **Path:** abre a biblioteca; seleciona o arranjo salvo; reabre no editor.
  - **Climax:** encontra exatamente a versao revisada que aprovou antes.
  - **Resolution:** continua estudo ou faz novos ajustes.

## 3. Glossary

- **Home** - superficie inicial focada em colar uma URL e iniciar o fluxo.
- **URL de Origem** - referencia principal de entrada no MVP; neste documento significa URL valida de YouTube.
- **Cifra Inicial** - primeira versao gerada pelo sistema com secoes, acordes, tom estimado e, quando aplicavel, capo.
- **Cifra Editavel** - versao da cifra que o usuario pode revisar e alterar antes de salvar.
- **Tab Sugestiva** - tablatura simples opcional para Violao/Guitarra com dedilhado ou batida sugeridos; nao equivale a arranjo completo.
- **Biblioteca Pessoal** - area privada onde o usuario guarda materiais salvos.
- **Confianca de Tablatura** - sinal interno usado para decidir se a Tab Sugestiva pode ser mostrada sem risco excessivo de induzir erro.
- **Arranjo Salvo** - resultado final aprovado pelo usuario e armazenado na Biblioteca Pessoal.

## 4. Features

### 4.1 Entrada por URL de Origem
**Description:** O produto comeca com o menor atrito possivel. O usuario chega na Home e cola uma URL de Origem valida para iniciar a geracao. O sistema nao depende de busca interna ampla, nao exige descoberta por catalogo e nao tenta converter a experiencia em navegação de biblioteca. Realiza UJ-1.

**Functional Requirements:**

#### FR-1: Receber URL de Origem

O usuario pode colar uma URL de Origem valida na Home para iniciar o fluxo. Realiza UJ-1.

**Consequences (testable):**
- A Home exibe um campo dominante para colar a URL de Origem.
- O envio da URL aciona o fluxo principal sem exigir navegacao adicional.

#### FR-2: Validar URL de Origem

O sistema valida se a URL de Origem esta em formato suportado antes de iniciar o processamento. Realiza UJ-1.

**Consequences (testable):**
- O sistema informa erro claro quando a URL nao for suportada.
- O sistema mantem o usuario no contexto da Home quando houver erro de validacao.

### 4.2 Confirmacao Minima de Metadados
**Description:** O sistema deve minimizar atrito, mas pode pedir confirmacao quando a referencia da musica vier ambigua ou insuficiente. Esta etapa existe para melhorar a geracao sem transformar o fluxo em formulario longo. Realiza UJ-1.

**Functional Requirements:**

#### FR-3: Confirmar ou ajustar metadados minimos

O usuario pode confirmar ou ajustar os metadados minimos da musica quando necessario. Realiza UJ-1.

**Consequences (testable):**
- O sistema pode pedir confirmacao de titulo antes da geracao final ou antes do salvamento.
- O sistema pode solicitar artista apenas quando isso melhorar a geracao com baixo atrito.

**Out of Scope:**
- Metadados extensos obrigatorios.
- Cadastro detalhado de repertorio.

### 4.3 Geracao de Cifra Inicial
**Description:** A Cifra Inicial e o centro do produto. Ela deve entregar rapidamente uma base tocavel, mesmo que nao perfeita, e servir como ponto de partida para revisao do usuario. O produto principal e esta capacidade, nao a notacao formal completa. Realiza UJ-1 e UJ-3.

**Functional Requirements:**

#### FR-4: Gerar Cifra Inicial

O sistema gera uma Cifra Inicial a partir da URL de Origem processada. Realiza UJ-1.

**Consequences (testable):**
- A Cifra Inicial inclui secoes basicas quando identificaveis.
- A Cifra Inicial inclui acordes por linha ou trecho.
- A Cifra Inicial inclui tom estimado.
- A Cifra Inicial inclui sugestao simples de capo quando aplicavel.

#### FR-5: Exibir a Cifra Inicial no Editor

O sistema entrega a Cifra Inicial em um contexto imediatamente editavel. Realiza UJ-1.

**Consequences (testable):**
- A cifra gerada aparece em um Editor Principal.
- O usuario consegue diferenciar cabecalho, corpo da cifra e acoes principais.

### 4.4 Revisao e Edicao da Cifra
**Description:** Como a IA e revisavel, o usuario precisa corrigir a Cifra Inicial com pouco atrito. O Editor Principal existe para transformar o resultado gerado em Arranjo Salvo aprovado. Realiza UJ-1 e UJ-3.

**Functional Requirements:**

#### FR-6: Editar a cifra manualmente

O usuario pode editar o texto da Cifra Editavel antes do salvamento. Realiza UJ-1.

**Consequences (testable):**
- O usuario consegue alterar acordes e estrutura textual.
- O usuario consegue remover ou adicionar trechos relevantes.

#### FR-7: Ajustar tom

O usuario pode ajustar o tom quando a estimativa nao atender a necessidade pratica. Realiza UJ-1.

**Consequences (testable):**
- O ajuste de tom fica disponivel sem fluxo complexo.
- O ajuste de tom pode ser aplicado antes do salvamento final.

### 4.5 Tab Sugestiva para Violao/Guitarra
**Description:** A Tab Sugestiva existe para cobrir uma dor real de estudo, mas continua subordinada ao produto principal. Ela so aparece quando a Confianca de Tablatura for suficiente e sempre como sugestao revisavel, nunca como verdade final. Realiza UJ-2.

**Functional Requirements:**

#### FR-8: Gerar Tab Sugestiva quando aplicavel

O sistema pode gerar Tab Sugestiva para Violao/Guitarra em casos compativeis com o recorte do MVP. Realiza UJ-2.

**Consequences (testable):**
- A Tab Sugestiva e limitada a Violao/Guitarra no MVP.
- A Tab Sugestiva pode incluir dedilhado ou batida simples.

#### FR-9: Exibir Tab Sugestiva apenas acima do limiar de confianca

O sistema so exibe Tab Sugestiva quando a Confianca de Tablatura estiver acima do limiar definido. Realiza UJ-2.

**Consequences (testable):**
- O sistema nao exibe a Tab Sugestiva em casos de baixa confianca.
- O sistema deixa claro que a Tab Sugestiva e opcional e revisavel.

**Out of Scope:**
- Tablatura detalhada multi-instrumento.
- Arranjos completos por instrumento.
- Sincronizacao nota a nota.

### 4.6 Biblioteca Pessoal
**Description:** A Biblioteca Pessoal sustenta recorrencia e transforma a experiencia em ferramenta de estudo, nao em consulta descartavel. O usuario deve conseguir salvar e reencontrar sua propria versao revisada. Realiza UJ-3.

**Functional Requirements:**

#### FR-10: Salvar Arranjo Salvo

O usuario pode salvar sua versao revisada como Arranjo Salvo na Biblioteca Pessoal. Realiza UJ-3.

**Consequences (testable):**
- O sistema persiste pelo menos titulo, referencia de origem e conteudo final salvo.
- O salvamento ocorre em area privada por padrao.

#### FR-11: Listar Arranjos Salvos

O usuario pode listar Arranjos Salvos na Biblioteca Pessoal. Realiza UJ-3.

**Consequences (testable):**
- A Biblioteca Pessoal mostra itens salvos de forma recuperavel.
- Cada item salvo pode ser reaberto para estudo ou nova revisao.

## 5. Non-Goals (Explicit)

- O produto nao e uma biblioteca publica aberta de repertorio no MVP.
- O produto nao tentara competir por volume de catalogo com incumbentes.
- O produto nao entregara partitura tradicional no MVP.
- O produto nao suportara multiplos instrumentos como foco de tablatura no MVP.
- O produto nao buscara sincronizacao audiovisual detalhada no MVP.
- O produto nao incluirá colaboracao social, comunidade ou monetizacao complexa no MVP.

## 6. MVP Scope

### 6.1 In Scope

- Home com entrada por URL de Origem.
- Validacao de URL de Origem.
- Confirmacao minima de metadados quando necessario.
- Geracao de Cifra Inicial.
- Editor Principal com Cifra Editavel.
- Ajuste de tom.
- Tab Sugestiva opcional para Violao/Guitarra em casos suportados.
- Biblioteca Pessoal privada.
- Salvamento e reabertura de Arranjo Salvo.

### 6.2 Out of Scope for MVP

- Catalogo publico aberto; desviaria o produto para cobertura de acervo.
- Busca ampla interna por repertorio; aumentaria escopo e concorrencia frontal com incumbentes.
- Upload arbitrario de audio/video; aumenta complexidade tecnica e juridica cedo demais.
- Partitura tradicional; nao cabe no recorte de valor do MVP.
- Tablatura detalhada para varios instrumentos; amplia demais complexidade e promessa.
- Recursos sociais e colaboracao; nao servem ao caso de uso principal inicial.

## 7. Constraints and Guardrails

### 7.1 Safety, Privacy, Cost

- Biblioteca Pessoal deve ser privada por padrao.
- O sistema deve preferir omitir Tab Sugestiva a exibir detalhe com alta chance de erro.
- O MVP deve manter o fluxo curto; qualquer coleta adicional de dado precisa justificar ganho claro de qualidade.

### 7.2 Legal and Product Guardrails

- O relacionamento com conteudo de terceiros e URL de YouTube exige definicao juridica minima antes de lancamento.
- O posicionamento do produto deve evitar a percepcao de biblioteca publica tradicional.

## 8. Success Metrics

**Primary**
- **SM-1**: Percentual de usuarios que conseguem sair de URL de Origem para Arranjo Salvo no mesmo fluxo. Valida FR-1, FR-4, FR-10.
- **SM-2**: Percentual de sessoes em que a Cifra Inicial e mantida e revisada, em vez de abandonada apos geracao. Valida FR-4, FR-6, FR-7.

**Secondary**
- **SM-3**: Frequencia de reabertura de Arranjos Salvos na Biblioteca Pessoal. Valida FR-10, FR-11.
- **SM-4**: Taxa de uso da Tab Sugestiva nos casos em que ela e exibida. Valida FR-8, FR-9.

**Counter-metrics (do not optimize)**
- **SM-C1**: Exibicao excessiva de Tab Sugestiva sem confianca suficiente. Counterbalanceia SM-4.
- **SM-C2**: Aumento do atrito do fluxo inicial por excesso de confirmacoes de metadados. Counterbalanceia SM-1.

## 9. Open Questions

1. Como a URL de Origem sera processada tecnicamente no MVP?
2. Qual limiar libera a exibicao da Tab Sugestiva?
3. O login sera exigido antes da geracao ou apenas antes do salvamento?
4. Quais disclaimers juridicos sao obrigatorios na primeira versao?
5. Qual e o conteudo minimo armazenado para rastreabilidade sem transformar o sistema em catalogo publico?

## 10. Assumptions Index

- [ASSUMPTION] O principal canal de entrada do usuario sera o YouTube, nao uma busca interna.
- [ASSUMPTION] O recorte de valor inicial em Violao/Guitarra e suficiente para validar demanda antes de expandir.
- [ASSUMPTION] Usuarios aceitam corrigir pequenas imperfeicoes se o ganho de tempo for claro.
- [ASSUMPTION] A Tab Sugestiva gera mais valor como apoio secundario do que como promessa central do produto.
