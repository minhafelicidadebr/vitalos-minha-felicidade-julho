# Academia Viva · Ciência em prática (piloto local, 30/11/2026)

Branch `feat/academia-ciencia-em-pratica`, base `6fce2ac` (`feat/empresarial-onda0-claude`, PR #86 em rascunho). Piloto local com casos fictícios; nada publicado.

## Pré-voo (o que já existia na base)
| Recurso | Onde | Uso no piloto |
| --- | --- | --- |
| Casos Q1–Q5, diálogo de fonte com X/Escape/foco | `src/app/academia/Q2LearningCase.tsx` | padrão replicado em `StudyParts.tsx` |
| Papel efetivo → perfil do caso | `src/app/academia/effective-lab-role.ts` | perfil inicial dos estudos |
| Sessão institucional × demonstração | `engine/rbac/rbac.ts` (`resolveRoleContext`), `useRealOrgSession` | escopo do progresso |
| Imagens editoriais | `src/assets/academia-lab-q1.webp`, `-q2.webp` | aberturas do Radar e do Se–Então |
| Recomendação explicável da Bem-Estar TV | só em `feat/bem-estar-tv` | **não** importada; curadoria própria pequena |

## Decisões
- Ramo executado: dois estudos integrados aos fluxos existentes (9/10), com dados fictícios explícitos.
- Motor genérico: não criado. Só as peças que os dois estudos usaram igual (abertura, "Por que isso importa?", janela de evidência, escolhas com devolutiva) viraram componentes compartilhados.
- Rota própria `/academia/ciencia` (arquivo `academia_.ciencia.tsx`, fora do layout da Academia) com `estudo`, `modo`, `tema` na URL; bloco compacto dentro de `/academia` (pack empresarial) e link na visão do colaborador institucional.
- Fontes primárias conferidas no Crossref: Killingsworth & Gilbert (2010, Science, 10.1126/science.1192439); Gollwitzer & Sheeran (2006, Advances in Experimental Social Psychology, 10.1016/S0065-2601(06)38002-1). O `evidence-registry` (congelado) não foi alterado.
- Afirmações reduzidas ao que as fontes sustentam; ligação com interrupções no trabalho e com acordos de equipe rotulada como **hipótese pedagógica**; WOOP citado como inspiração da adaptação didática, sem fonte própria nesta fase.

## Registro editorial (`src/domain/academia/ciencia-em-pratica.ts`)
ID estável, versão, competência, público, etapa Q, tema, fontes (investigou, observou, limite, verificação), afirmações sustentadas, hipóteses, limitações, adaptação, próxima prática. Pronto para recuperação futura; RAG e geração só com fontes autorizadas e testes de recuperação.

## Progresso e "Meu aprendizado" (`src/engine/learning/study-progress.ts`)
- Ação principal: revisão disponível → atividade iniciada → prática a revisitar → sugestão inicial; desempate pela ordem do catálogo.
- Chave `vitalos:academia:ciencia:v1:<escopo>`; escopo = `u:<conta>:<papel>` (sessão) ou `demo:<papel>`. Nada é lido enquanto a sessão carrega.
- Registro de outra versão → "versão anterior", recomeça; malformado → "incompleto ou corrompido", recomeça; ids fora do catálogo descartados; armazenamento indisponível → aviso e progresso só em memória. "Salvo neste navegador" sempre visível.
- Revisão de transferência agendada para 1 dia; "Fazer a revisão agora" permite antecipar.

## Contrato com mensuração (demonstrado só com dados sintéticos, em teste)
`origem autorizada → tema → competência → atividade → justificativa → revisão` (`recommendFromSignal`). Só usa o sinal quando publicável, com vínculo verificável e elegível ao papel; senão devolve sugestão editorial identificada e convida a explorar. A nota diz que a recomendação é educacional e não prevê efeito.

## Prova (pilha local descartável, contas sintéticas)
| Papel | Largura | O que foi visto |
| --- | --- | --- |
| Colaborador | 1024 | Entrada na Academia → Radar completo; "Por que isso importa?" (Escape, foco volta ao botão); recarregar na etapa 1 retoma a escolha; teclado nas opções de cenário; janela de evidência (X); ação fora do papel bloqueia concluir; volta com foco no cartão; revisão antecipada com decisão inadequada → "Revisitar a prática"; registro corrompido → aviso e recomeço |
| Liderança | 375 | Progresso separado do colaborador; tema "Tirar uma prioridade do papel" → recomendação com motivo; Se–Então com obstáculo de outra instância → orientação de escalada bloqueia; ação corrigida → plano completo e concluído; sem rolagem horizontal |
| SST | 320 | Radar abre na perspectiva SST; trocar para RH só muda o exercício; RH "treinamento antes de investigar" → "Investigue primeiro no Q1"; sem rolagem horizontal |
| SST | 768 | Hub com "Retomar de onde parou · etapa 4 de 4" |

Só por teste: armazenamento indisponível, registro de versão antiga, contrato de sinal autorizado, devolutiva oculta antes da resposta, plano genérico, revisão de transferência do Se–Então.
Não verificado: tema claro, leitor de tela real, movimento reduzido, visitante de demonstração (portão de senha), visão do colaborador com o novo link (código, sem navegador).

## Conferência científica das fontes (30/11/2026, 2ª rodada)
| Fonte | O que foi conferido | Estado da ficha |
| --- | --- | --- |
| Killingsworth & Gilbert (2010) | Metadados (Crossref) e **resumo** (Europe PMC). Afirmações reescritas para o que o resumo diz: pensar no que não está acontecendo foi quase tão frequente quanto pensar no que estava, e isso esteve tipicamente associado a se sentir pior. Texto completo não lido | Conferida (resumo) |
| Gollwitzer & Sheeran (2006) | Só metadados (Crossref). Resumo não existe no Crossref, no Europe PMC nem no OpenAlex, e a página do editor responde 403 | **Pendente**: a ficha não afirma direção nem tamanho de efeito e mostra o aviso "Ficha pendente de conferência científica". Aprovar exige ler o resumo ou o texto com acesso |
WOOP segue como inspiração da adaptação didática, sem fonte própria nesta fase. O campo `abstractChecked` por fonte e um teste impedem que uma ficha sem resumo conferido afirme efeito.

## Elos com o ciclo e visão do colaborador
Cada estudo aponta para a etapa de origem: o guia por perspectiva do exercício e, pelo papel REAL da sessão, a preparação do Q1 (RH e SST) ou as ações do ciclo (RH e liderança). A visão do colaborador institucional traz o cartão Meu aprendizado com a ação principal.

## Acessibilidade (jornada automatizada, `bun run e2e:integ`)
Teclado (Tab até o CTA, foco visível em todo controle do bloco, Enter abre a etapa), tema claro e escuro, movimento reduzido e contraste AA calculado na página, só nos blocos do piloto. A jornada revelou dois defeitos do shell, corrigidos em commit próprio na branch `chore/assertividade-dev-ci-e2e` para revisão do Lovable: o tema claro se perdia ao recarregar (duas instâncias do seletor sobrescreviam a preferência) e o movimento reduzido do sistema só valia na primeira visita. Leitor de tela real não foi verificado.

## Ocorrência
Um `bun run dev` no worktree carregou o `.env` do projeto, que aponta para o Supabase de produção. O servidor foi parado em seguida; a rede do navegador não registrou nenhuma requisição ao projeto de produção. A prova seguiu só na pilha descartável (`bun --no-env-file scripts/integ-local/app.ts`).

## Resultado de aprendizagem × efeito organizacional
Concluir, acertar a revisão ou montar um plano é evidência de prática no exercício. Aplicar o acordo no trabalho e avaliar efeito são fatos distintos e exigem avaliação própria.

## Backlog
Museu de Ilusões (devolutivas), Harvard 85 Anos (relações e escuta), Esteira Hedônica (Q5), Fórmula 50/40/10 (versões de hipótese), Contágio em Três Graus (associação × causalidade), Atlas Somático (eletivo, com alternativa textual). Também: persistência institucional do progresso, sinal agregado real no contrato, oferta familiar dos cursos do Instituto (catálogo e elegibilidade a confirmar).
