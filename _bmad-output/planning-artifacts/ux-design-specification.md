---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
lastStep: 14
inputDocuments:
  - "J:\\CifraUP\\_bmad-output\\planning-artifacts\\prds\\prd-CifraUP-2026-05-18\\prd.md"
  - "J:\\CifraUP\\_bmad-output\\product-definition-2026-05-18.md"
  - "J:\\CifraUP\\_bmad-output\\ux-definition-2026-05-18.md"
  - "J:\\CifraUP\\_bmad-output\\architecture-outline-2026-05-18.md"
  - "J:\\CifraUP\\_bmad-output\\planning-artifacts\\prds\\prd-CifraUP-2026-05-18\\addendum.md"
---

# UX Design Specification CifraUP

**Author:** JeffersonSilva
**Date:** 2026-05-19

---

<!-- UX design content will be appended sequentially through collaborative workflow steps -->

## Executive Summary

### Project Vision

CifraUP e uma plataforma web para transformar rapidamente uma musica encontrada pelo usuario em material tocavel inicial. Em vez de competir por volume de repertorio, o produto entra por um fluxo direto de URL para cifra editavel, reduzindo o atrito entre descobrir uma musica e comecar a toca-la. A proposta de UX depende de velocidade, clareza e controle revisavel sobre o resultado gerado.

### Target Users

O usuario principal e um musico casual/intermediario de violao ou guitarra que quer estudar, tocar por hobby ou ensaiar rapidamente. Ele usa YouTube como fonte natural de descoberta e aceita corrigir pequenos erros, desde que o produto economize tempo real. Nao e um usuario de notacao formal avancada nem um publico que busca biblioteca publica massiva.

### Key Design Challenges

O fluxo inicial precisa ser extremamente curto sem parecer superficial ou pouco confiavel. O Editor Principal precisa tornar a revisao da cifra simples o bastante para que a IA pareca util, e nao trabalhosa. A Tab Sugestiva precisa aparecer como apoio secundario confiavel, sem criar expectativa de cobertura ou precisao que o MVP nao pode sustentar.

### Design Opportunities

A Home pode se diferenciar fortemente por ser uma superficie de acao imediata, e nao de exploracao. O Editor Principal pode virar o verdadeiro nucleo de valor do produto ao combinar leitura, edicao e salvamento com pouco atrito. O tratamento da Tab Sugestiva como camada opcional e condicionada por confianca pode reforcar a percepcao de honestidade e qualidade do produto.

## Core User Experience

### Defining Experience

A experiencia central do CifraUP e transformar uma URL de musica em uma Cifra Editavel util, persistente e pronta para revisao rapida. O produto nao deve parecer um site de cifras tradicional nem um editor complexo com IA; deve parecer uma mesa de trabalho musical pessoal, onde a IA prepara a primeira versao e o usuario entra principalmente para validar, ajustar e guardar. O valor central e encurtar o caminho entre "tenho a musica" e "ja tenho uma base tocavel que posso chamar de minha".

### Platform Strategy

O MVP sera web com foco desktop-first. A experiencia deve priorizar leitura confortavel, comparacao visual e edicao de cifra em tela maior, com espacamento suficiente para separar claramente entrada, artefato principal e contexto auxiliar. A estrutura recomendada da tela principal e em tres zonas: area de entrada/status/metadados, area central com a Cifra Editavel como foco absoluto, e painel contextual secundario com confianca, Tab Sugestiva, dedilhado, historico ou orientacoes adicionais.

### Effortless Interactions

Colar a URL de Origem deve ser imediato e sem friccao. A plataforma deve automatizar o que e de baixo risco e alto valor recorrente: validacao da URL, identificacao de metadados provaveis, inicio do processamento, geracao da Cifra Inicial, sugestao de tom e capo quando houver confianca suficiente, autosave durante a edicao e persistencia do estado para reabertura posterior. A Tab Sugestiva e o dedilhado devem aparecer automaticamente apenas quando a confianca passar um limiar claro; quando isso nao ocorrer, o sistema deve seguir com a cifra como produto principal e tratar a ausencia da tablatura como decisao de qualidade, nao como falha.

Quando houver sugestao de dedilhado, ela deve nascer como apoio assistido por IA e sempre permanecer revisavel. O usuario pode aceitar, ajustar, substituir ou remover a sugestao. A ausencia de dedilhado sugerido nunca bloqueia o fluxo principal, e a versao salva deve sempre priorizar a edicao final do usuario.

### Critical Success Moments

O primeiro momento de sucesso acontece quando a Cifra Inicial aparece e o usuario percebe que ja recebeu uma base real para tocar. O segundo acontece quando ele corrige ou ajusta a cifra sem lutar contra a interface e sente que esta transformando a saida da IA em um Arranjo Salvo pessoal. O terceiro acontece quando ele reabre depois e encontra sua propria versao preservada, com continuidade imediata e sem retrabalho. Se qualquer um desses tres momentos falhar, a experiencia central do produto enfraquece.

### Experience Principles

- O fluxo principal deve transformar musica em material tocavel com o menor numero possivel de passos.
- A Cifra Editavel e o nucleo visual e funcional do produto; Tab Sugestiva e dedilhado sao apoio qualificado, nao protagonista.
- A automacao deve acelerar a experiencia sem esconder incerteza; quando a IA estiver insegura, o produto deve ser honesto e localizado no feedback.
- A edicao do usuario e a fonte de verdade do produto; reprocessamentos futuros nao devem sobrescrever silenciosamente a versao aprovada.
- A Biblioteca Pessoal faz parte do valor central da experiencia, porque reforca continuidade, memoria e reaproveitamento.

## Desired Emotional Response

### Primary Emotional Goals

O CifraUP deve fazer o usuario se sentir satisfeito e com facil entendimento assim que a Cifra Editavel aparecer. A emocao principal nao deve ser deslumbramento tecnico, e sim clareza com utilidade imediata. O produto tambem deve construir uma vontade real de retorno: ao editar e salvar, o usuario deve sentir que esta montando algo seu e que vale a pena voltar ao site nas proximas vezes.

### Emotional Journey Mapping

Na descoberta inicial, o usuario deve sentir que o produto e direto, pratico e sem bagunca. Durante o fluxo principal, deve sentir que o sistema esta trabalhando a favor dele e que cada etapa tem um proposito claro. Quando a cifra aparece, deve sentir satisfacao e entendimento imediato. Ao editar e salvar, deve sentir progresso e empolgacao tranquila para continuar usando. Quando retorna depois, deve sentir continuidade, familiaridade e retomada facil, como se estivesse abrindo sua propria versao da musica, nao reiniciando o processo.

### Micro-Emotions

As micro-emocoes mais importantes para o produto sao clareza, confianca, controle, satisfacao e conforto. No uso recorrente, entra tambem a sensacao de progresso pessoal. As emocoes que o produto deve evitar sao confusao, bagunca visual, falsa seguranca, desorientacao e frustracao sem alternativa quando a IA falhar ou estiver insegura.

### Design Implications

Se o objetivo e gerar satisfacao com facil entendimento, a Cifra Editavel deve ser apresentada com hierarquia visual forte, leitura limpa e pouco ruido. Se o objetivo e preservar transparencia, controle e alternativas quando houver incerteza, o sistema deve explicar limites de confianca de forma simples e oferecer caminhos compreensiveis para o usuario decidir como seguir. Se o objetivo e gerar vontade de retorno, salvar e reabrir precisam parecer naturais, fluidos e recompensadores. A praticidade e o facil manuseio exigem layout simples, organizacao visual forte e interacoes previsiveis.

### Emotional Design Principles

- Clareza visual e funcional deve vir antes de qualquer exibicao impressionante de IA.
- O usuario deve entender rapidamente o que recebeu e o que pode fazer em seguida.
- Quando houver incerteza, o produto deve responder com honestidade, controle e alternativas compreensiveis.
- O retorno ao produto deve parecer continuidade de progresso, nao reinicio de esforco.
- Simplicidade, organizacao e praticidade fazem parte do diferencial emocional do CifraUP.

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

Ableton Live inspira a linguagem de estudio: um ambiente que parece ferramenta de trabalho musical, com zonas bem definidas, foco no conteudo principal e paineis auxiliares que enriquecem sem roubar protagonismo. Para o CifraUP, isso reforca a ideia de que a Cifra Editavel deve ocupar o centro da experiencia, enquanto confianca, sugestoes e Tab Sugestiva entram como apoio lateral ou contextual.

Figma inspira clareza de edicao. Mesmo sendo uma interface densa, ela mantem previsibilidade, boa hierarquia e sensacao de controle. Para o CifraUP, a principal licao e que o editor pode ser funcional e rico sem parecer baguncado, desde que as acoes principais fiquem obvias e a estrutura visual seja consistente.

Ultimate Guitar inspira pela proximidade com o habito real do usuario musical. Ele ancora expectativas sobre leitura de cifras e tabs, retorno recorrente ao material e uso orientado a pratica. Para o CifraUP, a licao nao e copiar o modelo de biblioteca, mas entender como o usuario espera encontrar, interpretar e reutilizar material musical de forma rapida.

### Transferable UX Patterns

**Padroes de workspace musical**
- Area principal dominante com foco no artefato de trabalho.
- Paineis secundarios para contexto, sugestoes e configuracoes.
- Sensacao de estudio ou bancada, nao de pagina estatica.

**Padroes de edicao clara**
- Hierarquia visual forte entre conteudo, ferramentas principais e opcoes secundarias.
- Acoes previsiveis e sempre acessiveis para editar, salvar e retomar.
- Densidade funcional controlada, sem excesso de ruido visual.

**Padroes de leitura e reutilizacao musical**
- Conteudo musical como foco primario de leitura.
- Recuperacao facil do material usado anteriormente.
- Continuidade entre uma sessao e a seguinte.

### Anti-Patterns to Avoid

- Interface carregada demais, com excesso de paineis competindo pela atencao.
- Aparencia de software musical profissional complexo demais para o usuario casual/intermediario.
- Transformar o produto em biblioteca de navegacao antes de consolidar o fluxo principal de geracao e edicao.
- Exibir tablatura, confianca e sugestoes de forma visualmente equivalente ao artefato principal.
- Misturar edicao, exploracao e configuracao em uma mesma camada sem hierarquia clara.

### Design Inspiration Strategy

**Adotar**
- De Ableton Live: organizacao em zonas e sensacao de ambiente de trabalho musical.
- De Figma: clareza de edicao, consistencia e previsibilidade de acoes.
- De Ultimate Guitar: familiaridade com leitura musical e retorno recorrente ao conteudo.

**Adaptar**
- A logica de paineis do Ableton deve ser simplificada para um publico menos tecnico.
- A densidade funcional do Figma deve ser reduzida para privilegiar rapidez e entendimento.
- A familiaridade do Ultimate Guitar deve ser usada sem puxar o produto para um modelo de catalogo amplo.

**Evitar**
- Complexidade visual de DAWs completas.
- Poluicao de interface comum em produtos com muitas features acumuladas.
- Dependencia de exploracao por biblioteca como eixo principal de uso.

## Design System Foundation

### 1.1 Design System Choice

O CifraUP adotara uma abordagem de Themeable System como fundacao do MVP. A prioridade e equilibrio entre velocidade de implementacao, consistencia visual e espaco para construir identidade propria. Em vez de um sistema totalmente custom ou de um framework visual excessivamente pronto e dominante, o produto parte de uma base flexivel que permita montar uma experiencia limpa, musical e organizada.

### Rationale for Selection

A escolha por Themeable System atende melhor ao contexto do produto porque o CifraUP precisa evitar dois extremos: parecer um sistema corporativo generico ou consumir tempo demais construindo um design system do zero. Como o produto depende de clareza, edicao central forte e paineis auxiliares bem organizados, uma base tematizavel oferece componentes confiaveis com liberdade suficiente para preservar personalidade visual e simplicidade.

### Implementation Approach

A abordagem recomendada e usar uma fundacao mais minimalista e flexivel como base principal, complementada por componentes prontos apenas onde isso acelera o MVP sem comprometer coerencia visual. O sistema deve priorizar componentes essenciais para layout, formularios, feedback, modais, menus e estados interativos, enquanto a composicao principal da experiencia deve ser modelada de forma mais propria ao contexto do CifraUP.

### Customization Strategy

O CifraUP deve construir sua identidade sobre essa base com foco em hierarquia visual clara, densidade controlada, linguagem de estudio simplificada e componentes centrados na leitura e edicao musical. A customizacao deve enfatizar:
- area central dominante para a Cifra Editavel;
- paineis secundarios discretos para confianca, sugestoes e Tab Sugestiva;
- tokens de espacamento, tipografia e cor orientados a legibilidade;
- estilo visual limpo, simples e nao baguncado;
- reutilizacao consistente de componentes para reforcar praticidade e facil manuseio.

## 2. Core User Experience

### 2.1 Defining Experience

A experiencia definidora do CifraUP e permitir que o usuario entregue uma musica ao sistema e receba rapidamente uma Cifra Editavel funcional, com tablatura e dedilhado quando houver base suficiente para isso. O produto deve ser percebido como uma ferramenta funcional e pratica, nao como uma demonstracao de IA. Seu diferencial esta em unir em um fluxo simples e coeso tarefas que hoje costumam ficar espalhadas em multiplas ferramentas desconexas.

### 2.2 User Mental Model

O usuario chega com uma expectativa pragmatica: ele quer transformar uma musica em material tocavel sem precisar montar seu proprio fluxo manual entre player, cifra, anotacoes e tentativa e erro. Ele nao espera aprender uma nova linguagem de interface. Espera algo familiar, direto e util. O modelo mental correto para o CifraUP e o de uma bancada de trabalho musical pessoal: coloco a referencia da musica, recebo uma base, ajusto o necessario e guardo minha versao.

### 2.3 Success Criteria

A experiencia central e bem-sucedida quando o usuario sente que o produto reuniu em um unico fluxo o que antes ele resolveria em varias etapas desconectadas. Os principais sinais de sucesso sao:
- a URL vira rapidamente uma cifra utilizavel;
- o resultado principal e facil de entender;
- editar e ajustar nao exige curva de aprendizado;
- a persistencia da versao final parece natural;
- o fluxo inteiro parece mais simples e pratico do que a soma das ferramentas que ele usaria separadamente;
- o produto coloca o usuario muito mais perto do objetivo com pouco esforco, mesmo sem perfeicao automatica total.

### 2.4 Novel UX Patterns

O CifraUP nao depende de uma interacao radicalmente nova. Ele deve combinar padroes familiares de input, leitura, edicao e salvamento com um toque novo na forma como organiza o fluxo inteiro. A novidade nao esta em ensinar um gesto ou paradigma inedito, mas em tornar continuo e coerente um processo que hoje e fragmentado. A inovacao, portanto, deve aparecer mais na orquestracao da experiencia do que em mecanicas exoticas de interface.

### 2.5 Experience Mechanics

**1. Initiation**
O usuario inicia colando uma URL de Origem em uma Home extremamente focada. A interface convida uma unica acao principal, sem dispersao.

**2. Interaction**
O sistema valida a referencia, resolve metadados minimos e inicia o processamento automaticamente. O usuario acompanha o progresso sem precisar tomar decisoes desnecessarias. Quando a geracao termina, a Cifra Editavel aparece como artefato central, com Tab Sugestiva e dedilhado apenas quando houver confianca suficiente.

**3. Feedback**
O produto mostra que esta funcionando com progresso claro, resultado legivel e sinais honestos de confianca. Quando houver incerteza, ela deve aparecer como orientacao compreensivel, nao como bloqueio opaco.

**4. Completion**
O usuario entende que concluiu a tarefa quando recebe uma base tocavel, faz os ajustes que considera necessarios e salva sua propria versao. A etapa seguinte natural e voltar depois para continuar a partir do que ja foi construido, sem retrabalho.

**Regra de dedilhado assistido**
Quando a IA tiver base suficiente, o sistema pode propor dedilhado ou Tab Sugestiva como ponto de partida. Essa sugestao nao e definitiva: deve poder ser editada manualmente ou descartada, e a versao final persistida passa a ser sempre a versao validada pelo usuario.

## Visual Design Foundation

### Color System

O CifraUP deve adotar um sistema visual com suporte a tema claro e tema escuro, mantendo o tema claro como padrao do produto. A fundacao cromatica deve transmitir praticidade, clareza e organizacao, sem cair em aparencia corporativa fria nem em estetica exageradamente carregada de software musical. O acento principal recomendado e um teal/verde-agua controlado, capaz de comunicar tecnologia, confianca e frescor sem competir com o conteudo principal.

No tema claro, a interface deve privilegiar fundos claros suaves, contraste alto para leitura da cifra e separacao limpa entre area principal e paineis auxiliares. No tema escuro, a experiencia deve preservar legibilidade e foco, funcionando como alternativa para ambientes de uso prolongado ou preferencia pessoal, sem mudar a hierarquia do produto.

Estados semanticos recomendados:
- primario: teal/verde-agua;
- sucesso: verde claro;
- aviso: ambar suave;
- erro: vermelho queimado;
- informacao/confianca: azul-petroleo ou variacao fria do teal.

### Typography System

A tipografia do CifraUP deve seguir uma direcao moderna e amigavel, inspirada em produtos como Notion, Figma e Pitch. Isso significa uma linguagem visual contemporanea, limpa e acessivel, sem rigidez excessiva nem frieza corporativa. A fonte principal deve ser uma sans altamente legivel, adequada para interface e leitura frequente, com boa estabilidade visual para sustentar a leitura da Cifra Editavel.

Para blocos auxiliares tecnicos ou musicais, o sistema pode usar uma fonte mono ou semi-mono secundaria de forma muito controlada. A cifra deve permanecer no centro da leitura, com tratamento tipografico que favoreca separacao clara entre estrutura, acordes e anotacoes.

### Spacing & Layout Foundation

O sistema de espacamento deve partir de base 8px, com densidade media organizada. A referencia desejada e a clareza estrutural de produtos como Figma, Notion editor e layouts de estudio mais respirados, em vez de interfaces excessivamente compactas ou excessivamente aereas. O produto deve acomodar bastante informacao util sem parecer apertado ou caotico.

A composicao precisa reforcar uma area central dominante para a Cifra Editavel, com paineis secundarios discretos para confianca, sugestoes e Tab Sugestiva. O layout desktop-first deve transmitir sensacao de bancada de trabalho organizada, onde o conteudo principal permanece em foco e os apoios aparecem de forma previsivel e limpa.

### Accessibility Considerations

A fundacao visual deve priorizar contraste suficiente para leitura confortavel em ambos os temas, especialmente na Cifra Editavel e nos estados de interface. Tipografia, espacamento e uso de cor devem sustentar entendimento rapido, baixa fadiga visual e navegacao previsivel. Estados de erro, aviso e confianca nao devem depender apenas de cor; precisam contar tambem com rotulos, icones ou outros sinais visuais complementares.

## Design Direction Decision

### Design Directions Explored

Foram exploradas seis direcoes visuais principais para o CifraUP, variando entre composicoes mais editoriais, mais utilitarias, mais escuras e mais assistidas. As direcoes mais fortes para o produto foram `Studio Calm`, pela clareza estrutural e equilibrio do workspace, e `Music Desk`, pela identidade de bancada musical pessoal com apoio contextual bem integrado.

### Chosen Direction

A direcao escolhida para o CifraUP e `Music Desk` como base principal, combinada com a disciplina estrutural de `Studio Calm`. Isso significa uma experiencia visual que transmite bancada musical pessoal, com identidade propria e calor funcional, mas sustentada por uma organizacao clara de zonas, foco no artefato principal e paineis secundarios discretos.

### Design Rationale

`Music Desk` foi escolhida porque expressa melhor o diferencial do produto: nao parecer apenas um site de cifras nem um dashboard generico, mas sim uma ferramenta musical pessoal onde a URL vira material tocavel reutilizavel. A incorporacao da disciplina estrutural de `Studio Calm` evita excesso de identidade visual ou desordem, garantindo que a Cifra Editavel continue protagonista e que o sistema de confianca, sugestoes e dedilhado permaneça como apoio qualificado.

### Implementation Approach

A implementacao deve manter:
- area central dominante para a Cifra Editavel;
- painel de apoio para confianca, sugestoes e Tab Sugestiva;
- cabecalho simples com metadados, estado e acoes de salvamento;
- ambiente claro, organizado e musical sem densidade excessiva;
- suporte ao tema escuro como variacao do mesmo sistema, sem mudar a hierarquia principal.

O dedilhado sugerido por IA deve aparecer dentro dessa direcao como apoio revisavel, nunca como output fechado ou equivalente em peso visual ao artefato principal.

## User Journey Flows

### UJ-1. Gerar cifra a partir de uma URL

O usuario entra na Home, cola a URL de Origem e inicia a geracao sem passar por multiplas etapas. O sistema valida a referencia, resolve metadados minimos e inicia o processamento. Quando a geracao termina, a Cifra Editavel aparece como artefato central, pronta para revisao.

```mermaid
flowchart TD
    A[Home] --> B[Colar URL de Origem]
    B --> C[Validar URL]
    C -->|Valida| D[Resolver metadados minimos]
    C -->|Invalida| E[Exibir erro claro e manter contexto]
    D --> F[Iniciar processamento]
    F --> G[Exibir progresso]
    G --> H[Mostrar Cifra Editavel]
    H --> I[Usuario revisa e ajusta]
    I --> J[Salvar versao]
    J --> K{Usuario autenticado?}
    K -->|Sim| L[Salvar na Biblioteca Pessoal]
    K -->|Nao| M[Convidar login com Google]
    M --> L
```

### UJ-2. Receber ou nao receber apoio de dedilhado/tab

Apos a geracao da cifra, o sistema avalia a confianca para Tab Sugestiva e dedilhado. Se a confianca for suficiente, exibe a sugestao como apoio revisavel. Se nao for suficiente, o sistema mostra aviso claro, orienta o usuario e oferece a possibilidade de gerar outra versao.

```mermaid
flowchart TD
    A[Cifra Editavel pronta] --> B[Avaliar confianca de tablatura/dedilhado]
    B -->|Alta ou suficiente| C[Exibir Tab Sugestiva]
    C --> D[Usuario aceita, ajusta ou remove]
    B -->|Baixa| E[Exibir aviso claro]
    E --> F[Sugerir proximo passo]
    F --> G[Oferecer gerar outra versao]
    G --> H{Usuario tenta novamente?}
    H -->|Sim| I[Reprocessar geracao]
    H -->|Nao| J[Seguir apenas com a cifra]
```

### UJ-3. Salvar, reabrir e organizar por estudo/prioridade

Depois de revisar, o usuario salva sua versao. A Biblioteca Pessoal deve permitir reencontro rapido, mas o comportamento mais importante e reorganizar materiais conforme estudo ou prioridade. O retorno ao produto deve reforcar continuidade e controle sobre o proprio acervo.

```mermaid
flowchart TD
    A[Arranjo revisado] --> B[Salvar]
    B --> C[Persistir Arranjo Salvo]
    C --> D[Ir para Biblioteca Pessoal]
    D --> E[Listar materiais]
    E --> F[Reorganizar por estudo ou prioridade]
    F --> G[Selecionar item]
    G --> H[Reabrir no editor]
    H --> I[Continuar estudo ou nova revisao]
```

### Journey Patterns

- fluxo principal centrado apenas em URL;
- autenticacao aparece no ponto de maior valor: salvamento;
- login social inicial restrito a Google para reduzir complexidade;
- confianca baixa nao bloqueia a experiencia principal;
- sempre que a IA falhar em apoio secundario, o sistema deve oferecer alternativa ou proximo passo;
- biblioteca pessoal serve tanto para retomada quanto para organizacao de estudo.

### Flow Optimization Principles

- reduzir ao minimo o numero de decisoes antes da primeira cifra aparecer;
- tornar o login contextual e orientado a valor, nao barreira inicial;
- tratar dedilhado/tab como camada opcional e regeneravel;
- reforcar controle do usuario na biblioteca, especialmente em priorizacao de estudo;
- preservar continuidade entre sessoes como parte central da experiencia.

## Component Strategy

### Design System Components

Com base na abordagem de Themeable System escolhida para o CifraUP, os componentes de fundacao que podem vir do design system sao:
- botoes, icones e badges;
- inputs, textareas, selects e switches;
- cards, dialogs, drawers, popovers e tooltips;
- tabs, accordions, menus, dropdowns e toasts;
- skeletons, indicators de loading e estados vazios estruturais.

Esses componentes cobrem a maior parte da infraestrutura visual do produto, mas nao cobrem por si so o nucleo musical da experiencia. Os maiores gaps identificados para o CifraUP sao os componentes centrados em cifra, confianca, sugestao de dedilhado e biblioteca orientada a estudo.

### Custom Components

#### URL Intake Bar

**Purpose:** iniciar o fluxo principal com a menor friccao possivel.  
**Usage:** usada na Home e em pontos de reprocessamento.  
**Anatomy:** campo de URL, CTA principal, estado de validacao, mensagem de erro contextual.  
**States:** vazio, digitando, URL valida, URL invalida, processando.  
**Accessibility:** label explicita, descricao de erro associada, foco evidente e submissao por teclado.

#### Processing Status Strip

**Purpose:** mostrar progresso e reduzir ansiedade durante processamento.  
**Usage:** entre submissao da URL e entrega da Cifra Editavel.  
**Anatomy:** etapa atual, estado do job, mensagem curta, possibilidade de retry quando falhar.  
**States:** iniciando, processando, concluido, concluido com revisao recomendada, falha.  
**Accessibility:** atualizacoes anunciadas para tecnologias assistivas sem excesso de ruido.

#### Chord Sheet Editor

**Purpose:** servir como artefato principal do produto.  
**Usage:** leitura, edicao, ajuste e persistencia da cifra.  
**Anatomy:** cabecalho do arranjo, corpo da cifra, secoes, linhas de acordes e acoes principais.  
**States:** leitura, edicao ativa, autosave em andamento, salvo, erro de salvamento.  
**Variants:** modo claro e escuro, leitura focada e leitura com paineis abertos.  
**Accessibility:** navegacao por teclado, contraste alto, foco visivel e suporte a zoom.

#### Confidence Panel

**Purpose:** comunicar confianca sem obscurecer o fluxo principal.  
**Usage:** painel secundario no editor.  
**Content:** nivel de confianca do documento, trechos que merecem revisao, disponibilidade de Tab Sugestiva.  
**States:** alta confianca, media, revisao recomendada, sem Tab Sugestiva disponivel.  
**Accessibility:** rotulos textuais, nao depender apenas de cor.

#### Suggestion Action Card

**Purpose:** apresentar sugestoes da IA como apoio revisavel.  
**Usage:** para dedilhado, capo, ajuste de tom, nova geracao e orientacoes.  
**Actions:** aceitar, editar, descartar, gerar outra versao.  
**States:** disponivel, indisponivel, revisado pelo usuario, descartado.

#### Tab Sugestiva Panel

**Purpose:** mostrar tablatura e dedilhado como camada secundaria.  
**Usage:** apenas quando houver confianca suficiente.  
**Anatomy:** titulo do bloco, sugestao, confianca resumida, acoes de edicao ou descarte.  
**States:** visivel, oculta por baixa confianca, editada, removida.  
**Accessibility:** monospace legivel, espacamento estavel e rotulos claros.

#### Save Prompt Modal

**Purpose:** converter valor em autenticacao contextual.  
**Usage:** aparece quando o usuario tenta salvar sem estar autenticado.  
**Content:** beneficio do salvamento, CTA principal de login com Google, opcao de cancelar.  
**States:** inicial, autenticando, sucesso, falha.

#### Study Priority Card

**Purpose:** representar Arranjos Salvos na Biblioteca Pessoal.  
**Usage:** lista e reorganizacao por estudo/prioridade.  
**Content:** titulo, ultima revisao, prioridade, status de estudo, atalho para reabrir.  
**States:** normal, prioridade alta, em estudo, concluido, recente.

### Component Implementation Strategy

- usar componentes nativos do design system para toda a infraestrutura generica de interface;
- construir componentes musicais customizados sobre os mesmos tokens e regras de espacamento;
- tratar `Chord Sheet Editor`, `Confidence Panel` e `Tab Sugestiva Panel` como o trio central de composicoes proprietarias;
- separar componentes de fluxo (`URL Intake Bar`, `Processing Status Strip`, `Save Prompt Modal`) dos componentes de conteudo musical e biblioteca.

### Implementation Roadmap

**Phase 1 - Core Components**
- URL Intake Bar
- Processing Status Strip
- Chord Sheet Editor
- Save Prompt Modal

**Phase 2 - Supporting Components**
- Confidence Panel
- Suggestion Action Card
- Tab Sugestiva Panel

**Phase 3 - Enhancement Components**
- Study Priority Card
- visoes auxiliares de historico, filtros de estudo e estados refinados da biblioteca

## UX Consistency Patterns

### Button Hierarchy

- CTA principal: acoes nucleares do fluxo (`Gerar cifra`, `Salvar versao`, `Continuar com Google`);
- CTA secundaria: acoes de apoio (`Gerar outra versao`, `Editar sugestao`, `Reabrir`);
- CTA terciaria ou ghost: acoes descartaveis ou reversiveis (`Cancelar`, `Fechar`, `Ocultar painel`).

### Feedback Patterns

- sucesso: curto, discreto e orientado a progresso (`Versao salva`, `Cifra pronta`);
- aviso: usado para baixa confianca ou revisao recomendada (`Tab Sugestiva indisponivel nesta versao`);
- erro: objetivo e recuperavel (`Nao foi possivel validar a URL`, `Falha ao salvar, tente novamente`);
- informacao: contextual e sem dramatizacao (`Revisao recomendada`, `Google sera usado apenas para salvar sua biblioteca`).

### Form Patterns

- formularios curtos e contextuais;
- validacao inline sempre que possivel;
- erro proximo ao campo;
- evitar multiplos campos obrigatorios antes da geracao principal.

### Navigation Patterns

- Home com uma unica acao dominante;
- navegação secundaria minima entre `Home`, `Biblioteca Pessoal` e `Editor`;
- no desktop, paineis contextuais e breadcrumbs leves em vez de navegacao pesada.

### Additional Patterns

- loading: sempre mostrar progresso ou estado perceptivel, nunca spinner isolado sem contexto;
- empty states: explicar o proximo passo (`Cole uma URL para gerar sua primeira cifra`, `Nenhum arranjo salvo ainda`);
- modais: usar apenas quando a decisao for importante, especialmente para autenticacao e confirmacoes;
- estados de baixa confianca: sempre combinar rotulo textual + proximo passo + opcao de regenerar.

## Responsive Design & Accessibility

### Responsive Strategy

O CifraUP e desktop-first, mas precisa adaptar o fluxo principal para tablet e mobile sem perder compreensao. No desktop, a experiencia usa tres zonas claras: entrada/metadados, cifra principal e painel de apoio. No tablet, paineis secundarios devem poder recolher ou se mover para baixo do conteudo principal. No mobile, a cifra continua protagonista, enquanto contexto, confianca e Tab Sugestiva passam para blocos empilhados ou paineis expansivos.

### Breakpoint Strategy

- Mobile: 360px - 767px
- Tablet: 768px - 1023px
- Desktop: 1024px - 1439px
- Wide desktop: 1440px+

A logica responsiva deve preservar a hierarquia do produto em todos os tamanhos: primeiro a cifra, depois contexto, depois apoio.

### Accessibility Strategy

O alvo recomendado para o CifraUP e WCAG 2.1 AA. Isso e coerente com o tipo de produto, com a necessidade de leitura frequente e com o uso de contraste como parte central da experiencia.

Pontos obrigatorios:
- contraste adequado em ambos os temas;
- navegacao completa por teclado;
- foco visivel e consistente;
- labels explicitas para URL, login e acoes de salvamento;
- estados de erro e aviso que nao dependam apenas de cor;
- touch targets adequados em tablet e mobile;
- leitura da cifra preservada com zoom e tamanhos ampliados.

### Testing Strategy

**Responsive**
- validar desktop, tablet e mobile reais;
- testar paineis recolhiveis, colapso de layout e leitura da cifra em cada breakpoint;
- testar ambos os temas.

**Accessibility**
- testes automatizados de contraste e semantica;
- navegacao somente por teclado;
- leitura com screen readers;
- verificacao manual de estados de erro, aviso, progresso e login com Google.

### Implementation Guidelines

- usar tokens semanticos para temas claro e escuro;
- priorizar unidades relativas e grid responsivo;
- nao esconder informacao critica apenas porque o viewport encolheu;
- tratar o editor como componente central com layout robusto em todos os breakpoints;
- manter o fluxo principal intacto: URL -> cifra -> revisao -> salvamento -> biblioteca.
