# Drivers do Playbook 2.0 na Academia Viva

O catálogo de origem guarda os 18 drivers em seis famílias. O cruzamento com o registro VitalOS é editorial e admite correspondência direta, parcial ou lacuna. As conexões candidatas com o Q1 e o Q2 orientam perguntas de investigação. Cada instrumento mantém suas próprias dimensões e condições de publicação.

A auditoria encontrou seis correspondências editoriais diretas, onze parciais e uma lacuna, Remuneração. Os vínculos referenciam os 12 IDs operacionais do catálogo VitalOS. Voz dos trabalhadores e Confiança permanecem entradas distintas mesmo quando convergem no ID operacional `confianca`. As relações entre Flexibilidade, Autonomia e organização das demandas exigem atenção semelhante na composição institucional. [Fonte da taxonomia](https://worldwellbeingmovement.org/playbook-2025/)

## Componentes para a integração

### Revisão de acessibilidade do candidato

A seção 9 do fechamento em `97e8c43` registra a validação local do código `d65f9c2`: 5.052 testes, 317 verificações de jornada e 62 da Academia. A jornada cobriu abertura de fonte por teclado, retorno de foco e comparação a 360 px. O checkout educacional agora também expõe a comparação como região nomeada **O que mudou entre os casos?**.

Na revisão integrada, teste com leitor de tela a sequência **resultado da decisão → região de comparação → fonte → ação seguinte**. A árvore de acessibilidade ajuda a verificar os nomes, e a leitura efetiva precisa ser ouvida. A seção 9 também registra sobreposição de texto pelo atalho flutuante a 360 px. O ponto de correção fica no layout compartilhado: valide a interação entre `AppShell` e `ConciergeWidget`, com o painel de ajuda aberto e fechado, conferindo se o atalho e a navegação inferior deixam visíveis o texto e o controle em foco.

### Continuação editorial da Bem-Estar TV

A prévia injeta `driverPracticeHref(driverId)` na Bem-Estar TV e informa `initialDriver` à Academia quando a pessoa segue o link. O catálogo abre a ficha, concentra a busca naquele driver e entrega foco ao título. A abertura da prática continua voluntária e usa `self-selected`. Há duas conexões editoriais definidas, Flow com Desenho operacional (Q1) e Esqueça a hierarquia no trabalho com Voz dos trabalhadores (Q2). A palestra oferece contexto para reflexão. A ficha da Academia mantém o estudo e o limite do exercício. Ao compor em outra rota, forneça o URL somente se o destino estiver disponível para a pessoa.

Na prévia local, Flow abriu Desenho operacional pelo teclado. A ficha Voz dos trabalhadores abriu com foco após a navegação a partir da palestra, a 374 px de largura e sem rolagem horizontal nos dois lados do link. A prática Q2 foi iniciada com o rótulo **Escolhido por você · Caso fictício**.

### Encaixe visual e origem no candidato `161e2d8`

O candidato já tem a confirmação institucional, a retomada das edições e os estados de contexto. Aplique o seguinte recorte no checkout de integração por composição de trechos.

| Peça | Transporte e ponto de encaixe |
| --- | --- |
| Abertura da Academia | `AcademyMasthead`, de `AcademyEditorialHeader.tsx`. Inserir na entrada da Academia, passando a ação da Bem-Estar TV somente quando disponível. |
| Microfaixas de ajuda | `AcademyEditorialHeader` recebe `section`, `headingId?`, `targetId` e `actionLabel`. Usar os encaixes de Meu aprendizado e do catálogo. Levar as três fotos editoriais de `src/assets/academia`. O destino da ajuda precisa ser focável. |
| Curso e Vitrine | `FlorescerBenefits` usa a microfaixa familiar no modo `showPilot`. Transportar a visualização junto de `BenefitOfferPilot` somente se o candidato oferecer a simulação de Vitrine. |
| Matriz Q1 | Transportar `Q1LearningMatrix.tsx` e os 11 JPEGs de `src/assets/academia/q1-themes`. Manter o ponto existente dentro do Laboratório Q1. |
| Origem e minuta | Transportar `practice-provenance.ts` e o uso de `describePracticeOrigin` mostrado em `LabRecommendation.tsx`. Aplicar a apresentação ao componente do candidato, preservando os campos editáveis, a confirmação, as regras de destino e a retomada por sessão. |

Na exploração com sessão institucional, passar `{ kind: "institutional-editorial" }`. Uma leitura publicada disponível no painel, por si só, mantém esse estado. Somente ao iniciar a prática pelo vínculo validado, capturar `{ kind: "published-reading", reference }` para acompanhar a missão e a proposta. Usar `synthetic-reading` para o vínculo de teste em todos os pontos do fluxo. Preservar a origem capturada ao reabrir a proposta. Escolha voluntária e continuação da trilha prevalecem sobre o contexto de leitura. Na prévia demonstrativa, omitir a propriedade `context`.

Usar **Agir · Revisar proposta de prática** na composição institucional e manter a identificação de cenário fictício nos textos do exercício. Os estados Q2 desabilitado, carregando, falha e sem leitura elegível continuam sob o painel de contexto do candidato. Repetir a jornada no candidato com dois estados de leitura, vínculo sintético, escolha editorial e voluntária, retomada e confirmação validada. Conferir abertura de fontes, teclado, foco e leitor de tela no candidato final.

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

No candidato `161e2d8`, `useAcademiaInstitution` consome `loadAcademiaContextFn` e `academiaCandidateSchema` valida a minuta estruturada. O contexto deriva Q2 de uma ação ativa e Q5 de ações concluídas. O Q1 desta entrega continua didático. `signalFromContext` só cria um sinal quando há vínculo editorial verificável para o fator publicado. Com a tabela de produção vazia, a origem permanece editorial, voluntária ou continuação da trilha. O servidor valida a proposta para a composição atual. A gravação no Agir ainda depende da frente empresarial.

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

## Piloto Florescer e Vitrine do Bem Comum

O Laboratório habilita o `FlorescerRecognition` no piloto com `practice`, um ID estável por caso (`laboratorio-q1` ou `laboratorio-q2`) e quatro critérios observáveis. A conclusão é registrada no ledger demonstrativo já usado pela Bem-Estar TV e o PDF usa a mesma identidade visual. Baixar o PDF reutiliza a conclusão registrada. A entidade de participação da prévia representa este navegador. Em ambiente institucional, a conclusão e o crédito exigem identidade e idempotência no servidor.

A Vitrine exibe participações sintéticas no cartão de progresso do curso para familiares. O cadastro demonstrativo monta uma oferta com `defineOffer`, contrapartida coletiva e ficha de revisão. A contribuição voluntária simula oferta e aceite sem alterar o saldo. A ficha de ideias por dimensão usa curadoria editorial. A oferta de vaga extra referencia um estudo de gasto pró-social como contexto para a atividade, com adaptação explícita ao produto. A publicação, a entrega e a elegibilidade institucional permanecem sob a composição empresarial.

Validação da rodada: 61 testes focados aprovados, typecheck e diff da Academia limpos. Na prévia do navegador, foram conferidos o cadastro até a ficha, o aceite fictício e o Q1 até o início do download do PDF. A Vitrine aberta ficou sem rolagem horizontal a 364 px. A verificação de geração do PDF em navegador observou a mensagem de início de download. A revisão do arquivo baixado e a validação institucional são etapas distintas.

### Retomada em Meu aprendizado

Quando o piloto está habilitado, `AcademyLearningCases` apresenta atalhos para trilha, revisões e drivers. `FlorescerHistory` usa o mesmo ledger demonstrativo e lista os diplomas Q1/Q2 pelo identificador da prática. O botão Ver diploma abre a conquista em uma janela com Escape, botão de fechamento e devolução de foco. A janela reutiliza `LabRecognition` em modo de consulta à conclusão já registrada. A Bem-Estar TV continua mostrando as conquistas das palestras.

### Sala de Ensaio Q2

`VoiceRehearsal` recebe a ficha de evidência pela propriedade `evidence` e entra como atividade opcional na abertura do Laboratório Q2 para Liderança na prévia. Os três turnos cobrem acolhimento, encaminhamento com privacidade e atualização que cabe ao papel. A conclusão recupera as falas para revisão e convida a transferir o raciocínio a outro caso do Laboratório. A concessão do Diplominha e de FT continua vinculada à conclusão integral do Laboratório. O ensaio usa falas fictícias e devolutivas editoriais na sessão local.

Na validação local, 25 testes da Academia passaram. No navegador, a revisão cobriu tentativa e correção, os três turnos, a conclusão, a ficha de evidência e o retorno de foco com Escape. A tela de conclusão apresentou largura de 364 px sem rolagem horizontal.

Após o ensaio, **Volte em outro caso** troca a dependência da coordenação por uma decisão que a própria liderança pode tomar. A nova barreira é a escuta indisponível no turno da noite. A pessoa indica uma ação e justifica a decisão. A devolutiva identifica se precisa rever o encaminhamento ou a justificativa. Essa atividade é uma prática opcional da sessão e reutiliza o reconhecimento do percurso completo Q2.

Ao aplicar o princípio no novo caso, a pessoa pode agendar a revisão do Q2 para o dia seguinte pelo calendário já exibido em Meu aprendizado. Uma revisão previamente cadastrada mantém sua data e seu intervalo. A retomada apresenta uma situação diferente do caso ensaiado. A prova local simula o vencimento e confirma que o agendamento repetido preserva a mesma data.

Na composição empresarial, `DecisionLab` aceita `resumeReview` ao remontar uma missão a partir de uma minuta concluída na visita. Passe o ponto de revisão guardado pelo fluxo `reopenDraft` do candidato e limpe esse valor na entrada de uma nova prática, ao fechar a missão ou ao trocar de papel. A inicialização restaura o planejamento e o acesso à minuta sem chamar `onComplete`. Preserve as edições no estado de composição já existente. Mantenha a instância montada ao alternar entre missão e minuta durante a mesma sessão.

Na prévia, Meu aprendizado oferece **Retomar planejamento Q1/Q2** para a última missão que chegou à revisão da minuta nesta visita. A entrada restaura a etapa de planejamento, o papel didático, a origem, o responsável e o momento de revisão da minuta. `DemoAgirDraft` recebe `initialOwner` e informa essas duas escolhas em `onSelectionChange`. Na composição empresarial, adapte esse comportamento ao estado de edição que o candidato já mantém. A prova local cobre as duas escolhas da minuta nesta sessão.

A amostra Q2 do Diplominha foi renderizada em A4 horizontal e inspecionada com a compressão do gerador. O arquivo passou de 9.862.402 para 338.897 bytes com as mesmas logomarcas e o mesmo conteúdo.
