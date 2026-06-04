---
type: architecture-outline
created: "2026-05-18"
status: draft
language: portugues
sources:
  - "product-definition-2026-05-18.md"
  - "prd-2026-05-18.md"
  - "ux-definition-2026-05-18.md"
---

# Architecture Outline

## 1. Objetivo

Definir uma arquitetura inicial para o MVP que suporte:

- entrada por URL de YouTube;
- geracao de cifra editavel;
- sugestao opcional de tablatura/dedilhado para violao/guitarra;
- edicao e salvamento em biblioteca pessoal privada.

## 2. Principios Arquiteturais

- separar claramente fluxo principal e recursos secundarios;
- preservar possibilidade de trocar pipeline de geracao depois;
- nao acoplar UX a detalhes do provedor de IA;
- tratar confianca como sinal de produto, nao detalhe interno;
- manter primeira versao simples o bastante para iterar rapido.

## 3. Visao De Alto Nivel

### Camadas

- frontend web;
- backend de aplicacao;
- servico de processamento musical;
- persistencia;
- autenticacao;
- observabilidade e logs.

### Fluxo Principal

1. Frontend envia URL ao backend.
2. Backend valida e cria uma solicitacao de geracao.
3. Servico de processamento resolve metadados e executa pipeline de geracao.
4. Resultado retorna com:
   - cifra;
   - metadados;
   - tom/capo quando aplicavel;
   - tablatura/dedilhado opcional;
   - sinal de confianca.
5. Frontend renderiza editor.
6. Usuario edita e salva.
7. Backend persiste item na biblioteca pessoal.

## 4. Componentes Principais

### Frontend Web

Responsabilidades:
- receber URL;
- conduzir validacao e estados de carregamento;
- renderizar editor de cifra;
- renderizar painel opcional de tablatura/dedilhado;
- listar biblioteca pessoal.

Decisao inicial:
- SPA ou app web com renderizacao mista e rotas simples.

### Backend API

Responsabilidades:
- validar entrada;
- expor endpoints de geracao, consulta e salvamento;
- orquestrar autenticacao;
- chamar pipeline de processamento;
- aplicar regras de exibicao baseadas em confianca.

### Servico De Processamento Musical

Responsabilidades:
- extrair ou resolver metadados da referencia;
- chamar pipeline de IA/transcricao;
- normalizar resultado para formato interno;
- calcular ou receber score de confianca;
- separar cifra principal de tablatura secundaria.

Observacao:
- este componente deve ser isolado para permitir troca de estrategia depois.

### Banco De Dados

Responsabilidades:
- armazenar usuarios;
- armazenar itens salvos;
- armazenar referencia de origem;
- armazenar versao final editada;
- opcionalmente armazenar artefatos de geracao para auditoria interna.

### Autenticacao

Responsabilidades:
- controlar acesso a biblioteca privada;
- associar items salvos ao usuario.

Decisao em aberto:
- exigir login antes de salvar ou desde o inicio do fluxo.

## 5. Modelo Conceitual De Dados

### User

- id
- nome ou identificador
- email ou provedor externo
- created_at

### SongReference

- id
- source_type = youtube
- source_url
- external_id quando extraivel
- title_raw
- artist_raw
- created_at

### GenerationResult

- id
- song_reference_id
- generated_chords_text
- detected_key
- capo_hint
- tablature_text opcional
- picking_pattern_hint opcional
- confidence_score
- tablature_confidence_score opcional
- processing_status
- created_at

### SavedArrangement

- id
- user_id
- song_reference_id
- generation_result_id opcional
- final_title
- final_artist opcional
- final_chords_text
- final_tablature_text opcional
- final_notes opcional
- saved_at
- updated_at

## 6. Contratos Logicos De API

### POST /generate

Entrada:
- youtube_url
- optional_title
- optional_artist

Saida:
- request_id
- status
- metadata

### GET /generate/{id}

Saida:
- status
- song metadata
- cifra
- key
- capo
- tablature optional
- tablature availability reason
- confidence fields

### POST /library/save

Entrada:
- source reference
- final edited content

Saida:
- saved_item_id

### GET /library

Saida:
- lista resumida de itens salvos

### GET /library/{id}

Saida:
- item completo salvo

## 7. Pipeline De Processamento

### Etapa 1: Validacao Da URL

- garantir formato suportado;
- extrair identificador basico quando possivel.

### Etapa 2: Resolucao De Metadados

- obter titulo e contexto minimo;
- detectar necessidade de confirmacao manual.

### Etapa 3: Geracao Principal

- produzir cifra base;
- estimar tom;
- sugerir capo quando aplicavel.

### Etapa 4: Geracao Secundaria

- tentar produzir tablatura/dedilhado apenas para violao/guitarra;
- gerar apenas padroes simples e revisaveis.

### Etapa 5: Scoring De Confianca

- atribuir score separado para cifra e tablatura;
- backend usa score para decidir o que expor.

## 8. Decisoes Arquiteturais Recomendadas

### D1

- tratar geracao como processo assincrono desde o inicio; evita acoplamento ao tempo de resposta do pipeline.

### D2

- separar `generation_result` de `saved_arrangement`; o resultado bruto de IA nao deve ser confundido com a versao aprovada pelo usuario.

### D3

- ter score de confianca dedicado para tablatura/dedilhado; cifra pode ser exibida com limiar mais permissivo, tablatura nao.

### D4

- armazenar referencia de origem e resultado final editado; isso ajuda rastreabilidade e suporte sem transformar o sistema em catalogo publico.

## 9. Nao Objetivos Arquiteturais Do MVP

- motor de busca de repertorio;
- colaboracao em tempo real;
- suporte multi-instrumento;
- sincronizacao audiovisual detalhada;
- pipeline de partitura formal.

## 10. Riscos Tecnicos

### Qualidade Da Geracao

- risco: resultado inconsistente entre musicas.
- resposta: manter revisao humana no loop; esconder saidas de baixa confianca.

### Dependencia De Pipeline Externo

- risco: custo, latencia ou mudanca de fornecedor.
- resposta: isolar servico de processamento atras de contrato interno.

### Latencia

- risco: experiencia ruim se a geracao demorar.
- resposta: fluxo assincrono com estado de processamento e polling simples.

### Persistencia Confusa

- risco: misturar resultado gerado e versao editada.
- resposta: separar entidades e responsabilidades.

## 11. Decisoes Tecnicas Ainda Em Aberto

- stack exata do frontend;
- stack exata do backend;
- banco relacional ou documento;
- estrategia de fila para processamento assincrono;
- provedor ou combinacao de provedores para pipeline musical;
- autenticacao por email, social login ou modo anonimo com upgrade ao salvar.

## 12. Sequencia Recomendada Antes Do Backlog

1. Fechar UX do fluxo principal e estados criticos.
2. Fechar arquitetura logica e entidades minimas.
3. Escolher stack tecnica.
4. So entao decompor em epicos e historias.
