# Drivers do Playbook 2.0 na Academia Viva

O catálogo de origem guarda os 18 drivers em seis famílias. O cruzamento com o registro VitalOS é editorial e admite correspondência direta, parcial ou lacuna. As conexões candidatas com o Q1 e o Q2 orientam perguntas de investigação. Cada instrumento mantém suas próprias dimensões e condições de publicação.

A auditoria encontrou seis correspondências editoriais diretas, onze parciais e uma lacuna, Remuneração. Os vínculos referenciam os 12 IDs operacionais do catálogo VitalOS. Voz dos trabalhadores e Confiança permanecem entradas distintas mesmo quando convergem no ID operacional `confianca`. As relações entre Flexibilidade, Autonomia e organização das demandas exigem atenção semelhante na composição institucional. [Fonte da taxonomia](https://worldwellbeingmovement.org/playbook-2025/)

## Componentes para a integração

| Componente ou dado | Entrada | Estado da entrega |
| --- | --- | --- |
| `PlaybookDriverCatalog` | `onPractice?(lens, trigger)`. A ausência do callback mantém a exploração do catálogo. | Funciona na prévia. A função de composição pode levar ao Radar de Atenção no Q1 e ao Plano Se–Então no Q2. |
| `playbookDrivers`, `playbookFamilies`, `playbookEdition`, `driverPracticeNotes` | Catálogo com ID de origem, família, vínculos operacionais, temas candidatos, exercício e hipótese de intervenção. | 18 entradas. Três drivers apontam aos dois casos piloto com fonte e limites próprios. As outras 15 hipóteses aguardam revisão de evidência específica. |
| `driverJourney` | Chaves `q1` e `q2`, com os IDs `radar-atencao` e `plano-se-entao` da branch Ciência em Prática. | Condição, alternativas e teste didático. Os estudos continuam na base do Cloud Code. |
| `LabRecommendation` | `lens`, `role`, `availability` e `origin` (`curated`, `self-selected` ou `trail`). | Curadoria por perfil, seleção livre e continuação da trilha, identificadas como fictícias. Estados de leitura insuficiente, fonte indisponível e revisão editorial. |
| `DemoAgirDraft` | `lens`, `review`, `onBack`, `studioRole?` e `origin?` (`PracticeOrigin`). | Prévia da minuta com fonte e acesso ao Estúdio. A origem acompanha o percurso até a revisão. A exportação do Estúdio é didática. |
| `AcademyLearningCases` | `showDriverCatalog?: boolean` e `recommendationAvailability?: RecommendationAvailability`. | O catálogo é opt-in. Sem leitura elegível, há exploração voluntária com origem explícita. |

## Inventário e ordem proposta de commits

Base local `69935f0abcffc43b7c6c7ea701043f0cb69069a6`. Os resultados desta revisão se aplicam à árvore de trabalho sobre essa base.

| Ordem | Escopo | Arquivos e dependências |
| --- | --- | --- |
| 1 | Catálogo e mapeamento editorial | `playbook-drivers.ts`, `PlaybookDriverCatalog.tsx`. As etiquetas operacionais vêm de `NR1_CROSSWALK`, no módulo de mock existente. A matriz ainda requer validação institucional por instrumento. |
| 2 | Laboratório e minuta didática | `DecisionLab.tsx`, `Q2LearningCase.tsx`, `LabRecommendation.tsx`, `Q2LearningCase.test.tsx` e este guia. Preservar os estados de leitura, a escolha explícita, a continuação da trilha e o retorno à missão. |
| 3 | Composição de prévia | Selecionar apenas os trechos de drivers em `academia-q2-local.jsx` e o alias em `academia-preview.vite.mts`. Há trabalho de TV na mesma prévia. |
| Posterior | Bem-Estar TV e reconhecimento | `WellbeingTv*`, `FlowActivities`, `WorkIdeas`, `Florescer*`, conteúdo TED, motor de palestras e extrator. Separar navegação da TV, aprendizagem e reconhecimento conforme suas dependências reais. |
| Coordenação empresarial | Rotas, dashboards e economia | `src/routes`, `routeTree.gen.ts`, `src/app/dashboards`, sincronização, gamificação, reconhecimento, Vitrine, mocks e copy compartilhada. Conferir autoria e dependências antes de qualquer integração. |

## Critérios para a composição empresarial

1. Usar uma entrada de composição para o catálogo e resolver os IDs dos estudos na aplicação que hospeda a Academia.
2. Aplicar recomendação institucional somente com contexto publicável, autorização e vínculo fator–tema validado. Curadoria por perfil e escolha livre têm origem própria. A simples correspondência editorial da matriz não autoriza inferir risco, eficácia ou equivalência de escore.
3. Revisar a minuta completa antes da confirmação, validar o papel e a organização no servidor e encaminhar apenas os campos autorizados. O servidor institucional decide se a proposta pode criar um registro em Agir.
4. Comprovar na integração os estados sem leitura, protegida e publicada, a escolha livre, o encaminhamento confirmado e o isolamento entre organizações. As três fichas piloto têm estudos contextuais. As demais hipóteses ficam em revisão científica antes de orientar ação institucional.

## Passagem para o eixo institucional

No candidato empresarial `00612f6`, `loadAcademiaContextFn` é a entrada de leitura e `academiaCandidateSchema` valida a minuta estruturada. A função de leitura ainda aguarda um consumidor. O contexto deriva Q2 de uma ação ativa e Q5 de ações concluídas. O Q1 desta entrega continua didático. `signalFromContext` só cria um sinal quando há vínculo editorial verificável para o fator publicado. Com a tabela vazia, a origem permanece editorial, voluntária ou continuação da trilha.

| Origem na Academia | Valor no contrato empresarial |
| --- | --- |
| `curated` | `curadoria` |
| `self-selected` | `escolha_livre` |
| `trail` | `trilha` |

Na composição, use o ID estável do estudo em `estudoId`, o título exibido em `titulo`, a fonte HTTPS em `referenciaPublica` e os sete campos revisados da minuta em `condicao`, `alternativas`, `teste`, `responsavel`, `momentoDeRevisao`, `indicadorDeExecucao` e `sinalAObservar`. Envie `origemDaPratica` conforme a tabela. Valide com `academiaCandidateSchema` e trate a rejeição de `candidateToProposal` como erro de revisão, preservando os campos preenchidos. A proposta resultante mantém `countsAsEvidence: false`.

O destino deve vir do papel efetivo da sessão via `proposalDestination`. RH_ADMIN e CHRO podem revisar e vincular no escopo organizacional. Liderança revisa e vincula no escopo das próprias ações. Colaborador e embaixador encaminham para revisão. SST explora com o contrato atual. Os papéis do simulador servem à prática. A transição para o fluxo real exige resolução do destino no servidor e confirmação explícita.

O eixo empresarial fornecerá somente o sinal autorizado e publicável, com etapa, driver ou tema validado, referência da leitura e escopo do papel efetivo. Leituras indisponíveis, protegidas ou ainda sem publicação conduzem à exploração geral. A Academia só apresenta a origem institucional depois de receber esse contrato.

O retorno para Agir requer confirmação da pessoa. O candidato a envio contém condição, alternativas consideradas, teste, responsável, momento de revisão, indicador de execução, sinal a observar e referência pública de origem. O Cloud Code valida escopo e responsabilidade no servidor e vincula ao plano canônico. Reflexões privadas, respostas educativas e FT ficam na Academia.

## Evidência dos casos

- **Q1.** Pressão de carga e desenho operacional. Daniels e colaboradores, DOI `10.1080/00140139.2017.1303085`, discutem intervenções de desenho do trabalho. A medida de prioridade e capacidade é uma hipótese didática. A aplicação do COPSOQ continua condicionada à disponibilidade autorizada do instrumento.
- **Q2.** Voz dos trabalhadores. Mowbray, Wilkinson e Tse, DOI `10.1111/1467-8551.12469`, descrevem dois casos qualitativos. Isso ajuda a planejar quem escuta e como encaminha. O prazo de devolutiva proposto é uma adaptação pedagógica.
- **Ciência em Prática.** A base remota examinada foi `35c2daa`. A atividade compartilhada nesta prévia usa o Laboratório já presente no checkout. O adaptador institucional pode endereçar os estudos pelos IDs acima, sem copiar sua implementação.

A organização das rotas `/academia`, o dashboard do colaborador e a árvore gerada ficam para o candidato comum de integração. Falta homologar a leitura autorizada, a confirmação do encaminhamento e o vínculo real com Agir.

## Verificação local

- `bun test src/app/academia/Q2LearningCase.test.tsx src/engine/learning/codesign-studio-engine.test.ts` passou com 40 testes e zero falhas.
- `node node_modules/typescript/bin/tsc --noEmit` passou no checkout inteiro.
- `git diff --check` passou no recorte rastreado da Academia. A verificação geral apontou espaços finais associados ao CRLF preexistente em `src/routes/colaborador.tsx`.
- A referência de versão é a árvore local sobre `69935f0abcffc43b7c6c7ea701043f0cb69069a6`, incluindo as alterações ainda sem commit. A validação institucional permanece pendente.
