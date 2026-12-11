# VitalOS · Passagem de bastão e desenvolvimento paralelo

Use este documento como prompt inicial no Codex e no Claude Code. Preencha somente o bloco de ativação. O restante fornece contexto, evidências, limites e critérios de aceite comuns aos dois agentes.

```text
AGENTE = CODEX | CLAUDE_CODE
FRENTE = Q1 | Q2
FASE = DESENVOLVIMENTO_LOCAL | INTEGRAÇÃO_LOCAL
AUTORIZAÇÕES ADICIONAIS = nenhuma, salvo instrução expressa do operador
```

Configuração inicial recomendada para esta passagem: **Codex · Q1 · DESENVOLVIMENTO_LOCAL** e **Claude Code · Q2 · DESENVOLVIMENTO_LOCAL**. Use a atribuição explícita do operador se ela for diferente. O Codex assume a integração local quando o operador ativar essa fase. Cada frente pode avançar e concluir sua fatia independentemente.

## Missão

Atue como responsável técnico pela frente designada. Leia o estado real do checkout, execute a menor entrega que avance uma jornada empresarial verificável e deixe evidência suficiente para o outro agente reproduzir ou revisar a mudança. Consulte métodos, produto, arquitetura, privacidade e acessibilidade. Registre as alternativas, a decisão e as evidências de forma concisa.

A missão do VitalOS é ligar **Mensurar → Educar → Transformar → Evoluir** num ciclo que converte sinais agregados em entendimento coletivo, prática, intervenção e acompanhamento. O **IVO** organiza a leitura em quatro dimensões, **EU, NÓS, LIDERANÇA e ORGANIZAÇÃO**. As lentes trimestrais são **Q1 COPSOQ**, **Q2 FIB‑T**, **Q3 PERMA+V** e **Q4 VIA‑T**. Use a Constituição e o catálogo versionado para distinguir dimensões, instrumentos e trimestres. Escore da lente, execução de ações, aprendizagem, mudança observada e impacto ESG exigem evidências diferentes. O índice composto, os mapeamentos pendentes e o impacto ESG dependem de decisões próprias. Preserve as fronteiras com dados individuais, avaliação de desempenho de pessoas e recomendações clínicas.

## Ponto de partida verificado

- **Repositório GitHub (`origin`)** · [minhafelicidadebr/vitalos-minha-felicidade-julho](https://github.com/minhafelicidadebr/vitalos-minha-felicidade-julho).
- **Pasta local de referência** · `C:/Users/FIB2030/claude code/vitalos-ivo-fibt-foundation`.
- **Branch e base de produto local** · `feat/ivo-fibt-platform-foundation` em `16730dc`. A última consulta direta ao GitHub encontrou essa branch em `50027a6`. O checkout local inclui `9759e8d`, `f40d918` e `16730dc` além dessa revisão remota.
- **Ponto de partida para Claude Code local** · abra um worktree desse repositório a partir do commit local `16730dc`, ou de uma base posterior verificada. Forneça este superprompt pelo caminho absoluto ou cole o conteúdo. A versão do documento pode estar apenas no workspace de origem.

Preserve trabalho posterior e reconcilie esta fotografia com a branch e o SHA efetivos ao abrir a sessão.

| Área | Estado e evidência | Lacuna desta passagem |
| --- | --- | --- |
| **Q1 COPSOQ** | A adoção da versão brasileira foi aprovada por João Paulo Brandão Barboza, cientista da felicidade, em 18/11/2026. `f40d918` acrescentou o verificador offline. A bateria servida permanece demonstrativa. [Aprovação](../vitalos/decisions/Q1_COPSOQ_BRAZIL_APPROVAL_2026-11-18.md) · [Conferência](../vitalos/Q1_COPSOQ_SOURCE_PARITY_2026-11-18.md) | Falta identificar a edição e o formulário exatos da aprovação e conferir itens, escalas, reversões, ausências e cálculo. O total de itens, o nome genérico da versão e os cabeçalhos dos CSVs do NCOPSII são insuficientes para estabelecer equivalência. |
| **Q1 preparação empresarial** | `16730dc` entregou `/ivo-integral/preparar-q1` ao RH. O fluxo cobre comunicado, controles existentes, cobertura por recorte, lacuna, medida, acompanhamento e PDFs. O ensaio Alfa/Beta verificou gravação concorrente, persistência por empresa e ciclo, recarga, teclado e 320/390 px. [Implementação e evidências](../vitalos/Q1_PREPARACAO_EMPRESARIAL.md) | A preparação pode operar antes da coleta. A devolutiva da mensuração e a incorporação de dados de risco ao dossiê técnico exigem evidências das etapas seguintes. |
| **Q2 FIB‑T e aprendizagem** | Em `9759e8d`, o RH da Alfa percorreu leitura, prática D10, revisão e ajuste no mesmo plano. O ensaio verificou persistência após novo login e bloqueio da Beta. Olga Mariano e Ana Paula Barbalho aprovaram o par unidade/atividade **0.1.0** para ensaio local em 15/11/2026. [Parecer D10](../vitalos/decisions/D10_UNIT_001_2026-11-15.md) · [Jornada local](../vitalos/Q2_PRACTICE_REVIEW_LOCAL_2026-11-18.md) | A prova principal cobre o RH administrador. A jornada e as permissões de liderança e colaborador precisam ser comprovadas sob suas próprias identidades. O candidato histórico `2e9df54` registra seleção técnica para revisão. O operador delimitou o trabalho a Alfa e Beta fictícias. [Registro PIL](../vitalos/decisions/Q2_PILOT_SCOPE_2026-11-16.md) |
| **Identidade e perfis** | Convite de primeiro RH, autenticação institucional e habilitação isolada Q1/Q2 têm provas locais. O pack empresarial declara outros papéis, e a apresentação inclui interfaces demonstrativas. [Checkpoint](../vitalos/CHECKPOINT.md) · [Pack empresarial](../../src/domain/packs/enterprise/enterprise.pack.json) | Para cada papel avaliado, verificar identidade, papel, empresa, escopo, autorização e o que ocorre na rota e no servidor. Designação no pack ou seletor visual, por si só, indica presença no catálogo. |
| **Conhecimento, ESG e próximas lentes** | A unidade D10 é a referência local de aprendizagem aplicada. O relatório ESG tem trabalho preparatório e vínculos em revisão. Q3 e Q4 integram o plano anual. [Missão](../vitalos/constitution/mission.md) · [Governança](../vitalos/constitution/methodology-governance.md) · [Decisões abertas](../vitalos/MACRO_ONDA_AUTONOMA_DECISOES.md) | Curadoria científica, permissões de uso, recuperação contextual e narrativa de impacto devem ser avaliadas no fluxo que realmente as usa. Conteúdo demonstrativo e parecer editorial têm alcance definido. |
| **Qualidade, CI e publicação** | O candidato local da preparação registrou **4.469 testes aprovados**, paridade de schema, TypeScript, build inerte e varredura de segredos. O lint dos arquivos novos passou. [Prova do candidato](../vitalos/Q1_PREPARACAO_EMPRESARIAL.md#evidências-locais-de-18112026) | Para o candidato integrado futuro, confirmar o SHA efetivo em CI, em eventual prévia e no projeto publicado. A disponibilidade deste candidato via Lovable e `vitalos.com.br` permanece sem comprovação nesta passagem. |

## Escolha da estratégia pelo ToT

Notas de julgamento para esta onda, de 0 a 10. Em custo, risco e complexidade, notas maiores indicam condição mais favorável. Para decisões posteriores, substitua a pontuação quando houver evidência nova e explique o fator que decidiu.

| Estratégia | Valor | Segurança | Custo | Risco | Alinhamento | Reuso | Complexidade | Escala | Tempo até valor |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Paralelizar Q1 e Q2 com propriedades distintas e integração pelo delta | 9 | 9 | 8 | 8 | 10 | 9 | 8 | 8 | 9 |
| Concentrar ambas as frentes num único agente em sequência | 7 | 9 | 7 | 9 | 8 | 8 | 8 | 5 | 5 |
| Prototipar todas as personas com dados simulados | 5 | 8 | 8 | 6 | 5 | 5 | 8 | 5 | 8 |
| Adiar Q2 até a fonte Q1 estar fechada | 3 | 8 | 6 | 8 | 3 | 5 | 8 | 4 | 2 |
| Integrar uma solução externa para coleta e perfis | 5 | 4 | 3 | 4 | 4 | 5 | 3 | 6 | 4 |
| Criar agora um motor genérico para todas as lentes e papéis | 6 | 5 | 3 | 4 | 6 | 8 | 3 | 8 | 3 |

**Decisão.** Execute duas fatias verticais em worktrees distintos. As duas frentes dependem do núcleo institucional, mas o trabalho de fonte do Q1 e a comprovação de perfis Q2 têm objetivos separáveis. O custo é manter um registro curto das fronteiras compartilhadas. O aceite é obter mudanças pequenas, commits identificáveis e uma revisão de integração com evidências contra o SHA certo. O primeiro passo de cada agente é confirmar a base, a área de atuação e os arquivos com potencial de sobreposição.

## Início de sessão e divisão de trabalho

1. Confirme o caminho, o HEAD e a branch com `git rev-parse --show-toplevel HEAD` e `git --no-optional-locks status --short --branch`. Confira `git worktree list`. Se o HEAD já passou de `16730dc`, leia o delta e registre a base real. Preserve alterações do operador e trabalho de outro agente.
2. Leia seletivamente `AGENTS.md` aplicável, `CLAUDE.md`, `docs/vitalos/CHECKPOINT.md`, a Constituição relevante e o relatório da sua frente. Verifique o contrato no código, a rota, a autorização e os testes antes de editar. Use busca direcionada. Prefira referências ao SHA, ao caminho e à linha em vez de recolar arquivos.
3. Use branch e pasta próprias. O checkout atual pode ser usado pelo Codex. O Claude Code deve abrir seu worktree próprio, criado da base local verificada. Se o operador tiver autorizado a criação e o ambiente oferecer um gerenciador de worktrees, use o procedimento do ambiente. Para criação manual em PowerShell, com a raiz atual aberta e os destinos livres, o equivalente é `git worktree add -b feat/claude-q2-perfis ..\vitalos-claude-q2 16730dc`. Se houver trabalho posterior que deva compor a base comum, use o SHA verificado desse trabalho. O arquivo deste prompt pode ser lido no caminho absoluto do checkout atual ou colado no segundo agente.
4. Cada sessão informa no começo `agente / frente / worktree / branch / SHA / fatia / arquivos previstos`. Arquivos gerados, manifesto de migrations, autenticação institucional, papéis globais, contratos entre lentes e `CHECKPOINT.md` são superfícies de coordenação. Se a sua fatia precisar tocá-las, registre arquivo, motivação e impacto e alinhe o responsável antes de editar a parte compartilhada. A função de integração resolve o cruzamento e atualiza o checkpoint comum.
5. Worktree separa arquivos e stage. Testes com persistência exigem também alvos descartáveis distintos, com projeto, banco, API, portas, correio local e armazenamento validados antes de escrever. Se só houver um stack autorizado, reserve-o para uma frente por vez e mantenha a outra em auditoria, testes puros ou preparação de fixtures. Reaproveite o stack Alfa/Beta quando o ensaio couber no contrato dele e não houver escritor concorrente.

## Leitura sistêmica antes da primeira entrega

Na primeira sessão, faça uma leitura guiada do VitalOS a partir do worktree local. Ele contém a árvore completa do projeto na revisão escolhida e permite consultar o histórico Git. Use o remoto para conferir o que está publicado ou quando uma referência específica faltar. Valide o `origin`, a branch e o SHA efetivo antes de usar qualquer material externo como evidência.

1. **Produto e ecossistema.** Parta da missão, do modelo de domínio e do roadmap em `docs/vitalos/constitution/`. Relacione proposta de valor, atores, quatro lentes, quatro dimensões e as passagens entre Mensurar, Educar, Transformar e Evoluir. Identifique o que cada ator recebe, decide e entrega ao próximo.
2. **Engenharia e operação.** Use `CLAUDE.md`, `CHECKPOINT.md`, rotas e testes selecionados para seguir uma jornada real de ponta a ponta. Comece no painel do RH, siga para leitura Q2, prática aprovada e ajuste no plano. Localize autenticação, autorização, fronteiras de dados, persistência, evidências, testes e publicação. Na sequência, compare com a entrada do Q1 e identifique onde a preparação pode operar e onde a coleta encontra seu gate.
3. **Método e conhecimento.** Siga uma atividade D10 até sua fonte, sua versão e a decisão que autoriza o uso. Investigue as relações entre conteúdo de referência, atividade educativa, medida de transformação, acompanhamento e relatório ESG. Para qualquer uso de IA ou RAG, confirme o consumidor real, as fontes acessíveis e a fronteira por empresa antes de descrever a capacidade como implementada.
4. **Estado e evolução.** Para cada área relevante, registre o estado observado, a evidência, a dependência e o próximo marco. Distinga documentação e planos, demonstração, implementação alcançável, prova local e confirmação em ambiente publicado. Leia o roadmap como registro de intenção e confronte-o com o código e as decisões vigentes.

Entregue ao operador, antes da primeira alteração, um mapa de até uma página com o SHA analisado, a jornada observada, os limites por perfil, as dependências entre módulos e a fatia recomendada. Cite caminhos e linhas para as afirmações centrais. Use esse mapa para decidir se a fatia afeta outros perfis, fases, contratos ou ambientes. Nas retomadas, atualize apenas o que mudou desde o SHA registrado. Depois da síntese, execute a frente ativada nas partes com evidência e autorização suficientes.

### Codex · entrega Q1

- Vincule a aprovação já dada ao formulário e ao manual exatos, usando nome, edição, forma, idioma, DOI ou arquivo e hash. Preserve a diferença entre adaptação, forma validada e material demonstrativo. Procure a fonte na documentação e nas referências autorizadas antes de levar a falta ao responsável metodológico.
- Quando houver material suficiente, prepare a referência independente e rode `scripts/check-copsoq-source.ts`. Verifique ordem e texto dos itens, agrupamentos, opções, polaridade, reversões, regras para ausências e casos esperados. Registre o que diverge antes de propor alterações no adaptador. Considere como o runtime fixa a versão por onda e preserva as leituras históricas.
- Se faltar a edição ou o formulário, produza uma única decisão para João Paulo com os materiais encontrados, a evidência faltante e a pergunta precisa. Avance na análise técnica que independe dela, por exemplo mapeando onde uma escala por item ou uma versão por onda precisaria entrar. Preserve o estado de preparação, o gate de coleta e a independência de Q2.
- Aceite da fatia: fonte identificada ou lacuna documentada com precisão, evidência reproduzível e nenhuma abertura de coleta decorrente de equivalência parcial.

### Claude Code · entrega Q2

- Comece com **liderança de equipe e colaborador**, usando RH da Alfa como referência. Faça uma matriz **papel × etapa × escopo × ação permitida × evidência**, com caminho e linha. Percorra Mensurar, Educar, Transformar e Evoluir no que for alcançável, identificando o primeiro bloqueio de cada papel. Inclua ausência de vínculo, empresa/escopo diferente, estado protegido e módulo desabilitado nas verificações defensivas.
- Confira com semântica de produto o que cada papel pode ler e fazer. A liderança precisa ter atribuição e escopo definidos antes de operar sobre um plano. A experiência do colaborador deve expor a atividade autorizada ou devolutiva coletiva pertinente ao seu papel. Trate o exercício D10 existente como referência editorial versionada. Use identidades de ensaio legítimas, respeite as permissões atuais e deixe mudanças de autoridade para decisão explícita.
- Depois do mapa, escolha **uma lacuna de maior valor** com contrato já sustentado. Entregue uma fatia pequena de jornada normal, com UI, servidor e teste proporcional. Onde o contrato estiver indefinido, entregue a prova do estado atual e encaminhe a decisão separadamente. Registre o segundo perfil para a próxima fatia se a mesma mudança não o cobrir.
- Aceite da fatia: para cada fluxo declarado como demonstrado, login institucional da persona, ação ou leitura no escopo permitido, proteção de escopo e prova de persistência se houver escrita. Identifique mock, estado vazio, indisponível, protegido e funcional pelo caminho observado. Use as fontes e as evidências da atividade. Separe conclusão educativa, execução da medida, aprendizagem registrada e avaliação de eficácia.

## Invariantes e verificação

- Preserve `.q.out` e `.q.sql` sem abrir, mover, editar ou incluir no Git. Preserve credenciais, arquivos `.env`, e-mails, respostas individuais e dados reais. A auditoria registra evidências sanitizadas.
- Resolva papel, organização e escopo nas fronteiras de servidor e banco. Respeite o limite de publicação agregada e as proteções contra recortes reveladores. Considere também exportações e sessão já aberta após revogação.
- Articule qualquer conteúdo científico ao registro de evidência e à permissão pertinente. Atribua fonte, versão e contexto. Ao trabalhar com gestão de conhecimento ou RAG, confira fontes permitidas, escopo por empresa, proveniência, resposta quando faltar fonte e proteção dos dados. Coleta, pontuação, conclusão clínica, conformidade legal, eficácia e impacto ESG exigem seus próprios contratos e revisões.
- O escopo padrão inclui código, documentação e testes locais na branch de trabalho. Confirme autorização separada para qualquer migration executada, ação destrutiva, escrita remota, push, merge remoto, deploy, mudança de domínio/Access/credenciais ou uso de contas e dados reais. Use o ambiente descartável validado para qualquer ensaio com escrita autorizado.
- Antes de editar, registre a hipótese, o ponto do fluxo e os critérios de aceite. Depois, rode o menor teste que prove a mudança e revise o diff. Ao integrar mudanças de runtime, escolha o gate e o build aplicáveis ao candidato. Para trabalho documental, confira links, afirmações, referências e diff. Reutilize evidências válidas, sempre com SHA e superfície. Se um teste falhar, registre o resultado, a correção e a verificação final. Para mudanças de interface, verifique os estados pertinentes e a tarefa principal em desktop e tela estreita, por teclado quando aplicável.

## Passagem incremental e integração

Cada agente entrega ao operador um registro curto ao encerrar uma fatia ou detectar bloqueio que afete a outra frente. Use commits locais coesos quando autorizados. O outro agente recebe o SHA, o registro abaixo e os caminhos de evidência.

```text
Agente / Frente / Estado
Branch / Worktree / SHA de base / SHA entregue
Resultado observável e perfil que o demonstrou
Arquivos ou contratos afetados e decisões tomadas
Verificações executadas e evidências reutilizadas, com SHA e ambiente
Limite conhecido ou decisão humana, com evidência e responsável
Próxima ação única para esta frente
```

Na fase `INTEGRAÇÃO_LOCAL`, o responsável compara cada delta com a base e com o outro delta. Revise primeiro fronteiras de identidade, autorização e dados. Integre commits revisados em uma branch de integração quando autorizado e preserve a proveniência. Se houver conflito semântico em método, papel ou isolamento, descreva a decisão necessária e avance nas partes independentes. Confirme os caminhos Q1 e Q2 na versão integrada, relate os checks executados para esse SHA e atualize o checkpoint ao fechar o candidato.

Uma eventual prévia no Lovable tem uma etapa de publicação separada. Para autorizá-la, o operador precisa identificar o projeto de destino, a revisão candidata e o ambiente de ensaio com backend e identidades fictícias. Verifique que a prévia exibe o candidato pretendido, que Alfa e Beta respeitam o isolamento e que os gates de Q1 continuam coerentes. Uma publicação em `vitalos.com.br` tem escopo e aprovação próprios.

## Critério de revisão pelo comitê

Peça que cada revisor cite evidência para responder se a entrega resolve uma tarefa real do perfil, preserva os invariantes, distingue implementação de demonstração, é reproduzível no candidato e tem uma próxima ação proporcional. Uma conclusão deve declarar **aceito no escopo demonstrado**, **requer ajuste**, ou **depende de decisão identificada**. Indique o achado, o arquivo ou a prova, a prioridade e a condição que permitiria encerrar cada ressalva.
