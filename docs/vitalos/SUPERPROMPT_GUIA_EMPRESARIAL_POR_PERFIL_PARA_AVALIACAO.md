# Guia da Jornada Empresarial VitalOS

**Superprompt de implementação · v1.0 · proposta para avaliação do comitê**

**Condição de início.** Este documento circula primeiro para avaliação. Claude Code só inicia a implementação após receber de João Paulo a versão aprovada para execução. O escopo então autorizado será local. Publicação, uso de dados de clientes e contato externo dependem de decisão específica. A credencial do guia é entregue pelo responsável em canal privado.

## 1. Missão e resultado esperado

Crie uma página da VitalOS para o segmento empresarial, acessível pela página principal e pelo ambiente institucional. Quem avalia a contratação precisa entender o que recebe, o que sua empresa assume e como reconhecer uma entrega. Quem já participa deve conseguir responder, com as próprias palavras, a quatro perguntas: **onde estou no ciclo? Qual é a minha contribuição? Quem recebe o que eu faço? Como saberei o que aconteceu depois?**

Desenvolva uma experiência editorial navegável em português brasileiro. A proposta de valor é transformar uma escuta organizacional em uma decisão compreensível, uma ação acompanhada e uma devolutiva com evidência. Valorize a autoria institucional do Instituto Felicidade para Todos e a identidade da VitalOS com as marcas oficiais já disponíveis. Traduza o método em cenas de trabalho e decisões concretas. Use linguagem de convite, especialmente para quem participa sem poder de decisão formal.

## 2. Escolha de arquitetura e estratégia de execução

Há três caminhos plausíveis. Um manual por perfil dá relevância imediata, mas multiplica versões do método. Uma linha do tempo única explica o ano, mas esconde a contribuição de cada pessoa. **Adote uma só jornada versionada, navegável por etapa e por perspectiva.** Ao trocar de perspectiva, conserve etapa e exemplo. Ao trocar de etapa, conserve a perspectiva. O visitante pode explorar vários papéis. No ambiente autenticado, “Meu percurso” abre no papel e no escopo reconhecidos pelo servidor. Deixe o leitor voltar ao mapa em um gesto.

Execute em quatro incrementos locais. Primeiro, inventarie capacidades e desenhe o percurso. Segundo, entregue uma fatia Q2 com início, exemplo por papel, devolutiva e acesso protegido. Terceiro, complete Q1, Q3, Q4 e a síntese Q5, inclusive as combinações em que um perfil só recebe informação. Quarto, valide a jornada integrada e a experiência responsiva. Se uma ferramenta visual estiver indisponível, avance com componentes e recursos locais. Se uma fonte metodológica divergir, suspenda só aquela afirmação e prossiga nas demais.

Antes de editar, confira a branch, o HEAD e o trabalho local existente. Leia seletivamente o contrato da jornada, as rotas, as regras de acesso, a documentação de decisão e os testes pertinentes. Procure primeiro por `CANONICAL_JOURNEY`, `PROGRAMA_JOURNEY`, pela rota da apresentação empresarial e pelos contratos das respectivas lentes. Os caminhos orientam a busca e podem variar entre branches. Preserve os worktrees de outras frentes, `.q.out` e `.q.sql`. Não reúna WIPs para viabilizar uma demonstração.

Use Claude Design, recursos de dashboard, prototipação, imagens, navegador e acessibilidade **quando disponíveis e pertinentes**. Use design para comparar duas composições da abertura no celular, dashboard para inspecionar o caminho real por papel, e navegador para provar a interação. Escolha a composição pelo desempenho na tarefa. Trabalhe com artefatos locais e dados fictícios. Reutilize boas evidências e rode testes onde a mudança afeta o comportamento.

## 3. A gramática do guia

Mantenha distintos no texto e no desenho três conceitos que o leitor pode confundir.

| Pergunta do leitor | Estrutura VitalOS | Como apresentar |
|---|---|---|
| Em que momento estamos? | Quatro lentes trimestrais e um fechamento anual | Linha do tempo Q1–Q4 que desemboca no Q5, com o rótulo “Síntese anual · Relatório Global ESG”. |
| O que fazemos com o que aprendemos? | Mensurar → Educar → Transformar → Evoluir | Mostre em uma mesma lente a passagem de um sinal para uma prática, uma decisão e sua revisão, conforme as capacidades existentes. |
| De que perspectiva olhamos a organização? | EU, NÓS, LIDERANÇA e ORGANIZAÇÃO | Use perguntas concretas. Esses olhares do IVO têm significado diferente dos papéis de acesso. Uma liderança pode, por exemplo, refletir sobre EU e atuar no NÓS. |

Apresente o IVO por sua utilidade de organizar a leitura. Somente mostre cálculo, projeção ou associação entre lentes e dimensões quando houver contrato aprovado e efetivamente aplicável à base-alvo. O cronograma genérico pode dizer “Ao iniciar o trimestre”, “Durante o acompanhamento” e “Na revisão”. Datas, término e progresso de uma empresa exigem fonte autorizada. Um plano de uma lente deve ser compreensível sem sugerir contratação das outras três.

## 4. Conteúdo e grau de disponibilidade

Para cada afirmação operacional, mantenha no conteúdo editorial uma referência interna recuperável: versão, fonte de decisão, rota ou contrato, condição de acesso e nível de evidência. Diferencie descrito, demonstrativo, comprovado localmente e disponível no ambiente de destino. Na tela, apresente só a informação útil à decisão do leitor, em linguagem cotidiana. Mostre um link de ação quando destino, papel, módulo e estado forem válidos. Exemplos permanecem acessíveis mesmo quando o recurso operacional está indisponível.

| Etapa | O que o guia deve tornar compreensível | Limite que a interface deve respeitar |
|---|---|---|
| Q1 · COPSOQ | Como a empresa prepara a escuta, comunica aos trabalhadores, coordena responsabilidades e encaminha a revisão técnica. Mostre o papel do SST designado e a orientação disponível a uma pequena empresa sem RH ou SST próprio. | A preparação e a coleta têm disponibilidades distintas. Confirme na base-alvo a situação da II-Br curta, do formulário e das regras. Ofereça apenas caminhos de apoio e delegação realmente existentes. |
| Q2 · FIB-T | Como uma leitura agregada orienta uma atividade, um plano, a execução pela pessoa designada, a aprendizagem e a devolutiva coletiva. Use esta lente como exemplo principal de passagem entre papéis. | A participação, a execução e a mudança observada têm significados diferentes. Uma devolutiva coletiva respeita as regras de visibilidade e a publicação do ciclo. |
| Q3 · PERMA+V | Como uma prática educativa de vitalidade pode ser conhecida e conduzida. Verifique a unidade Vitalidade 001, a versão aprovada e o ambiente no qual ela pode ser acessada. | Diferencie a unidade editorial, a demo ilustrativa e a mensuração oficial. Use texto próprio no exemplo e preserve o caráter voluntário. |
| Q4 · VIA-T | Como uma pessoa pode refletir sobre uma força de caráter e experimentar uma aplicação no trabalho. Verifique o percurso individual que está realmente integrado. | Uma visão de equipe exige contrato de agregação, privacidade e publicação demonstrada na base-alvo. Preserve a esfera individual, inclusive nas imagens de exemplo. |
| Q5 · Relatório Global ESG | Como a organização lê o percurso do ano, a origem de cada evidência e os compromissos seguintes. Mostre um extrato de exemplo com período, origem, execução e decisão. | Identifique dados sintéticos, ausentes e suprimidos. Use vínculo ESG ou alegação de impacto segundo a aprovação e a avaliação correspondentes. A síntese anual pode explicitar lacunas. |

## 5. A página, do primeiro contato à próxima ação

1. **Entrada pela home.** Um convite discreto, “Conheça sua jornada na VitalOS”, abre o acesso ao guia. Preserve o uso normal da página principal. Uma rota como `/guia-empresarial` é uma proposta: confira as convenções e conflitos antes de escolher. No dashboard, posicione “Guia da minha jornada” no contexto já usado pelo perfil.
2. **Abertura para quem contrata.** Comece com uma pergunta reconhecível: “Depois de ouvir a equipe, como saber o que a empresa fez a respeito?” Em uma dobra, mostre a entrega, a contrapartida da empresa e um exemplo de evidência. CTA principal “Ver a jornada por perfil”. Um contato comercial secundário pode reutilizar um destino institucional confirmado.
3. **Mapa com duas escolhas.** “De onde você participa?” e “Que etapa quer entender?”. Exiba as cinco etapas com títulos por extenso. Na primeira visita demonstrativa, ofereça “Acompanhar um exemplo de Q2”. No celular, mantenha etapa atual e seletor visíveis sem ocupar a área de leitura.
4. **Ficha de orientação.** Cada combinação relevante responde a propósito, momento, contribuição, próximo responsável e evidência ou retorno. Dê exemplos de verbos por papel: “acompanhar a devolutiva”, “designar responsável”, “registrar execução”, “revisar preparação”. Quando não houver tarefa, diga quem atua e o que o leitor pode acompanhar. Use uma ação principal por situação.
5. **Fechamento.** “O que acontece a seguir?” reconecta a ação ao ciclo. Permita retornar à mesma etapa, trocar de perspectiva, rever um termo ou abrir o destino institucional permitido. A leitura do guia, isoladamente, jamais gera registro de execução, consentimento, conclusão de treinamento ou certificação.

### Exemplo de direção editorial · uma mesma equipe, quatro leituras

Num centro de distribuição fictício, a troca de turno deixa prioridades pouco claras. A equipe escolhe experimentar um breve alinhamento por duas semanas. Mostre a cena como exemplo construído, com prazo ilustrativo. A cena é compartilhada pelos perfis, mas a fala e a tarefa mudam.

| Leitor | Exemplo de texto em tela | O que o leitor deve conseguir fazer ou explicar |
|---|---|---|
| Colaborador | “Quem trabalha no turno conhece os detalhes. Veja qual mudança a equipe decidiu experimentar e onde acompanhar o retorno.” | Localizar a devolutiva coletiva e reconhecer o que pode permanecer privado. |
| Liderança designada | “Seu papel é combinar a prática com a equipe e registrar o que de fato aconteceu. Se o encontro não couber na rotina, isso também orienta a revisão.” | Identificar a ação atribuída, o registro de execução e a passagem ao RH. |
| RH ou administrador institucional autorizado | “Que decisão você poderá explicar à equipe no fim do ciclo? Escolha uma prioridade, identifique quem a acompanha e combine quando voltar ao assunto.” | Relacionar prioridade, responsável, revisão e devolutiva. |
| Profissional de SST | “Na preparação do Q1, sua leitura técnica ajuda a equipe a formular uma escuta adequada às condições de trabalho.” | Distinguir quando há designação para revisar Q1 e como acompanhar a parte coletiva de Q2, conforme o acesso efetivo. |

Na perspectiva da direção compradora, explique o que a empresa recebe e que decisão pode tomar com o relatório. Trate direção como público editorial até encontrar um papel institucional correspondente. A autoridade de plataforma cuida de habilitação ou designação onde o contrato assim determinar. Parceiro interessado é uma relação distinta de profissional designado. Identifique outros perfis empresariais no inventário e inclua sua participação documentada. Empresa pequena deve conseguir seguir a orientação mesmo sem os cargos do exemplo.

Em Q5, retome a cena com um extrato sintético: “A liderança registrou a realização do alinhamento. O RH decidiu adaptar o horário. A variação na clareza das prioridades ainda não foi avaliada.” O leitor deve conseguir apontar qual parte é execução, qual é decisão e qual pergunta continua aberta.

## 6. Direção de arte e design da aprendizagem

**Composição.** No desktop, combine uma faixa fotográfica editorial, uma coluna de leitura e um esquema curto de passagem entre papéis. No tablet, reorganize mapa e leitura em ordem natural. No celular, comece por pergunta, etapa e ação. Uma fotografia ou um diagrama deve continuar fazendo sentido quando a composição muda de largura.

**Brief da imagem principal.** Uma supervisora negra de meia-idade escuta um colega mais jovem durante a troca de turno em uma empresa brasileira. Iluminação cinematográfica de estúdio, luz principal lateral suave, recorte discreto no fundo, tons de pele naturais, gesto espontâneo e espaço negativo para a composição no desktop. No celular, use recorte próprio que preserve os rostos e ponha o título em um bloco de contraste estável. Mostre também pequenas empresas e trabalhadores operacionais quando a história pedir. Confira a galeria da apresentação antes de criar novos ativos. Identifique cenas encenadas quando puderem ser confundidas com testemunho de cliente. Imagem decorativa recebe alternativa vazia. Informação essencial permanece em HTML.

**Infográfico central.** “Leitura da equipe → decisão do RH → ação da liderança → retorno ao colaborador”. Em tela larga, destaque a passagem selecionada com ícone, verbo e responsável. No celular, use uma sequência vertical que mantenha a mesma ordem de leitura. Reserve cor para orientar, sempre acompanhada de texto ou forma. Expanda “Que evidência fica?” junto da passagem pertinente. Prefira expansão em linha para definições e um diálogo para um exemplo que mereça leitura concentrada.

**Aprendizagem.** Faça primeiro o leitor reconhecer a situação, depois mostre uma decisão resolvida e ofereça uma escolha curta com explicação imediata. Exemplo opcional de Q5: “Sabemos que o encontro aconteceu. O que ainda precisamos descobrir?” A resposta explica por que o registro de execução e a avaliação de mudança sustentam conclusões diferentes. Essa checagem é privada, sem pontuação laboral. Deixe a pessoa rever, pular ou aprofundar. Definições de IVO, SST e ESG aparecem na primeira ocorrência relevante.

**Movimento e entrega das imagens.** Use transição curta apenas quando ajudar a localizar a etapa ou a passagem de responsabilidade. Respeite redução de movimento. Reserve dimensões, sirva imagens responsivas e comprima os arquivos. Priorize a imagem visível e adie as secundárias. O guia precisa continuar legível com imagem ausente, conexão lenta e ampliação de texto.

## 7. Acesso e engenharia

Reutilize o padrão de acesso da apresentação institucional após verificar se atende ao guia. A senha indicada por João Paulo protege a leitura editorial genérica iniciada na home. Configure seu valor exclusivamente em mecanismo de segredo do servidor. Use segredo de teste distinto nas provas. O documento distribuído ao comitê, Git, bundle, HTML inicial, parâmetros de URL, telemetria e capturas ficam livres da credencial. Proteja também a resposta de conteúdo em acesso direto e contra cache compartilhado indevido. Cubra senha incorreta, expiração, encerramento de acesso e configuração ausente.

A identidade institucional, a organização, os módulos, as designações e o escopo efetivo são resolvidos no servidor para qualquer dado ou operação institucional. Selecionar uma perspectiva editorial muda somente a explicação. Um visitante com a senha vê material genérico e exemplos sintéticos. Permissões institucionais continuam valendo ao abrir um link direto. Evite carregar informações privadas para depois escondê-las no navegador. O guia pode remeter aos fluxos existentes e funciona como superfície de leitura. Reutilize contratos e componentes. Evite criar um novo motor de autorização, um calendário paralelo ou um banco de progresso para viabilizar a página.

## 8. Critérios verificáveis para entrega

| Prioridade | Prova | Aceite |
|---|---|---|
| Crítica · fidelidade | Matriz perfil × Q1–Q5 comparada com fontes versionadas | Cada combinação tem uma orientação útil, inclusive quando só cabe acompanhar. Todo CTA operacional tem base, destino e escopo comprovados. |
| Crítica · acesso | Testar visitante, senha de teste, expiração, usuário autorizado, papel sem designação e módulo indisponível | Conteúdo protegido só chega após validação. Os exemplos editoriais nunca revelam dados de empresa. Troca visual de papel não altera privilégios. |
| Alta · continuidade | Navegar da home e do dashboard, trocar perfil em Q2, abrir detalhe, voltar e seguir para Q5 | Etapa e perspectiva se conservam onde esperado. O mesmo exemplo chega ao fechamento com uma evidência compreensível. |
| Alta · acessibilidade | Inspecionar em 320 e 390 px, tablet em ambas as orientações e desktop. Verificar teclado, foco, leitor de tela, texto ampliado e movimento reduzido | O leitor alcança todos os controles, identifica etapa e perfil, fecha o diálogo com Escape e retorna ao acionador. Sem rolagem horizontal da página. Se houver tela inteira, conteúdo longo rola e diálogos continuam acessíveis. Usar WCAG 2.2 AA como referência. |
| Alta · utilidade para a empresa | Roteiro de validação com representantes dos perfis, quando autorizado | A pessoa encontra a própria tarefa, identifica quem recebe a entrega e explica o alcance da evidência. Colete tempo, erros de interpretação e necessidade de ajuda. Registre validação humana como pendente até executá-la. |
| Média · rapidez e acabamento | Medir carregamento e deslocamento visual em condições móveis declaradas, confrontando com a página institucional de referência | O texto e a ação aparecem com prioridade, o carregamento da fotografia mantém a composição estável e o relatório explicita aparelho ou emulação e condições do teste. |

Valide a matriz por testes de conteúdo. Exercite no navegador trajetórias representativas, priorizando as diferenças de permissão, os pontos de passagem e recuperação de erro. Inclua o gate previsto para o candidato integrado se a mudança o justificar. Entregue rota local, commit, arquivos relevantes, evidências sanitizadas, limites e uma próxima ação. Diferencie o que foi inspecionado, executado e validado por pessoas. Não publique por inferência.

## 9. Benchmark que fundamenta as decisões

- **Ritmo de leitura.** Em dois experimentos sobre uma explicação animada, controlar o ritmo favoreceu a transferência de conhecimento nas comparações estudadas. Aplicação proposta: mapa curto e detalhes acionados pelo leitor. O ganho precisa ser testado no contexto empresarial do VitalOS. [Mayer e Chandler, 2001](https://tecfa.unige.ch/tecfa/teaching/methodo/Mayer_Chandler01.pdf)
- **Recordação ativa.** Em experimentos com textos, a prática de recuperar o conteúdo favoreceu a retenção em testes posteriores. Aplicação proposta: pedir uma decisão curta e explicar o alcance da evidência. [Roediger e Karpicke, 2006](https://pubmed.ncbi.nlm.nih.gov/16507066/)
- **Orientação de serviço.** O GOV.UK Design System mostra como tornar visíveis tarefas, ordem e estado. Aplicação proposta: mostrar quem atua, quando e o que segue. Atribuir conclusão requer uma fonte operacional para aquele estado. [GOV.UK Design System, Complete multiple tasks](https://design-system.service.gov.uk/patterns/complete-multiple-tasks/)
- **Interação acessível.** Use os critérios de acessibilidade para refluxo do conteúdo, contraste, navegação e foco. Teste separadamente o diálogo, inclusive sua rolagem e a volta ao ponto de leitura. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [WAI, exemplo de diálogo modal](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/dialog/)

## 10. Parecer solicitado ao comitê antes da implementação

Avalie quatro aspectos: fidelidade ao método e às capacidades, utilidade para cada perfil, clareza visual e pedagógica, e viabilidade técnica com privacidade. Para cada ressalva, indique a seção específica, a consequência para o leitor e a menor correção suficiente. Use o caso da troca de turno para testar se as responsabilidades e o sentido do Q5 continuam claros ao trocar de perfil.

Se desejar comparar com o guia anterior, use as mesmas tarefas nos dois protótipos e compare acerto sem ajuda, compreensão da próxima etapa e erros de interpretação. “Até 120% superior” expressa a ambição criativa. Qualquer resultado percentual exige uma métrica, uma linha de base e medições comparáveis. O parecer final pode aprovar, pedir ajustes específicos ou devolver para revisão. O início da implementação aguarda a decisão de João Paulo após receber os pareceres.
