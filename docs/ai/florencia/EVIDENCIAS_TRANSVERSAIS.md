# Limites da evidência nas decisões institucionais

Base `dfc85540` · revisão `codex/evidencias-transversais`

| Cenário sintético | Resultado esperado |
| --- | --- |
| Cobertura ESG parcial ou ambígua | Prontidão suspensa. O Relatório Global respeita a suspensão explícita mesmo com médias dimensionais disponíveis. |
| Ciclos incompatíveis | Panorama e Relatório Global suspendem a comparação simulada. Anexos seguem sua autorização própria. |
| Um alvo protegido no cenário de teste | Seis das sete intervenções continuam disponíveis. Omitir a intervenção de inclusão da classificação indica evidência insuficiente para estimar o efeito. O tema continua pertinente. |
| Histórico COPSOQ sem denominador, IVO ou consentimento | O selo mantém a prova do Domínio B separada e declara as lacunas. Atingir o mínimo de anonimato não mede adesão. |
| Selo em jornada | O resumo executivo só reconhece concessão com `granted`. |

## Reprodução e limites

Executar `bun test src scripts` e `node_modules/.bin/tsc --noEmit`. As regressões específicas estão em index-coverage.test.ts, esg-report-engine.test.ts e earned-seal.server.test.ts.

Antes do piloto, confrontar os estados acima nas telas com sessão autorizada e dados sintéticos. Conferir também os demais consumidores do IVO e as substituições por zero em indicadores auxiliares. A validação local não comprova autorização no banco, publicação Q2 ou aptidão para coleta real.

## Comparação setorial, fechamento e copiloto

Base `ec48211`. A simulação enterprise padrão contém um pilar protegido. Na verificação direta dos motores, `completeSimulation` e `comparablePair` retornaram falso. A comparação setorial, o fechamento e as propostas do copiloto ficam suspensos nesse cenário. A prévia em Privacidade explica a limitação sem atribuí-la à pessoa. Seus controles continuam disponíveis.

O índice de alinhamento tem escopo próprio. Com o canal autorizado na simulação, os quatro pares configurados continuam disponíveis porque nenhum depende do pilar protegido. Sinais e copiloto usam `simulationSignals` para juntar as percepções visíveis aos eventos agregados elegíveis. Sem um par válido, o índice inteiro fica indisponível. Não se completa a lacuna com valores fixos. O alerta precoce exige também série comparável.

A cobertura confere a estrutura recebida do motor. Não comprova que o instrumento foi publicado, que o consentimento está persistido ou que o ambiente institucional foi autorizado. Para revisão visual, conferir as cinco telas com a base padrão e com uma segunda base sintética completa. A decisão de suspender o fechamento simulado inteiro é conservadora e pode ser refinada para manter blocos independentes da comparação.

## FlorêncIA na Central e no dashboard

Base `937b4a3`. O painel compartilhado explica a seleção editorial com o perfil, o sinal operacional e a presença de uma ação. O texto não usa o motivo livre do cartão, o destino, respostas individuais ou um modelo generativo. A fonte apresentada é o estado do ciclo na Central. A explicação não atesta validade científica, eficácia nem autorização para executar uma operação.

### Verificação com sessão sintética

1. Com RH e leitura publicada, abrir “Por que recebi esta orientação?” nas duas telas. Conferir a publicação e um único botão operacional. Retirar a capacidade e verificar que a orientação deixa de confirmar o acesso.
2. Em Q1 ou Q2 disponível, sem ação e sem aula, usar um estado de espera (sem tarefa, sem campanha, em coleta ou sem publicação). Abrir “Ensaiar uma situação”, formular uma resposta e revelar o exemplo. O caso não salva respostas, atribui pontos ou conclui uma medida.
3. Mudar o estado para falha ou proteção. A resposta anterior deve desaparecer. A explicação distingue consulta inconclusiva e leitura protegida. Acesso negado e módulo desabilitado também suprimem o ensaio.
4. Conferir a troca de perfil. RH pratica confidencialidade, SST verifica versão, liderança separa execução e efeito, colaboradores praticam escuta e direção avalia comparabilidade.

Os testes de lógica e DOM cobrem seleção, troca de estado e presença de botões. Os exemplos são propostas editoriais para revisão do IFT. Antes de afirmar ganho pedagógico, apresentar um segundo caso inédito por perfil e verificar se a pessoa identifica a evidência disponível, o limite da conclusão e a ação permitida sem ajuda.

## Aplicação em outro cenário por perfil

Base `0303eeb`. Em **Ensaiar uma situação**, a pessoa pode ler o primeiro caso, consultar uma resposta possível e escolher entre três decisões em um segundo caso fictício. Cada alternativa inadequada oferece uma pista própria. A tela distingue a primeira escolha correta da solução após uma pista. Fechar o ensaio descarta as tentativas. O exercício não calcula nota, envia respostas ou certifica competências.

| Perfil | Decisão trabalhada no segundo caso |
|---|---|
| RH | Atualizar a equipe sem reconstruir a participação por listas ou horários |
| Liderança | Separar adesão às pausas da avaliação da fadiga |
| SST | Confirmar a atribuição da versão alterada do anexo |
| Colaborador | Respeitar a escolha de adiar uma conversa |
| Direção | Reconhecer uma alteração na composição da população antes de comparar períodos |

A aula projetada pelo servidor continua prioritária. Quando presente, usa os desafios próprios da edição Q1 ou Q2, com seus gabaritos e verificações de integridade originais. Os cinco casos acima são conteúdo editorial local separado, disponível apenas na espera elegível sem aula e com a edição habilitada. Não fazem parte do resumo criptográfico da aula. A curadoria do IFT e a validação com usuários permanecem pendentes.

Na homologação, distinguir o acerto inicial na interface da aprendizagem demonstrada. A pessoa pode consultar a resposta do primeiro caso. Para avaliar transferência sem ajuda, apresentar posteriormente uma terceira situação inédita, pedir uma justificativa e verificar se ela identifica o limite da evidência e a decisão adequada.

## Controle editorial dos cinco ensaios · edição 1.0.0

Base `bb9806d`. Esta seção atualiza as condições de disponibilidade acima. Os casos de espera têm registro próprio e permanecem em revisão local. A publicação da etapa é necessária, mas insuficiente para liberar um ensaio. A Central não entrega os rascunhos em HML, produção, demonstração ou ambiente indefinido.

### Fluxo de revisão

1. Revisar em `src/lib/central/practice-cases.server.ts` o cenário, a resposta de referência, as alternativas, o gabarito, a justificativa e as duas pistas. Verificar se o perfil pode tomar a decisão proposta e se cada pista ajuda a distinguir evidência de suposição.
2. Registrar no processo de revisão do IFT a edição, o perfil, o responsável, a data, a decisão e sua justificativa. Esta entrega não contém aprovações institucionais.
3. Para uma nova edição local, incrementar a versão do perfil em `practice.server.ts`. Conferir o SHA-256 em hexadecimal do UTF-8 de `JSON.stringify({ role, version, content: exercises[role] })`. O resumo detecta divergências entre código e registro. Não autentica o autor nem substitui revisão independente.
4. Para retirar o caso, mudar apenas seu estado de `review` para `withdrawn`. A alteração vale no código atualizado, na próxima consulta. Não invalida cópias já abertas. Não existe publicação automática em ambiente institucional.
5. Executar `bun test src/lib/central src/features/central`. Verificar retirada com conteúdo íntegro, adulteração de pista, troca de versão, isolamento por perfil e prioridade da aula.

### Limites observados

A aula válida continua prioritária. Na sessão sintética do colaborador com Q2 habilitado, a troca da versão do guia por uma incompatível simulou ausência da aula. Somente o caso local daquele perfil foi entregue. A simulação não autoriza substituir uma aula institucional. No teste exploratório de SST com apenas Q1 e sem revisão atribuída, a etapa ativa ficou ausente e o ensaio permaneceu oculto. Não atribuir uma tarefa apenas para apresentar material de estudo.

## Preparar uma conversa sobre a próxima decisão

Base `f0e3ea6`. A rota da Central deriva a chave de organização e o papel de uma única observação da sessão. Se o perfil informado pelo servidor divergir da perspectiva esperada, a tela pede uma nova consulta e oculta o conteúdo. A mudança da chave desmonta a tela. Uma resposta atrasada de uma consulta anterior não deve restaurar a orientação.

Na Central e no dashboard, **Como conversar sobre isso?** reúne o fundamento da orientação, uma pergunta e o limite do perfil. A pergunta é editorial e não contém nomes, números, identificadores ou texto da tarefa. Não envia mensagens, não grava decisões e não cria um novo destino. O servidor continua responsável por autorizar cada operação.

| Perfil | Situações com pergunta quando a ação está confirmada |
|---|---|
| RH | Preparação Q1 sem campanha ou com Q2 desabilitado, leitura publicada, plano em elaboração, ativo ou interrompido |
| SST | Revisão encaminhada da versão vigente |
| Liderança | Medida atribuída ou interrompida |
| Colaborador | Devolutiva coletiva disponível |

A seleção exige etapa habilitada, ação presente e destino correspondente à regra compartilhada. O direcionamento para a direção executiva continua restrito à orientação anterior. Não há nova autorização de operação. Os modelos de conversa são propostas para revisão do IFT e não consomem as respostas experimentais da bancada de curadoria.

### Verificação

Executar `bun test src/lib/central src/features/central`. A jornada em memória compara as perguntas após a publicação sintética e volta ao estado protegido com a conversa aberta. O teste de perfil simula divergência, nova consulta e chegada tardia da resposta anterior. Ainda é preciso conferir troca de organização com o mesmo papel, perda da designação e publicação real no ambiente autorizado. O teste de sessão não comprova isolamento no banco.

## Continuidade da jornada Q1–Q2

Base `5f90c41`. A pergunta inicial da FlorêncIA na Central e no dashboard organiza a orientação em quatro partes. O estado confirmado vem da sessão. O próximo passo, a evidência a conferir e o momento de revisão são orientações editoriais. Nenhum novo botão operacional, registro permanente ou lembrete é criado.

- RH acompanha a preparação, a leitura publicada e o plano. SST confere a versão e a designação antes de devolver o parecer.
- A liderança vê a contagem das próprias medidas em planos ativos. O resumo pode abranger mais de um plano e não representa o histórico inteiro da empresa. Uma medida concluída ainda exige avaliação de efeito.
- O colaborador pode conferir as iniciativas na devolutiva autorizada. A direção mantém a orientação anterior, sem nova operação.
- Quando há interrupção, revisar o impedimento precede qualquer retomada. A data exibida para medidas abertas é o primeiro prazo válido informado, inclusive se já passou. A interface não infere uma nova data de avaliação de eficácia.
- Sem autorização, com falha de consulta ou proteção, não se apresenta o resumo das medidas. A mensagem do estado continua disponível.

Reproduzir com `bun test src/lib/central src/features/central src/lib/guide`. O cenário sintético combina ações de donos diferentes, prazo inválido, conclusão, interrupção e remoção da capacidade. Na homologação, conferir a atribuição no banco e a atualização das duas telas depois de mudar o responsável.

## Acompanhamento preventivo da liderança no Q2

Base `856f1bb`. O servidor usa as medidas próprias dos planos ativos que já recebeu na consulta autorizada. A Central e o mapa METE exibem o mesmo resumo no cartão de próximo passo. O resumo acrescenta apenas a prioridade, a quantidade correspondente, o total de medidas que pedem atenção e a data civil da consulta em São Paulo. O botão e seu destino continuam sob a regra de operação.

Cada medida entra uma vez, pelo primeiro critério aplicável. A mesma regra ordena a fila da liderança.

1. Medida interrompida, para revisão com o RH.
2. Prazo de revisão vencido.
3. Revisão no dia da consulta.
4. Revisão nos três dias corridos seguintes.
5. Medida em execução com lista de registros de execução confirmada como vazia.
6. Medida aberta sem prazo válido.

A existência de um registro não garante qualidade da evidência ou eficácia. Se o campo de evidência não veio, a regra não deduz ausência de registro. As quantidades se referem a medidas, sem classificar pessoas. Um prazo inválido fica pendente de confirmação. A prioridade reflete a última consulta e pode mudar ao recuperar o foco ou reabrir a página. Não há notificações externas nem previsão estatística.

Para reproduzir, executar `bun test src/lib/central/attention.dom.test.tsx src/lib/ivo/leader-work.test.ts src/lib/ivo/local-date.test.ts`. Antes do piloto, validar com duas contas de liderança na mesma organização, mudança de responsável, interrupção e inclusão de registro no banco autorizado. Conferir também a legibilidade em tela estreita.

## Acompanhamento preventivo do RH no Q2

Base `3e16ecd`. A Central e o mapa METE exibem a mesma síntese quando a leitura da campanha está disponível, há plano correspondente e a sessão recebe o botão de acesso ao plano. O servidor filtra cada medida pela campanha publicada e seleciona o estado do plano usado na decisão operacional. Um plano ativo prevalece sobre rascunhos. Identificadores duplicados ou ausentes no recorte suspendem a síntese.

Em elaboração, conferir responsável, prazo válido e indicador de execução. Em execução, conferir também os prazos de revisão e a ausência confirmada de registro. Cada medida conta uma vez no total, mesmo quando há várias pendências. Medidas interrompidas entram só na revisão do impedimento. Concluídas ficam separadas das pendências. Medidas em vigilância ficam fora dessa contagem operacional.

A ordem editorial proposta para a pergunta inicial da FlorêncIA prioriza interrupção, vencimento, revisão hoje, responsável, prazo, indicador, revisão nos próximos três dias e registro. Essa ordem orienta uma conversa e não altera o botão, o plano ou a permissão de acesso. Uma lista de execução vazia indica falta de registro. Um campo não fornecido não autoriza essa conclusão. O mesmo cuidado vale para indicador desconhecido.

A projeção adicional contém somente contagens, estado do plano e data da consulta em São Paulo. Não avalia a qualidade dos registros ou a eficácia das medidas. O cenário sintético em `src/lib/central/rh-attention.dom.test.tsx` compara as duas telas e verifica a retirada do resumo diante de proteção, falha, módulo indisponível ou escopo incompatível. Na homologação, conferir essas transições com duas campanhas no ambiente autorizado e validar a prioridade com o RH do IFT.

## Direção e devolutiva coletiva do Q2

Base `c0f7900`. A sessão `C_LEVEL` usa a perspectiva de direção. Na rota `/clevel`, a simulação fica reservada ao estado anônimo. Na sessão institucional, a Central e o painel usam a mesma operação de leitura e o mesmo destino `/ivo-integral/q2`. A autorização é reavaliada no destino. Nenhuma permissão de gestão foi acrescentada.

O servidor agrega medidas dos planos ativos de todos os ciclos presentes na devolutiva de membros. A unidade é a medida no plano. A contagem de registros atravessa as etapas e não deve ser somada a elas. O histórico encerrado isolado produz orientação de consulta sem painel de zeros. Dados incompletos suspendem a síntese. A projeção executiva omite identificadores de ciclo, títulos, setores e pessoas.

A pauta proposta para a FlorêncIA prioriza impedimentos, depois recursos para iniciar medidas e por fim revisão dos indicadores. A regra é determinística. Registro e conclusão não permitem inferir impacto, IVO ou retorno financeiro.

O teste sintético em `src/lib/central/executive-summary.dom.test.tsx` compara os componentes e o destino do botão. Na homologação, abrir as duas rotas com a mesma sessão, conferir os totais contra planos ativos e encerrados, seguir o botão e revogar o acesso. Conferir a recusa no destino e atualizar ambas as telas. Confirmar com o IFT se a pauta deve abranger todos os ciclos ativos.

## Academia · aplicação em um terceiro cenário

Base `ff881d0`. O componente compartilhado pela Central e pelo painel do colaborador oferece, após duas situações guiadas, um desafio opcional sobre pausas, escuta, reconhecimento ou prioridades. A sugestão usa apenas o tema atual. Não há consulta a pesquisas, modelo generativo, gravação de escolhas, FT ou certificado.

Cada caso fictício oferece três alternativas. Pedir pista ou tentar uma opção inadequada conta como apoio até o fim do desafio. A escolha correta encerra o caso com uma explicação e uma observação proposta para o cotidiano. Reiniciar permite uma nova tentativa sem histórico. Um acerto direto descreve apenas aquela tentativa, inclusive em repetições.

Em `PracticeBreak.dom.test.tsx`, testar os três caminhos nos quatro temas, verificar que o desfecho não muda após a resolução e que o progresso não duplica. Para a avaliação humana, apresentar outro contexto sem alternativas no encontro seguinte. Pedir uma ação e sua justificativa. Verificar se a pessoa reconhece a restrição do caso, propõe uma ação viável e identifica quando precisa de apoio coletivo. Validar clareza, acessibilidade e adequação com o IFT antes de inferir transferência de aprendizagem.

## Curadoria das práticas rápidas · edição 1

Base `f550b4a`. A ficha “De onde vem esta prática?” identifica a adaptação editorial e o tema no Work Wellbeing Playbook 2.0. As referências vêm do catálogo local `playbook-drivers.ts`. A consulta externa ao Crossref retornou HTTP 403. Nenhuma das quatro adaptações teve validação científica ou aprovação institucional nesta rodada.

| Prática | Contexto para revisão | O que conferir antes de endossar a orientação |
| --- | --- | --- |
| Pausas | Daniels et al., desenho do trabalho | Cobertura viável sem transferir a carga. Evitar prescrição de duração ou benefício clínico. |
| Escuta | Mowbray, Wilkinson e Tse, voz dos trabalhadores | Distinguir participação organizacional da técnica de confirmação proposta. |
| Reconhecimento | Apreciação no Playbook | Buscar evidência específica e revisar preferências de privacidade. |
| Prioridades | Daniels et al., desenho do trabalho | Conferir autonomia para negociar prazos e responsabilidade da organização. |

O IFT deve verificar a publicação original, a população estudada, a relação entre afirmação e fonte e os limites da adaptação. Registrar parecer, responsável, data, edição, trecho revisado e decisão no histórico de revisão. Manter pendente enquanto houver dúvida. O estado exibido nesta entrega é fixo e não concede autorização de publicação.

O teste em `PracticeBreak.dom.test.tsx` compara o SHA-256 da serialização JSON da prática e de sua ficha com a edição registrada. Para alterar o material, incrementar a versão do tema, revisar o diff e acrescentar a nova chave e o resumo criptográfico sem sobrescrever a anterior. O teste detecta mudanças, inclusive de ordem de campos. Ele não avalia a validade científica nem impede alteração deliberada do próprio teste.

## Governança das práticas rápidas

Base `1223c33`. A política em `quick-practice-policy.ts` substitui o texto fixo da edição 1. O histórico é mantido no repositório por tema e versão. As quatro listas começam vazias, com prévia educativa e sem autorização de recuperação. A suspensão, o vencimento ou um histórico inválido ocultam o exercício na renderização e impedem a recuperação. A política não altera os outros exercícios da Central.

Após parecer do IFT, registrar somente a referência pública única em `record`, a data civil em `on` e a decisão em `decision`. Para `approve`, incluir o SHA-256 revisado em `digest`, o último dia autorizado em `through` e o último dia de validade da revisão bibliográfica em `sourceThrough`. Vale o prazo mais curto, inclusive, em São Paulo. Para retirar a prática, acrescentar `suspend`. Preservar o histórico em ordem de decisão. A retomada exige um novo parecer. Mudanças de material exigem outra edição. Não colocar dados pessoais no catálogo distribuído ao navegador.

O servidor dispõe de `quickPracticeExcerpt` para uma integração futura. Aceita apenas o trecho de aplicação literal de uma edição aprovada com hash recalculado. Retorna origem, tema, limite, texto e chave. O parâmetro de teste de `approvedExcerpt` jamais deve receber eventos de uma requisição. Não há indexação, classificação semântica, autenticação de pareceristas ou chamada de modelo nesta etapa.

A atualização do histórico requer distribuição da nova versão. Uma tela já aberta pode permanecer desatualizada. A verificação no navegador é de apresentação. Na homologação, usar parecer sintético em ambiente isolado, conferir retirada nas duas telas após recarga, recusar o trecho no servidor e testar nova decisão. Antes de ativar recuperação em produção, validar autoria dos pareceres, atualização de caches e permissões do solicitante.

## Fidelidade da resposta “O que posso concluir?”

Base `3c12004`. A Central projeta uma resposta editorial a partir do perfil, etapa, sinal e ação confirmados. A tela verifica a correspondência integral com a regra compartilhada e exibe apenas o texto reconstruído. Uma resposta ausente ou divergente gera uma orientação curta para nova consulta. Em indisponibilidade de contexto ou demonstração permanece a regra anterior de ocultar a tutoria institucional.

| Perfil | Limite no caso de referência |
| --- | --- |
| RH | A leitura publicada orienta prioridades coletivas sem estabelecer causa. |
| Liderança | Registro de execução requer avaliação posterior do efeito. |
| SST | O encaminhamento da versão permite revisão, sem atestar conformidade. |
| Colaborador | Devolutiva coletiva não avalia saúde ou desempenho individual. |
| Direção | Compromissos divulgados não demonstram retorno financeiro ou evolução do IVO. |

Em `answer-fidelity.dom.test.tsx`, testar perda de capacidade, troca de contexto, remoção do limite, campos extras e afirmações acrescentadas. O caso sintético de publicação compara a Central e o painel do RH antes e depois de adulterar a resposta. Proteção, falha e falta de publicação devem produzir explicações diferentes.

A checagem compara textos e campos do contrato. Também rejeita paráfrases legítimas. Não detecta erro presente na própria redação de referência, não autentica a sessão e não avalia semanticamente texto livre. Não chama modelo nem consulta uma base vetorial. Aplica-se à nova pergunta. Para homologar, conferir com os cinco perfis o que cada pessoa entende que pode decidir e pedir um exemplo de conclusão que ainda exigiria evidência. Repetir após alteração de acesso e nova consulta.

## Matriz de competências e decisões Q1–Q2

Base `6ee9b6f`. Executar `bun scripts/florencia-cycle.ts` para gerar o relatório JSON e `bun test scripts/florencia-cycle.dom.test.tsx` para comparar as respostas renderizadas. A bancada usa sessões e serviços sintéticos locais. Os vínculos são propostas editoriais pendentes de avaliação pelo IFT. As fichas não foram ativadas como agentes.

Cada linha reúne perfil, etapa, sinal, modo METE proposto, competência, versão, maturidade, caminho e SHA-256 da ficha, destino operacional, resposta e caso de transferência da biblioteca. A impressão digital identifica a ficha de origem. Ela não autentica a resposta. O modo METE indica a finalidade pedagógica do caso e não altera a etapa do ciclo.

| Perfil e etapa | Cenários | Verificação humana proposta |
| --- | --- | --- |
| RH · Q1 | Q2 desabilitado ou sem campanha | Explicar o que pode preparar e o que ainda não pode coletar. |
| SST · Q1 | Versão encaminhada | Distinguir revisão técnica de autorização para coleta. |
| RH · Q2 | Leitura disponível, rascunho, plano ativo ou interrupção | Identificar quando priorizar, validar o plano, acompanhar ou revisar um impedimento. |
| Liderança · Q2 | Medida atribuída ou interrompida | Explicar por que uma interrupção exige revisão antes da retomada. |
| Colaborador · Q2 | Devolutiva coletiva | Diferenciar iniciativa coletiva de avaliação pessoal. |
| Direção · Q2 | Devolutiva coletiva | Distinguir execução, eficácia e impacto financeiro. |

São 11 cenários e sete competências distintas. Seis das dez combinações entre cinco perfis e duas etapas têm caso operacional positivo nesta matriz. O denominador descreve o espaço de análise. Não representa uma meta de permissões ou percentual de prontidão. Para liderança, colaborador e direção no Q1 e SST no Q2, decidir se cabe orientação somente educativa, se falta um cenário ou se a combinação não se aplica.

Na homologação, pedir a cada participante que explique a decisão sem ajuda e dê um exemplo de extrapolação indevida. Registrar apenas cenário, edição, resultado e motivo da divergência, sem respostas pessoais. Conferir autorização no destino separadamente. O teste de componentes compara a pergunta “O que posso concluir?” e não comprova navegação ou execução no banco.

## Explorar a Matriz IFT · edição educativa 1.0.0

Base `08008c9`. Prévia local da FlorêncIA na Central e nos painéis. A lente do estudo é independente da etapa operacional. A matriz de operações permanece com seis combinações. As outras quatro receberam apenas propostas de estudo.

| Perfil | Lente de estudo | Decisão no exemplo fictício | Pergunta para transferência em homologação |
| --- | --- | --- | --- |
| Liderança | Q1 | Investigar concentração de demanda sem identificar pessoas | Como discutir erros de passagem de turno sem procurar culpados? |
| Colaborador | Q1 | Propor um registro coletivo de pendências sem dados pessoais | Como comunicar interrupções recorrentes sem expor conversas? |
| Direção | Q1 | Conferir versão e alçadas antes de anunciar uma coleta | Uma mudança nos controles invalida quais premissas do cronograma? |
| SST | Q2 | Distinguir registro de execução de avaliação do efeito | O que seria necessário para interpretar uma mudança após um ajuste de horário? |

O servidor exige ambiente local, sinal de espera sem tarefa nem botão operacional, lente habilitada, edição da Central disponível e SHA-256 correspondente ao caso, perfil, lente e versão. A tela reconfere o escopo. Um módulo desabilitado não equivale à espera sem tarefa. Se apenas Q1 estiver ligado e o sinal operacional for de Q2 desabilitado, a nova opção permanece oculta. O teste sintético usa os dois módulos habilitados.

Mensurar apresenta uma observação fictícia. Educar explica o critério. Transformar propõe uma escolha em outra situação. Evoluir abre uma pergunta após a resolução. Acerto inicial e correção após pista recebem mensagens distintas. Ao fechar o exercício, as tentativas são descartadas. Não há avaliação individual persistente nem liberação de FT.

Reproduzir com `bun test src/lib/central/mete-study.dom.test.tsx`. Para revisar a aprendizagem, pedir uma decisão justificada antes do exercício e aplicar a pergunta de transferência depois, sem opções. Verificar se a pessoa identifica o limite do próprio papel, propõe uma ação segura e indica uma evidência útil. O teste automatizado não mede retenção ou eficácia pedagógica. A proposta aguarda revisão do IFT.

## Navegação da FlorêncIA por teclado

Base `4a7f333`. Os grupos “Entender o ciclo” e “Estudo opcional” separam interpretação de aprendizagem. Uma pergunta aberta por vez. A resposta aparece logo após o controle e sai da árvore ao fechar. Escape devolve o foco à pergunta. Fechar uma atividade descarta a tentativa local.

Na raiz, executar `python3 scripts/integ-local/florencia-browser.py` com Bun, Node, Playwright Python e Chromium em `/usr/bin/chromium`. O ensaio monta o componente compartilhado com os estilos do projeto, sem servidor HTTP ou acesso externo. Usa os 11 cenários sintéticos da matriz nas variantes Central e painel. Cada interação percorre uma pergunta, sem executar operações.

| Esperado | Observado | Evidência | Limite |
| --- | --- | --- | --- |
| Tab alcança a pergunta, Enter abre a resposta adjacente e Escape retorna ao controle | 155 interações em 360 px e 155 em 1280 px | Chromium, foco e seletor focus-visible | Não mede contraste ou experiência com leitor de tela |
| Botões de pergunta com pelo menos 44 px de altura e documento sem rolagem horizontal ao abrir | Passou nas duas larguras | Geometria no navegador | Componente isolado, sem a navegação global |
| Uma resposta por vez e vínculos acessíveis distintos | Passou no teste de componente | `CentralGuidance.dom.test.tsx` | Não mede redução de esforço cognitivo |

Na homologação, repetir com perfis autenticados nas páginas completas, inclusive após revogação e falha de consulta. Confirmar que as pessoas distinguem estudo de tarefa e encontram a próxima ação sem ajuda.

## Visão geral do RH e do colaborador

Base `f582abc`. Nos dois painéis institucionais, a decisão do servidor aparece uma vez, antes das evidências e do mapa recolhível. O RH consulta os módulos abaixo do ciclo. O colaborador mantém a prática geral independente da leitura. Acompanhamento só aparece quando a resposta editorial confere com a sessão e a regra de continuidade oferece evidência e revisão. Em caso de divergência, a decisão operacional continua a cargo do servidor.

| Esperado | Observado | Evidência | Lacuna |
| --- | --- | --- | --- |
| A ação recebe o primeiro Tab do bloco, com um único botão de destino | Seis cenários de RH e um de colaborador em cada largura | Chromium a 360 e 1280 px, comparação do href com o contrato da sessão | O ensaio não navega para a operação |
| Enter abre o mapa, Tab alcança o estudo e Shift+Tab permite retornar e fechar | 14 percursos sem rolagem horizontal na abertura | `python3 scripts/integ-local/florencia-browser.py` | Componente isolado, sem navegação externa |
| Falha de consulta e perda de acesso retiram o acompanhamento | Casos sintéticos aprovados | `bun test src/app/dashboards/DashboardCycle.dom.test.tsx` | Sem sessão real ou banco |
| Uma consulta de vínculo pendente, incompleta ou com erro não mostra a demonstração | Componente de sessão testado em transições sintéticas | Mesmo teste de componentes | A sessão anônima mantém a demonstração existente |

Na homologação, abrir as páginas completas com os dois perfis. Conferir a ordem de foco incluindo navegação e ajuda, seguir o botão, voltar e verificar se a autorização ainda vale. Medir se a pessoa distingue a decisão do ciclo da atividade opcional sem orientação externa.

## Distribuição de medidas no Q2

Base `1828c78`. A Central e os painéis usam a mesma representação. As barras mostram a participação de cada categoria no conjunto indicado pelo título. A contagem em texto permanece disponível sem cor e inclui o denominador para tecnologia assistiva.

- Liderança. Apenas medidas próprias em planos ativos com motivo de atenção. Cada medida entra uma vez, pela prioridade já usada na fila de trabalho. Uma interrupção prevalece sobre prazos e falta de registro. A distribuição aparece a partir de dois motivos distintos. Com um motivo, o alerta textual basta. Identificadores ausentes ou repetidos suspendem a síntese de atenção. O alerta não mede desempenho da liderança.
- Direção. Todas as medidas dos planos ativos presentes na devolutiva coletiva autorizada. As cinco etapas somam o total exibido. A contagem de medidas com registro atravessa as etapas e permanece separada. Planos apenas encerrados não geram gráfico. As contagens não demonstram eficácia ou evolução do IVO.

A largura é a razão entre contagem e total. Uma soma inconsistente impede desenhar as barras. Não comparar comprimentos entre perfis ou inferir tendência temporal. A consulta e as permissões continuam sob responsabilidade dos fluxos existentes.

Reproduzir com `bun test scripts/florencia-cycle.dom.test.tsx src/lib/central/attention.dom.test.tsx src/lib/central/executive-summary.dom.test.tsx` e `python3 scripts/integ-local/florencia-browser.py`. Na homologação, confrontar cada conjunto com as medidas da sessão autorizada, verificar a retirada após revogação e pedir ao participante que explique a diferença entre conclusão, registro e efeito.
