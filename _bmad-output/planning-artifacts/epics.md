---
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - "J:\\CifraUP\\_bmad-output\\planning-artifacts\\prds\\prd-CifraUP-2026-05-18\\prd.md"
  - "J:\\CifraUP\\_bmad-output\\planning-artifacts\\architecture.md"
  - "J:\\CifraUP\\_bmad-output\\planning-artifacts\\ux-design-specification.md"
  - "J:\\CifraUP\\_bmad-output\\project-context.md"
lastStep: 4
status: 'complete'
completedAt: '2026-06-12'
updatedAt: '2026-06-13'
---

# CifraUP - Epic Breakdown

## Visao Geral

Este documento apresenta a decomposicao completa de epicos e historias do CifraUP, transformando os requisitos do PRD, da UX e da Arquitetura em historias implementaveis.

## Inventario de Requisitos

### Requisitos Funcionais

FR1: O usuario pode colar uma URL de Origem valida na Home para iniciar o fluxo principal.
FR2: O sistema valida se a URL de Origem esta em formato suportado antes de iniciar o processamento.
FR3: O usuario pode confirmar ou ajustar metadados minimos da musica quando necessario.
FR4: O sistema gera uma Cifra Inicial a partir da URL de Origem processada.
FR5: O sistema exibe a Cifra Inicial em um contexto imediatamente editavel.
FR6: O usuario pode editar a Cifra Editavel manualmente antes do salvamento.
FR7: O usuario pode ajustar o tom antes do salvamento final.
FR8: O sistema pode gerar Tab Sugestiva para Violao/Guitarra em casos compativeis com o recorte do MVP.
FR9: O sistema so exibe Tab Sugestiva quando a Confianca de Tablatura estiver acima do limiar definido.
FR10: O usuario pode salvar sua versao revisada como Arranjo Salvo na Biblioteca Pessoal.
FR11: O usuario pode listar e reabrir Arranjos Salvos na Biblioteca Pessoal.

### Requisitos Nao Funcionais

NFR1: A Biblioteca Pessoal deve ser privada por padrao.
NFR2: O fluxo inicial deve manter baixo atrito e evitar formularios longos.
NFR3: O sistema deve preferir omitir Tab Sugestiva a exibir apoio com alta chance de erro.
NFR4: O MVP deve ser desktop-first com responsividade para tablet e mobile.
NFR5: O produto deve mirar conformidade com WCAG 2.1 AA.
NFR6: O sistema deve suportar tema claro e tema escuro, com tema claro como padrao.
NFR7: A autenticacao inicial deve usar login com Google no momento do salvamento.
NFR8: O processamento deve fornecer progresso visivel e fluxo assincrono com polling.
NFR9: A arquitetura deve separar `GenerationJob`, `GenerationResult` e `SavedArrangement`.
NFR10: A stack deve seguir `SOLID + domain pattern`, com `Prisma` restrito a `libs/infrastructure`.
NFR11: A API deve seguir `REST` com contratos consistentes e `OpenAPI/Swagger`.
NFR12: O sistema deve registrar observabilidade basica para jobs, erros e ownership.

### Requisitos Adicionais

- Inicializar um monorepo `Nx` com `apps/web`, `apps/api`, `libs/domain`, `libs/application`, `libs/infrastructure` e `libs/contracts`.
- Configurar backend `NestJS 11` sobre `Fastify 5`.
- Configurar `Prisma` com `PostgreSQL 17/18`.
- Integrar autenticacao `Supabase Auth + Google` sem acoplar o restante da arquitetura ao ecossistema Supabase.
- Implementar `GenerationJob` como ciclo explicito de processamento com estados `pending`, `processing`, `completed`, `completed_with_review` e `failed`.
- Expor `confidenceState` como contrato explicito entre backend e frontend.
- Proibir acesso direto de controllers ao `PrismaClient` e a adapters de pipeline.
- Tratar pipeline de geracao como adaptador externo, isolado do dominio e dos use cases.
- Garantir ownership checks em qualquer leitura/escrita da Biblioteca Pessoal.
- Preparar logs estruturados e rastreio minimo por `jobId`.

### Requisitos de UX

UX-DR1: A Home deve ser uma superficie de acao unica, com campo dominante para URL e sem navegacao distrativa.
UX-DR2: O fluxo principal deve seguir `URL -> processamento -> Cifra Editavel -> revisao -> salvamento -> biblioteca`.
UX-DR3: A `Cifra Editavel` deve ser o artefato central da interface, com paineis secundarios para confianca e Tab Sugestiva.
UX-DR4: O sistema deve exibir progresso perceptivel durante processamento e evitar spinners sem contexto.
UX-DR5: A Tab Sugestiva e o dedilhado devem aparecer apenas quando houver confianca suficiente e sempre como sugestao revisavel.
UX-DR6: Em baixa confianca, o sistema deve mostrar aviso claro, proximo passo e opcao de gerar outra versao.
UX-DR7: O login deve aparecer apenas no momento do salvamento, com CTA de `Continuar com Google`.
UX-DR8: A Biblioteca Pessoal deve permitir reabrir e reorganizar por estudo/prioridade.
UX-DR9: O frontend deve suportar tema claro/escuro, com visual `Music Desk` e disciplina estrutural de `Studio Calm`.
UX-DR10: O editor deve suportar leitura limpa, foco visual, contraste forte e navegacao por teclado.
UX-DR11: Os componentes centrais incluem `URL Intake Bar`, `Processing Status Strip`, `Chord Sheet Editor`, `Confidence Panel`, `Tab Sugestiva Panel`, `Save Prompt Modal` e `Study Priority Card`.
UX-DR12: O produto deve manter padroes de feedback, loading, erro e empty state coerentes em todas as telas.

### Guardrails de Implementacao UX

- Validar contraste minimo alinhado a `WCAG 2.1 AA` nos componentes centrais e nos dois temas do produto.
- Garantir foco visivel e navegacao por teclado na Home, no editor principal, no modal de login/salvamento e na Biblioteca Pessoal.
- Preservar a mesma hierarquia de informacao entre tema claro e tema escuro, sem deslocar a cifra do papel central da interface.
- Tratar feedback de loading, erro, empty state e sucesso como parte dos criterios de aceite das historias que alteram o fluxo principal.

### Mapa de Cobertura dos Requisitos Funcionais

FR1: Epic 1 - entrada por URL de Origem
FR2: Epic 1 - validacao da URL antes do processamento
FR3: Epic 1 - confirmacao minima de metadados
FR4: Epic 1 - geracao da Cifra Inicial
FR5: Epic 1 - exibicao da Cifra Inicial no editor
FR6: Epic 2 - edicao manual da Cifra Editavel
FR7: Epic 2 - ajuste de tom
FR8: Epic 2 - geracao de Tab Sugestiva quando aplicavel
FR9: Epic 2 - exibicao de Tab Sugestiva condicionada por confianca
FR10: Epic 3 - salvamento do Arranjo Salvo
FR11: Epic 3 - listagem, protecao e reabertura da Biblioteca Pessoal

## Lista de Epicos

### Epic 1: Gerar a Primeira Cifra a Partir de uma URL
O usuario consegue chegar na Home, colar uma URL valida, acompanhar o processamento e receber uma Cifra Inicial editavel como base pratica para tocar no mesmo fluxo.
**FRs covered:** FR1, FR2, FR3, FR4, FR5

### Epic 2: Refinar a Cifra Gerada com Edicao, Tom e Apoio de Confianca
O usuario consegue revisar a cifra gerada, editar conteudo, ajustar tom e receber apoio contextual de confianca e Tab Sugestiva quando houver base suficiente, sem quebrar o fluxo principal quando a confianca for baixa.
**FRs covered:** FR6, FR7, FR8, FR9

### Epic 3: Salvar, Proteger e Reusar a Biblioteca Pessoal
O usuario consegue autenticar com Google no momento do salvamento, persistir sua versao validada como Arranjo Salvo privado, reabrir arranjos depois e organizar sua biblioteca por estudo/prioridade.
**FRs covered:** FR10, FR11

## Epic 1: Gerar a Primeira Cifra a Partir de uma URL

O usuario consegue chegar na Home, colar uma URL valida, acompanhar o processamento e receber uma Cifra Inicial editavel como base pratica para tocar no mesmo fluxo.

### Historia 1.1: Inicializar a fundacao do produto para o fluxo principal

**Tipo:** Historia habilitadora

Como equipe de produto,  
Quero a estrutura base do monorepo e das aplicacoes inicializada conforme a arquitetura,  
Para que o fluxo principal possa ser implementado sem desvio de stack ou de boundaries.

**Criterios de Aceite:**

**Dado** o repositorio do projeto ainda sem codigo de aplicacao  
**Quando** a fundacao do projeto for criada  
**Entao** deve existir um monorepo `Nx` com `apps/web`, `apps/api`, `libs/domain`, `libs/application`, `libs/infrastructure` e `libs/contracts`  
**E** o backend deve estar configurado com `NestJS + Fastify`  
**E** o frontend deve estar configurado com `React + TypeScript`  
**E** o projeto deve expor um endpoint de healthcheck funcional  
**E** os boundaries arquiteturais principais devem estar refletidos na estrutura de pastas

### Historia 1.2: Configurar persistencia inicial do fluxo de geracao

**Tipo:** Historia habilitadora

Como equipe de produto,  
Quero deixar pronta a base de persistencia do fluxo de geracao inicial,  
Para que as historias do Epic 1 possam operar sobre entidades e repositorios coerentes com a arquitetura.

**Criterios de Aceite:**

**Dado** o backend base ja inicializado  
**Quando** a camada de persistencia inicial do fluxo principal for preparada  
**Entao** `Prisma` deve estar configurado com `PostgreSQL` conforme a arquitetura  
**E** deve existir a base de modelagem apenas para `SongReference`, `GenerationJob` e `GenerationResult`

**Dado** que o dominio e os casos de uso nao podem depender do ORM  
**Quando** os repositorios iniciais forem criados  
**Entao** `PrismaClient` deve permanecer restrito a `libs/infrastructure`  
**E** controllers e casos de uso nao devem acessar `Prisma` diretamente

### Historia 1.3: Definir contratos iniciais da API e observabilidade minima do fluxo principal

**Tipo:** Historia habilitadora

Como equipe de produto,  
Quero deixar prontos os contratos iniciais da API e a observabilidade minima do fluxo principal,  
Para que as proximas historias sejam implementadas sobre uma fundacao tecnica consistente.

**Criterios de Aceite:**

**Dado** que o BFF expoe o fluxo principal  
**Quando** os endpoints iniciais forem preparados  
**Entao** deve existir documentacao `OpenAPI/Swagger` para os contratos principais do MVP  
**E** o formato de resposta da API deve seguir o padrao arquitetural aprovado

**Dado** que a geracao depende de rastreamento operacional  
**Quando** um `GenerationJob` for criado e atualizado  
**Entao** o sistema deve registrar logs estruturados minimos com `jobId`, estado e falha quando aplicavel

**Dado** que um endpoint principal do MVP responda ao frontend  
**Quando** o contrato for documentado  
**Entao** a documentacao deve cobrir pelo menos envio de URL, consulta de status do job e formato do resultado inicial

### Historia 1.4: Permitir entrada de URL e validacao inicial

Como musico casual/intermediario,  
Quero colar uma URL valida de YouTube na Home e receber validacao imediata,  
Para que eu saiba rapidamente se posso iniciar a geracao.

**Criterios de Aceite:**

**Dado** que o usuario acessa a Home  
**Quando** ele visualiza a tela inicial  
**Entao** deve existir um campo dominante para colar a URL de Origem  
**E** deve existir um CTA principal para iniciar a geracao

**Dado** que o usuario informa uma URL invalida ou nao suportada  
**Quando** tenta iniciar o fluxo  
**Entao** o sistema deve exibir erro claro no mesmo contexto da Home  
**E** nao deve redirecionar o usuario para outra tela

**Dado** que o usuario informa uma URL valida  
**Quando** submete a entrada  
**Entao** o frontend deve chamar o endpoint apropriado do BFF para iniciar a geracao

### Historia 1.5: Criar e rastrear o GenerationJob

Como usuario que iniciou a geracao,  
Quero que o sistema crie um job rastreavel de processamento,  
Para que eu possa acompanhar o andamento ate a cifra ficar pronta.

**Criterios de Aceite:**

**Dado** uma URL valida enviada pelo frontend  
**Quando** o backend recebe a solicitacao  
**Entao** ele deve criar um `GenerationJob` com estado inicial `pending`  
**E** deve persistir a referencia minima da origem associada ao job  
**E** deve retornar um `jobId` e o estado inicial ao frontend no formato padronizado da API

**Dado** um `GenerationJob` existente  
**Quando** o frontend consultar o status por polling  
**Entao** o backend deve retornar o estado atual do job  
**E** deve suportar pelo menos os estados `pending`, `processing`, `completed`, `completed_with_review` e `failed`

**Dado** que a consulta de status falhe temporariamente  
**Quando** o frontend tentar atualizar o andamento do job  
**Entao** a API deve retornar erro padronizado  
**E** a falha nao deve invalidar o `jobId` ja emitido

### Historia 1.6: Produzir Cifra Inicial com metadados minimos

Como musico que enviou uma musica,  
Quero que o sistema resolva os metadados minimos e gere uma Cifra Inicial,  
Para que eu receba uma base tocavel sem comecar do zero.

**Criterios de Aceite:**

**Dado** um `GenerationJob` valido em processamento  
**Quando** o pipeline concluir com sucesso  
**Entao** o sistema deve gerar e persistir um `GenerationResult` separado do job  
**E** o resultado deve conter pelo menos a Cifra Inicial, metadados minimos, tom estimado e sugestao simples de capo quando aplicavel  
**E** o sistema deve manter `GenerationResult` separado de `SavedArrangement`

**Dado** que a referencia da musica esteja ambigua ou insuficiente  
**Quando** o sistema detectar necessidade de confirmacao minima  
**Entao** ele deve retornar informacao suficiente para permitir confirmacao ou ajuste de metadados sem inflar o fluxo com cadastro extenso

### Historia 1.7: Exibir progresso e entregar a Cifra Inicial no editor

Como musico que aguarda o resultado,  
Quero acompanhar o progresso e receber a Cifra Inicial em um editor legivel,  
Para que eu possa comecar a revisar e tocar imediatamente.

**Criterios de Aceite:**

**Dado** que o job ainda esta em andamento  
**Quando** o frontend consultar o status  
**Entao** a interface deve exibir progresso perceptivel sem spinner isolado  
**E** deve comunicar claramente o estado atual do processamento

**Dado** que o job chegue a `completed` ou `completed_with_review`  
**Quando** o frontend receber o resultado  
**Entao** a aplicacao deve abrir a Cifra Inicial em um contexto imediatamente editavel  
**E** a tela deve diferenciar cabecalho, corpo da cifra e acoes principais  
**E** a cifra deve ser o artefato central da tela  
**E** o contrato deve permitir sinalizar `confidenceState` para a interface

## Epic 2: Refinar a Cifra Gerada com Edicao, Tom e Apoio de Confianca

O usuario consegue revisar a cifra gerada, editar conteudo, ajustar tom e receber apoio contextual de confianca e Tab Sugestiva quando houver base suficiente, sem quebrar o fluxo principal quando a confianca for baixa.

### Historia 2.1: Permitir edicao manual da Cifra Editavel

Como musico que recebeu uma cifra inicial,  
Quero editar livremente o conteudo da cifra no editor,  
Para que eu possa corrigir acordes, estrutura e trechos antes de salvar minha versao.

**Criterios de Aceite:**

**Dado** que a Cifra Inicial foi carregada no editor  
**Quando** o usuario interagir com o conteudo da cifra  
**Entao** ele deve conseguir alterar acordes e estrutura textual  
**E** deve conseguir remover ou adicionar trechos relevantes

**Dado** que o usuario esteja editando a cifra  
**Quando** houver mudancas locais  
**Entao** o estado editado deve permanecer separado do `GenerationResult` original  
**E** a cifra editada deve passar a ser a fonte temporaria de verdade ate o salvamento

### Historia 2.2: Permitir ajuste de tom sem quebrar o fluxo de revisao

Como musico que quer tocar em outra tonalidade,  
Quero ajustar o tom da cifra antes de salvar,  
Para que o material gerado fique mais util para minha pratica.

**Criterios de Aceite:**

**Dado** que o usuario esteja no editor com uma Cifra Editavel carregada  
**Quando** ele solicitar ajuste de tom  
**Entao** a funcionalidade deve estar disponivel sem fluxo complexo  
**E** o resultado ajustado deve permanecer no mesmo contexto de edicao

**Dado** que o tom seja ajustado em semitons suportados pela regra de transposicao do MVP  
**Quando** a cifra for atualizada  
**Entao** acordes e tom exibido devem refletir a nova tonalidade de forma consistente  
**E** a cifra transposta deve preservar a estrutura textual editada pelo usuario

**Dado** que a operacao de transposicao nao possa ser aplicada ao trecho atual  
**Quando** o usuario solicitar o ajuste  
**Entao** o sistema deve informar erro claro no mesmo contexto do editor  
**E** nao deve descartar as edicoes locais existentes

### Historia 2.3: Expor confidenceState e revisao recomendada no editor

Como musico que recebeu uma cifra gerada por IA,  
Quero ver sinais claros de confianca e revisao recomendada,  
Para que eu entenda melhor o que posso usar diretamente e o que merece atencao.

**Criterios de Aceite:**

**Dado** que o backend retorne `confidenceState` no resultado do job  
**Quando** o frontend renderizar o editor  
**Entao** a interface deve exibir o estado de confianca de forma clara e compativel com a UX definida  
**E** a apresentacao nao deve competir visualmente com a cifra principal

**Dado** um resultado com revisao recomendada  
**Quando** o editor for exibido  
**Entao** a interface deve indicar a necessidade de revisao em linguagem compreensivel  
**E** o fluxo principal de edicao nao deve ser bloqueado

### Historia 2.4: Exibir Tab Sugestiva apenas quando houver confianca suficiente

Como musico que precisa de apoio pratico para tocar,  
Quero receber Tab Sugestiva apenas quando houver base suficiente para isso,  
Para que eu nao seja induzido a confiar em uma sugestao fraca.

**Criterios de Aceite:**

**Dado** um resultado com confianca suficiente para tablatura/dedilhado  
**Quando** o frontend renderizar o painel secundario  
**Entao** o sistema deve exibir a Tab Sugestiva como apoio revisavel  
**E** ela deve aparecer com peso visual secundario em relacao a cifra principal

**Dado** um resultado com baixa confianca para tablatura/dedilhado  
**Quando** o frontend renderizar o estado correspondente  
**Entao** o sistema nao deve exibir a Tab Sugestiva como se estivesse disponivel  
**E** deve preservar a cifra como produto principal do fluxo

### Historia 2.5: Tratar baixa confianca com aviso, proximo passo e nova geracao

Como musico que nao recebeu apoio confiavel de dedilhado ou tablatura,  
Quero entender claramente o limite do resultado e ter um proximo passo util,  
Para que eu consiga seguir sem frustracao ou tentar outra versao.

**Criterios de Aceite:**

**Dado** que a confianca para Tab Sugestiva esteja abaixo do limiar definido  
**Quando** o resultado for apresentado ao usuario  
**Entao** o sistema deve mostrar aviso claro de indisponibilidade nesta versao  
**E** deve sugerir um proximo passo compreensivel

**Dado** que o usuario queira tentar novamente  
**Quando** escolher a acao de nova geracao  
**Entao** o sistema deve permitir iniciar outra tentativa sem quebrar o fluxo principal  
**E** a ausencia de Tab Sugestiva nao deve impedir a revisao da cifra existente

### Historia 2.6: Garantir temas e hierarquia visual no fluxo principal de revisao

Como musico que usa o editor para estudar e tocar,  
Quero que o fluxo principal preserve legibilidade e hierarquia clara em ambos os temas,  
Para que eu consiga usar o produto com conforto visual em sessoes reais de pratica.

**Criterios de Aceite:**

**Dado** a Home, o estado de processamento e o editor principal  
**Quando** a interface for renderizada em tema claro ou escuro  
**Entao** os componentes centrais devem seguir a mesma hierarquia de informacao definida na UX  
**E** a cifra deve permanecer como artefato visual principal nos dois temas

**Dado** que o usuario altere o tema do produto  
**Quando** a interface atualizar  
**Entao** contraste, destaque de acordes e legibilidade do editor devem permanecer adequados ao uso prolongado

### Historia 2.7: Garantir acessibilidade do editor e navegacao por teclado

Como musico que usa o editor para estudar e tocar,  
Quero navegar e revisar a cifra com foco visivel e leitura acessivel,  
Para que eu consiga usar o produto com clareza mesmo em sessoes longas ou com ampliacao de leitura.

**Criterios de Aceite:**

**Dado** os principais fluxos do editor  
**Quando** forem usados por teclado  
**Entao** o produto deve manter foco visivel, ordem de navegacao coerente e acesso as acoes principais sem dependencia de mouse

**Dado** o editor e os paineis secundarios  
**Quando** forem usados com ampliacao de leitura ou validacao de contraste  
**Entao** o produto deve manter contraste adequado e legibilidade alinhados a `WCAG 2.1 AA`

### Historia 2.8: Garantir consistencia de feedback entre Home, processamento e editor

Como musico que percorre o fluxo principal do produto,  
Quero receber feedback coerente de loading, erro e sucesso em cada etapa,  
Para que eu entenda o estado do sistema sem friccao desnecessaria.

**Criterios de Aceite:**

**Dado** a Home, o processamento e o editor principal  
**Quando** o sistema exibir loading, erro, empty state ou sucesso  
**Entao** os padroes visuais e textuais devem ser coerentes com a UX aprovada  
**E** o usuario deve entender o proximo passo sem precisar trocar de contexto

## Epic 3: Salvar, Proteger e Reusar a Biblioteca Pessoal

O usuario consegue autenticar com Google no momento do salvamento, persistir sua versao validada como Arranjo Salvo privado, reabrir arranjos depois e organizar sua biblioteca por estudo/prioridade.

### Historia 3.1: Exigir autenticacao com Google no momento do salvamento

Como musico que terminou de revisar sua cifra,  
Quero fazer login com Google quando eu tentar salvar pela primeira vez,  
Para que eu possa vincular minha biblioteca pessoal a minha conta sem atrito no inicio do fluxo.

**Criterios de Aceite:**

**Dado** que o usuario ainda nao esteja autenticado  
**Quando** tentar salvar uma versao revisada  
**Entao** o sistema deve exibir um fluxo contextual de autenticacao com Google  
**E** o motivo do login deve ser apresentado como continuacao natural do valor de salvamento

**Dado** que a autenticacao com Google seja concluida com sucesso  
**Quando** o fluxo retornar para a aplicacao  
**Entao** o usuario deve permanecer apto a concluir o salvamento sem reiniciar o processo de edicao

**Dado** que o usuario cancele ou que a autenticacao falhe  
**Quando** o fluxo retornar ao produto  
**Entao** o sistema deve informar claramente que o arranjo ainda nao foi salvo  
**E** deve permitir nova tentativa sem perder o estado atual da edicao

### Historia 3.2: Salvar a versao validada como Arranjo Salvo privado

Como musico autenticado,  
Quero salvar minha versao revisada como um Arranjo Salvo privado,  
Para que eu possa guardar exatamente a versao que aprovei.

**Criterios de Aceite:**

**Dado** que o usuario esteja autenticado e com uma cifra revisada  
**Quando** solicitar o salvamento  
**Entao** o backend deve persistir um `SavedArrangement` separado de `GenerationResult`  
**E** o item salvo deve manter vinculo com o usuario dono  
**E** o conteudo salvo deve refletir a versao validada pelo usuario, e nao apenas o resultado bruto do pipeline

**Dado** um salvamento concluido  
**Quando** a operacao terminar  
**Entao** o sistema deve confirmar sucesso de forma clara e orientada a progresso

**Dado** que ocorra falha de persistencia durante o salvamento  
**Quando** a operacao nao puder ser concluida  
**Entao** o sistema deve informar erro claro ao usuario  
**E** a versao editada localmente deve permanecer disponivel para nova tentativa

### Historia 3.3: Proteger a biblioteca com ownership e acesso privado

Como usuario com itens salvos,  
Quero que minha biblioteca seja acessivel apenas para mim,  
Para que meu material de estudo permaneca privado e seguro.

**Criterios de Aceite:**

**Dado** um `SavedArrangement` persistido  
**Quando** outro usuario tentar acessar esse recurso  
**Entao** o backend deve negar o acesso com base em ownership  
**E** nenhum item da biblioteca deve ser exposto sem autenticacao valida

**Dado** que o usuario autenticado consulte a propria biblioteca  
**Quando** solicitar leitura de seus itens  
**Entao** o sistema deve retornar apenas os arranjos pertencentes aquela conta

### Historia 3.4: Listar e reabrir Arranjos Salvos na Biblioteca Pessoal

Como musico que volta ao produto depois,  
Quero ver meus arranjos salvos e reabrir rapidamente o item que eu estava estudando,  
Para que eu continue de onde parei sem retrabalho.

**Criterios de Aceite:**

**Dado** que o usuario tenha um ou mais `SavedArrangement`  
**Quando** acessar a Biblioteca Pessoal  
**Entao** a interface deve listar itens recuperaveis com informacoes uteis para reencontro

**Dado** que o usuario ainda nao tenha itens salvos  
**Quando** acessar a Biblioteca Pessoal  
**Entao** a interface deve exibir empty state claro  
**E** deve orientar como voltar ao fluxo principal para gerar e salvar a primeira cifra

**Dado** que o usuario selecione um item salvo  
**Quando** solicitar reabertura  
**Entao** a aplicacao deve abrir a versao previamente validada no contexto de edicao apropriado  
**E** o conteudo reaberto deve corresponder ao arranjo salvo, e nao a um novo `GenerationResult`

### Historia 3.5: Organizar a biblioteca por estudo e prioridade

Como musico que usa o produto de forma recorrente,  
Quero marcar e reorganizar meus arranjos por estudo e prioridade,  
Para que minha biblioteca reflita meu uso real e facilite a retomada.

**Criterios de Aceite:**

**Dado** que o usuario tenha multiplos arranjos salvos  
**Quando** acessar a biblioteca  
**Entao** o sistema deve permitir visualizar cada item com pelo menos `prioridade` e `status de estudo`  
**E** deve permitir ordenar ou agrupar a lista por esses campos no contexto da interface

**Dado** que o usuario altere prioridade ou status de estudo de um item  
**Quando** salvar essa mudanca  
**Entao** a nova organizacao deve ser persistida e refletida nas proximas aberturas da biblioteca  
**E** os valores suportados no MVP devem ser claramente limitados e exibidos de forma consistente na interface
