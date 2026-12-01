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

## Ocorrência
Um `bun run dev` no worktree carregou o `.env` do projeto, que aponta para o Supabase de produção. O servidor foi parado em seguida; a rede do navegador não registrou nenhuma requisição ao projeto de produção. A prova seguiu só na pilha descartável (`bun --no-env-file scripts/integ-local/app.ts`).

## Resultado de aprendizagem × efeito organizacional
Concluir, acertar a revisão ou montar um plano é evidência de prática no exercício. Aplicar o acordo no trabalho e avaliar efeito são fatos distintos e exigem avaliação própria.

## Backlog
Museu de Ilusões (devolutivas), Harvard 85 Anos (relações e escuta), Esteira Hedônica (Q5), Fórmula 50/40/10 (versões de hipótese), Contágio em Três Graus (associação × causalidade), Atlas Somático (eletivo, com alternativa textual). Também: persistência institucional do progresso, sinal agregado real no contrato, oferta familiar dos cursos do Instituto (catálogo e elegibilidade a confirmar).
