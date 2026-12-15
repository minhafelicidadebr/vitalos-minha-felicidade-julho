# Inventário da divergência da `codex/aft-onda53` (PR #90) — 15/12/2026

Auditoria só de leitura. Nenhuma branch foi apagada, reescrita ou mesclada. O PR #90 e a `codex/aft-onda53` continuam intactos.

## 1. SHAs confirmados (`git fetch` de 15/12/2026)

| Referência | SHA | Estado |
| --- | --- | --- |
| `main` | `68a5b63fc655c4f3538adafe9067f62741f0a681` | merge do PR #89 (ECC), 12/12 |
| PR #91 · `claude/aft-curadoria` | `4a64fe676c7b6606fc5be390ba6006e0dcab21f4` | rascunho, aberto, sem conflito; 9 commits sobre a `main`, que não tem nada que falte ao PR 91 |
| PR #90 · `codex/aft-onda53` | `7a3d0866c105c052165720c38ae9b29000066735` | aberto e preservado |
| Base comum `main` × `aft-onda53` | `78ed5d5` | 27/11/2026 |

## 2. De onde vêm os 183 commits

- São 179 commits comuns e 4 merges.
- Patch-equivalentes já na `main`: **0** (`git cherry`). A `main` não recebeu nada desta linha.
- Também estão na linha da candidata de 16/12 (`claude/mvp-demo-2026-12-15`): **172 de 179**.
- Só na `codex/aft-onda53`: **7**, todos da AFT, e os 7 têm correspondente no PR #91.
- **Conclusão:** nenhuma funcionalidade existe apenas na branch anterior.
  - A AFT está inteira no PR #91.
  - O resto chega à `main` pela linha da candidata ou, no caso do Grupo B, depende de migration autorizada.

## 3. Inventário por funcionalidade

Situações usadas: na `main` · no PR 91 · só na branch anterior · em outra branch · substituída · dependente de integração · obsoleta.

| Funcionalidade | Commits | Período | Situação |
| --- | ---: | --- | --- |
| Empresarial: papel efetivo, acesso e painéis | 32 | 11-27–12-08 | **Em outra branch** (linha da candidata e `feat/empresarial-*`). Entra na `main` com a linha da candidata (PR 92). |
| E2E, CI e processo | 17 | 11-28–12-02 | **Em outra branch** (linha da candidata, `chore/assertividade-dev-ci-e2e` e outras). Entra na `main` com essa linha. |
| Convites: cancelar e reenviar | 14 | 11-28–12-01 | **Dependente de integração, com migration** (Grupo B). A migration `20261128120000_member_invite_revoke_reissue.sql` só existe nesta linha. A candidata de 16/12 reverteu `347f6e0` e `7b274c8` para ficar sem migration. Entra só com autorização própria. |
| IVO, evidência e Q3/Q4 | 11 | 11-28–12-14 | **Em outra branch** (linha da candidata). O Q3/Q4 também está em `feat/q3-q4-mensuracao-continuidade`, cuja migration de criação atômica espera autorização. |
| Academia: Q2, Ciência em prática, práticas e Mapa de Descobertas | 50 | 11-29–12-14 | **Em outra branch** (linha da candidata: `codex/evidencias-transversais`, `claude/mvp-demo-2026-12-15`). Entra na `main` com o PR 92. |
| Central IFT, METE e jornadas por perfil | 27 | 12-01–12-14 | **Em outra branch** (linha da candidata). Entra na `main` com o PR 92. A Central pede conta institucional. |
| Docs e testes do candidato de 02/12 | 2 | 12-02–12-02 | **Registro histórico** do candidato integrado de 02/12. Está na linha da candidata. Sem efeito no produto; candidato a **obsoleto**. |
| Criação atômica de onda | 1 | 12-08–12-08 | **Dependente de integração, com migration** (Grupo B). Usa `20261209120000_wave_creation_atomic_idempotent.sql`. A candidata reverteu `a8203fe`. |
| Skills ECC | 1 | 12-12–12-12 | **Provavelmente substituído** pela integração ECC já na `main` (PR #89). Conferir na integração. |
| FlorêncIA: tutoria, biblioteca e competências | 16 | 12-12–12-14 | **Em outra branch** (linha da candidata). Entra na `main` com o PR 92. |
| AFT · curadoria | 8 | 12-14–12-14 | **No PR 91.** Os 8 commits têm correspondente no PR 91: 6 idênticos em conteúdo e 2 adaptados (`008e00f`→`b60f847`; `7a3d086`→`94b3953`+`4a64fe6`). O `7a3d086` está **substituído**: a migration dele tinha a ambiguidade de `result` em `aft_commit`, corrigida no PR 91. |
| **Total** | **179** | | |

## 4. O que isso muda na continuidade da AFT

1. O PR #91 é a fonte da AFT. Não é preciso trazer nada da `codex/aft-onda53`.
2. O PR #90 pode ser fechado sem merge quando a fundadora quiser. Fechar não apaga a branch; isso fica a critério dela (AFT §9).
3. O PR #91 não depende das 171 mudanças da linha da candidata. A ordem entre o PR 91 e o PR 92 é livre, mas os dois mexem em `src/app/dashboards/colaborador` e `rh`: quem mesclar depois precisa resolver esse conflito.
4. A migration da AFT (`20261215120000_aft_curation.sql`) é a única migration do PR #91.

## Apêndice · todos os commits por funcionalidade

Coluna "linha": `demo` quando o commit está na candidata de 16/12; `—` quando está só na `codex/aft-onda53`.

### Empresarial: papel efetivo, acesso e painéis (32)

| Commit | Data | Assunto | Linha |
| --- | --- | --- | --- |
| `968c63c` | 2026-11-27 | feat(empresarial): conecta o painel RH à preparação Q1 | demo |
| `bf81e4f` | 2026-11-28 | feat(empresarial): curadoria da Academia segue o papel institucional | demo |
| `fd53b2c` | 2026-11-28 | fix(acesso): guarda de rota e revisão do Culture Lab seguem o papel da conta | demo |
| `66661c5` | 2026-11-28 | fix(empresarial): sessão pendente recebe a visão mais restrita nas telas de leitura | demo |
| `e1a3b1a` | 2026-11-28 | fix(empresarial): ondas, economia viva e ajuda contextual usam o papel efetivo | demo |
| `87628e8` | 2026-11-28 | test(rbac): trava os leitores diretos da persona; matriz atualiza 0.3b e D-06 | demo |
| `593ad53` | 2026-11-28 | docs(empresarial): registra gate completo verde na matriz de prontidao | demo |
| `d1da3fe` | 2026-11-28 | fix(ajuda): ícones de ajuda restantes usam o papel efetivo da sessão (0.3c) | demo |
| `0ce0c2e` | 2026-11-28 | test(empresarial): prova local 0.3b/1.1 na pilha descartavel e jornada Q1 RH+SST | demo |
| `3fd4e0d` | 2026-11-28 | feat(rbac): politica de rota derivada do pack e nota ao Lovable (0.3b) | demo |
| `51b9182` | 2026-11-28 | docs(empresarial): evidencia de teste para o motivo da pendencia COPSOQ no Q1 | demo |
| `aeff64f` | 2026-11-29 | feat(q5,rbac): contrato de evidencias do Q5, texto de bloqueio para conta real e matriz | demo |
| `261fd92` | 2026-11-29 | docs(empresarial): matriz e retomada da 2a onda de 29/11 (servidor de /ondas, identidade do aceite, Lovable) | demo |
| `0382e9c` | 2026-11-29 | docs(empresarial): matriz da 3a onda de 29/11 (jornada por perfil, Q5, Academia) | demo |
| `bc301a9` | 2026-11-29 | feat(lider): visao de trabalho real para conta institucional, sem dados de demonstracao | demo |
| `ea16037` | 2026-11-30 | feat(acesso): aviso de fronteira de papel com volta ao painel proprio e recusa da lideranca sem texto de FIB-T | demo |
| `9d63cb8` | 2026-11-30 | docs(empresarial): matriz da 4a onda de 30/11 (lideranca, menu, Q5, Academia) | demo |
| `8d74255` | 2026-11-30 | feat(nav): propoe o item Sintese do ciclo no pack, em NAV_ROUTES e no grupo Agir | demo |
| `519c3ae` | 2026-11-30 | feat(lider): mostra o proximo passo antes do texto de responsabilidade | demo |
| `6fce2ac` | 2026-11-30 | docs(empresarial): matriz da 5a onda de 30/11 (jornada por papel, menu Q5, delta Academia, encaixe Bem-Estar TV) | demo |
| `51e99c2` | 2026-11-30 | fix(a11y): tema claro persiste com mais de um seletor e movimento reduzido do sistema sempre vale | demo |
| `a770874` | 2026-12-01 | fix(acesso): login pousa na casa do papel empresarial, nao em /colaborador | demo |
| `6d2ff04` | 2026-12-01 | feat(devolutiva): a equipe recebe o que foi observado e o que ainda precisa ser avaliado (estende a C2) | demo |
| `05ab863` | 2026-12-01 | feat(visao-geral): mapa Mensurar, Educar, Transformar e Evoluir com a proxima tarefa por papel | demo |
| `83fe45a` | 2026-12-01 | fix(sst): atalho para a revisão técnica do Q1 e retorno à casa do papel | demo |
| `ff8e779` | 2026-12-01 | test(auth): esperar o foco e o status por condição em vez de tempo fixo | demo |
| `b9e5d21` | 2026-12-04 | test(integ): library path, member invites by role and Q5 cycle review journeys | demo |
| `d05006b` | 2026-12-04 | test(integ): type the cycle journey status rows | demo |
| `3ed2abf` | 2026-12-04 | test(integ): removal keeps only the first admin when Gama has invited members | demo |
| `bf53a2e` | 2026-12-04 | docs(piloto): reproducible pilot route, Academia to Agir handoff and round record | demo |
| `f129f82` | 2026-12-08 | test(integ): Q3/Q4 journey on the disposable stack with server-only rehearsal | demo |
| `ad8f6ed` | 2026-12-08 | docs(piloto): Q3/Q4 round results by layer and pending human decisions | demo |

### E2E, CI e processo (17)

| Commit | Data | Assunto | Linha |
| --- | --- | --- | --- |
| `6e9c8aa` | 2026-11-28 | docs(handoff): passagem de bastão da Onda 0 empresarial para o Claude Code | demo |
| `bf997a2` | 2026-11-30 | chore(dev,ci): preview so por caminho guardado e gate em PR de qualquer base | demo |
| `01aeb0b` | 2026-11-30 | test(e2e): jornadas de navegador repetiveis contra a pilha descartavel | demo |
| `ce773fa` | 2026-11-30 | test(e2e): elos com o ciclo, cartao do colaborador e acessibilidade (teclado, tema, movimento, contraste AA) | demo |
| `d538bc3` | 2026-12-01 | docs(processo): runbook de homologacao D-04, modelo de PR com checklist e ADR-006 | demo |
| `78366a5` | 2026-12-01 | test(e2e): orquestrador unico das provas locais (e2e:integ:full) | demo |
| `2998c67` | 2026-12-01 | chore(migrations): regrava o manifesto apos a correcao local da 20261128120000 | demo |
| `6082151` | 2026-12-01 | test(e2e): colaborador recebe a devolutiva coletiva C2; docs: corrige a lacuna da devolutiva | demo |
| `466fd65` | 2026-12-01 | test(e2e): jornada do colaborador no Q2 e verificações de SST, Beta e operador no navegador | demo |
| `07bd7fc` | 2026-12-01 | test(e2e): link revogado e expirado, remoção ordenada da organização de teste e resíduos | demo |
| `b82984c` | 2026-12-01 | test(e2e): aposentadoria da organização de teste e limite das contas do primeiro administrador | demo |
| `b9b44c5` | 2026-12-01 | test(e2e): marcação por nome e reutilização da organização aposentada | demo |
| `f1f73d2` | 2026-12-01 | fix(e2e): encerrar a árvore do Edge e não falhar na limpeza do perfil temporário | demo |
| `b0357ea` | 2026-12-01 | fix(e2e): encerrar o Edge só pelo perfil temporário vitalos-* da execução, com validação de caminho | demo |
| `63b5803` | 2026-12-01 | fix(e2e): repetir a definição de senhas enquanto o Postgres reinicia na inicialização | demo |
| `b04cad9` | 2026-12-01 | fix(e2e): esperar o vínculo do SST resolvido antes de conferir o retorno da preparação do Q1 | demo |
| `00612f6` | 2026-12-02 | test(e2e): isolamento da empresa recem-ativada no servidor, F9 sem passagem vazia e saida preservada por jornada | demo |

### Convites: cancelar e reenviar (14)

| Commit | Data | Assunto | Linha |
| --- | --- | --- | --- |
| `347f6e0` | 2026-11-28 | feat(convites): revogar e reenviar convite de integrante (migration local, nao aplicada) | demo |
| `4fb3f9c` | 2026-11-28 | docs(empresarial): registra prova local da migration de revogar/reenviar convite | demo |
| `1d6de18` | 2026-11-28 | feat(convites): painel de convites com cancelar e reenviar (nao ligado ao /admin) | demo |
| `7856a54` | 2026-11-28 | test(convites): jornada ponta a ponta de revogar/reenviar e lacunas de autoria do Q2 na matriz | demo |
| `42fe5e3` | 2026-11-28 | feat(convites): contêiner MemberInvitesAdmin (sem laço de recarga) e nota de retomada da onda | demo |
| `3a505ad` | 2026-11-28 | fix(convites): migration de revogacao parte do accept_member_invite vigente (identidade preservada) | demo |
| `b9762ef` | 2026-11-28 | test(empresarial): roteiro unico 0.1 local e cobertura do convite cancelado na tela publica | demo |
| `7b274c8` | 2026-11-28 | fix(convites): tolera codigo antes da migration e reseta confirmacao ao sair do botao | demo |
| `50ff9f0` | 2026-11-28 | test(convites): jornada restaura o plano da organizacao ao final | demo |
| `ef3e3bb` | 2026-11-29 | feat(shell,admin): adota politica de rota por papel e liga o painel de convites (para revisao do Lovable) | demo |
| `8ff580d` | 2026-11-29 | fix(ondas,convites): autorizacao de /ondas no servidor e contrato de identidade do aceite | demo |
| `360f8a1` | 2026-12-01 | fix(convites): falha fechada sem claims JWT em accept_member_invite e provision_organization_from_invite (LOCAL, nao aplicado) | demo |
| `74f25f8` | 2026-12-01 | docs(ift): manual operacional (ativacao, convites, Q1, Q2, Agir, Evoluir e Academia) com cliques observados | demo |
| `1816b97` | 2026-12-01 | test(e2e): primeiro convite de RH e SST designado no navegador; pacote de decisão da homologação | demo |

### IVO, evidência e Q3/Q4 (11)

| Commit | Data | Assunto | Linha |
| --- | --- | --- | --- |
| `8d82a65` | 2026-11-28 | test(ivo): supressao k>=5 na projecao Q2 e registro parcial do 2.1 | demo |
| `ba0aae8` | 2026-11-29 | feat(q5): tela institucional de sintese do ciclo e proposta de passagem ao proximo ciclo | demo |
| `0db151a` | 2026-11-29 | feat(q5): recusa por papel explicada na propria sintese e estados vazios distintos | demo |
| `1ec0af3` | 2026-12-08 | feat(q3-q4): transport handoff for PERMA+V and VIA-T measurement | demo |
| `98fdedf` | 2026-12-12 | Registra evidências, configuração e limites da revisão da próxima ação | demo |
| `36ed187` | 2026-12-12 | Bloqueia classificação do IVO com cobertura parcial e orienta decisões por perfil | demo |
| `ec48211` | 2026-12-13 | Preserva limites de evidência no ESG, nas intervenções e no selo | demo |
| `937b4a3` | 2026-12-13 | Exige evidência comparável no copiloto e reconcilia sinais sem imputação | demo |
| `856f1bb` | 2026-12-13 | Orienta a revisão de Q1 e Q2 com pendências, evidências e prazos autorizados | demo |
| `f6029f8` | 2026-12-14 | Separa consulta e medição na cobertura do IVO e explica os limites de comparação | demo |
| `4ca78d4` | 2026-12-14 | Explica origem, publicação e limites da FIB-T no passaporte metodológico do IVO | demo |

### Academia: Q2, Ciência em prática, práticas e Mapa de Descobertas (50)

| Commit | Data | Assunto | Linha |
| --- | --- | --- | --- |
| `f329e18` | 2026-11-29 | feat(academia): consolida a trilha demonstrativa Q1 a Q5 | demo |
| `41c7b63` | 2026-11-29 | feat(academia): conecta orientacoes de aprendizagem ao Q1 e Q2 | demo |
| `f25feda` | 2026-11-29 | feat(academia): amplia trilhas por perfil, evidencias e revisao | demo |
| `4152aa3` | 2026-11-29 | feat(academia): filtra evidencias e organiza revisoes | demo |
| `0d10c0f` | 2026-11-29 | feat(academia): casos Q1 a Q5 na pagina, com ponto de partida pelo papel efetivo | demo |
| `3fd7280` | 2026-11-29 | feat(academia): relaciona revisoes a competencias e fontes | demo |
| `748fe1e` | 2026-11-30 | feat(academia): conecta cartoes de revisao a pratica por perfil | demo |
| `c86ad10` | 2026-11-30 | feat(academia): acrescenta segundo cenario de sintese ao Q5 | demo |
| `7701191` | 2026-11-30 | feat(academia): catalogo Ciencia em pratica e motor de progresso explicavel | demo |
| `0ce94f7` | 2026-11-30 | feat(academia): estudos Radar de Atencao e Plano Se-Entao, Meu aprendizado e entrada na Academia | demo |
| `769a232` | 2026-11-30 | docs(academia): piloto Ciencia em pratica (decisoes, prova por papel e largura, backlog) | demo |
| `ca52986` | 2026-11-30 | fix(academia): escopo do progresso pelo papel efetivo, sem ler a persona direto | demo |
| `9c7957e` | 2026-11-30 | fix(academia): fontes com resumo conferido e ficha pendente quando nao foi possivel | demo |
| `d50f86a` | 2026-11-30 | feat(academia): elos com o ciclo (Q1 e Q2), cartao Meu aprendizado na visao do colaborador | demo |
| `35c2daa` | 2026-11-30 | docs(academia): conferencia das fontes, elos com o ciclo e acessibilidade do piloto | demo |
| `628ab49` | 2026-12-01 | docs(academia): cadeia de evidencia da aprendizagem (L0 pratica ate L4 efeito avaliado) | demo |
| `dc74e36` | 2026-12-01 | feat(academia): contrato minimo de contexto empresarial e de minuta (so contrato, sem tela nem persistencia) | demo |
| `2ce04c2` | 2026-12-02 | feat(academia): validacao no servidor da proposta confirmada para Agir, sem persistencia, e exemplos de composicao | demo |
| `3a155ae` | 2026-12-02 | test: hermeticidade da proposta da Academia e setor próprio no isolamento | demo |
| `9daeb59` | 2026-12-02 | feat(academia): transporta catálogo de drivers, laboratório e minuta do pacote educacional | demo |
| `1972d78` | 2026-12-02 | feat(academia): leitura institucional, minuta editável e confirmação validada no servidor | demo |
| `ca1c022` | 2026-12-02 | docs(academia): entrega da composição para revisão conjunta | demo |
| `e154f94` | 2026-12-02 | feat(academia): separa Q2 não habilitado e valida no servidor a referência da leitura | demo |
| `4090207` | 2026-12-02 | test(academia): prova Q2 não habilitado, referência, retomada, teclado, foco e acesso do SST | demo |
| `d2cd1c7` | 2026-12-02 | docs(academia): fechamento da composição com provas de 4090207 | demo |
| `b0d7fb9` | 2026-12-02 | feat(academia): retoma o planejamento Q1/Q2 na etapa 4, sem nova conclusão | demo |
| `161e2d8` | 2026-12-02 | test(academia): prova no navegador a saída e a retomada na etapa 4 | demo |
| `0f55f1d` | 2026-12-03 | docs(academia): retomada do planejamento Q1/Q2 e provas de 161e2d8 | demo |
| `d90e0ce` | 2026-12-03 | docs(academia): atualiza pendências após a retomada | demo |
| `ccd60a4` | 2026-12-03 | feat(academia): SST explora a Academia, com atalho da preparação Q1 e origem do cenário identificada | demo |
| `fba14c5` | 2026-12-03 | docs(academia): acesso do SST e provas de ccd60a4 | demo |
| `4be6bc2` | 2026-12-03 | feat(academia): abertura, ajudas, matriz Q1 ilustrada e origem por trechos | demo |
| `98a765e` | 2026-12-03 | docs(academia): encaixe visual, origem por trechos e provas de 4be6bc2 | demo |
| `d65f9c2` | 2026-12-03 | feat(academia): add Q1/Q2 case contrast and per-role spaced review cards | demo |
| `97e8c43` | 2026-12-03 | docs(academia): record Q1/Q2 contrast and role review round | demo |
| `cce671c` | 2026-12-04 | feat(academia): guided-practice driver filter, due-review shortcut and proposal follow-up | demo |
| `8b38160` | 2026-12-12 | Orienta os perfis, alinha a fila da liderança e inclui prática de pausas e simulação FIB-T | demo |
| `68fdc31` | 2026-12-12 | Amplia práticas da Academia, antecipa revisões e protege a interpretação do IVO | demo |
| `1fb1fb3` | 2026-12-12 | Orienta a Central por perfil com FlorêncIA e alinha o estudo à campanha Q2 | demo |
| `c6b2a01` | 2026-12-12 | Verifica consulta editorial e adapta desafios de transferência da Central em Q1 e Q2 | demo |
| `ff5fc2b` | 2026-12-12 | Integra orientação da Central ao mapa METE e inclui prática de prioridades | demo |
| `f550b4a` | 2026-12-14 | Oferece desafios opcionais de aplicação com pistas na Academia e na Central | demo |
| `1223c33` | 2026-12-14 | Identifica fontes, edição e limites das práticas rápidas da Academia | demo |
| `3c12004` | 2026-12-14 | Controla vigência, suspensão e integridade editorial das práticas rápidas | demo |
| `4a7f333` | 2026-12-14 | Oferece quatro estudos opcionais da Matriz IFT em sessões locais sem tarefa | demo |
| `f582abc` | 2026-12-14 | Separa orientação e estudo na FlorêncIA com respostas adjacentes e navegação por teclado | demo |
| `f55d37f` | 2026-12-14 | Compartilha práticas da FlorêncIA entre a Academia empresarial e o passaporte do Q2 | demo |
| `8b609c6` | 2026-12-14 | Oferece práticas de 1, 2 e 5 minutos e ensaio privado de Kudo no painel do colaborador | demo |
| `3b917b1` | 2026-12-14 | Integra mapa de descobertas com nove desafios, referências TED e orientação de conquista na Academia | demo |
| `802fdd4` | 2026-12-14 | Isola a sincronização pessoal e permite retomar desafios por conta e organização no navegador | demo |

### Central IFT, METE e jornadas por perfil (27)

| Commit | Data | Assunto | Linha |
| --- | --- | --- | --- |
| `ed4bde3` | 2026-12-01 | docs(ift): pre-voo do candidato, cobertura do roteiro e decisao de prontidao do MVP Empresarial | demo |
| `783386a` | 2026-12-01 | docs(ift): devolutiva da equipe resolvida pela opcao B'; publicacao explicita pelo RH fica como evolucao | demo |
| `2c190eb` | 2026-12-01 | docs(ift): matriz de prontidao para homologacao com roteiro por papel e organizacao | demo |
| `fbc2780` | 2026-12-01 | docs(ift): evidência observada de SST, respondente Q2 e Beta; dados de teste propostos | demo |
| `b44ff23` | 2026-12-01 | docs(ift): pacote D-04 a D-08 revisado, cadeia conferida e achados da remoção | demo |
| `7590cd5` | 2026-12-01 | docs(ift): remoção privilegiada x aposentadoria, riscos, recuperação e prova de limpeza | demo |
| `57d1407` | 2026-12-01 | docs(ift): proposta de aposentadoria e identificação de organizações de teste com o resultado observado | demo |
| `6eef212` | 2026-12-01 | docs(ift): registrar a falha S0b, sua causa e o resultado no SHA verde | demo |
| `3d7db96` | 2026-12-11 | feat(central): guide library manifest with typed loader and parity test | demo |
| `8b83839` | 2026-12-11 | feat(central): centralSeal derived from effectiveLevel | demo |
| `76dffdf` | 2026-12-11 | feat(central): /central route for the RH profile with cycle map and library | demo |
| `8f58157` | 2026-12-11 | feat(central): single next-step card over resolveGuideEntry and operationalCta | demo |
| `e29f25b` | 2026-12-11 | feat(central): open /central to every institutional profile with its own track | demo |
| `fce8c53` | 2026-12-11 | feat(central): "Ver como…" demonstration mode with fictitious fixtures | demo |
| `4e543c0` | 2026-12-11 | feat(central): single "Começar pelo meu perfil" link to /central on profile panels | demo |
| `4f95b56` | 2026-12-11 | feat(central): guide PDFs per stage with "Baixar PDF" only when the file exists | demo |
| `bb9c5fd` | 2026-12-12 | Unifica orientação operacional da Central e do mapa METE com estado autorizado | demo |
| `feb4f35` | 2026-12-12 | Documenta prova SQL descartável de publicação Q2 e revogação SST | demo |
| `3d49278` | 2026-12-12 | Valida Central e METE na pilha local e explica ao SST a perda de acesso | demo |
| `549b948` | 2026-12-12 | Verifica quatro perfis autenticados e identifica a medida atribuída no painel da liderança | demo |
| `dfc8554` | 2026-12-12 | Restringe simulações e seleção de perguntas à cobertura observada e orienta capacitação na Central | demo |
| `5f90c41` | 2026-12-13 | Orienta conversas de Q1 e Q2 e protege a Central contra divergência de perfil | demo |
| `3e16ecd` | 2026-12-13 | Prioriza revisões e pendências da liderança na Central e no mapa METE | demo |
| `c0f7900` | 2026-12-13 | Orienta o RH pelas pendências da campanha publicada na Central e no mapa METE | demo |
| `ff881d0` | 2026-12-13 | Orienta a direção pela devolutiva coletiva e separa a simulação da sessão institucional | demo |
| `1828c78` | 2026-12-14 | Prioriza a ação e o acompanhamento no RH e no colaborador e separa sessões da demonstração | demo |
| `66a5e64` | 2026-12-14 | Mostra medidas por prioridade da liderança e etapa da devolutiva da direção | demo |

### Docs e testes do candidato de 02/12 (2)

| Commit | Data | Assunto | Linha |
| --- | --- | --- | --- |
| `0565a45` | 2026-12-02 | docs: candidato integrado, D-08 (#86 e D juntos) e manual | demo |
| `d31767f` | 2026-12-02 | docs: corrige o SHA completo do candidato | demo |

### Criação atômica de onda (1)

| Commit | Data | Assunto | Linha |
| --- | --- | --- | --- |
| `a8203fe` | 2026-12-08 | feat(ondas): create wave and invites atomically with idempotent retry | demo |

### Skills ECC (1)

| Commit | Data | Assunto | Linha |
| --- | --- | --- | --- |
| `428ac11` | 2026-12-12 | Integra oito skills ECC ao Codex da VitalOS com catálogo local, tour e verificação | demo |

### FlorêncIA: tutoria, biblioteca e competências (16)

| Commit | Data | Assunto | Linha |
| --- | --- | --- | --- |
| `915736f` | 2026-12-12 | Integra tutoria adaptativa Q1 e Q2 à Central com verificação da edição do guia | demo |
| `cc4b65c` | 2026-12-12 | Define superprompt do comitê IFT para competências, curadoria e avaliação RAG | demo |
| `d672d7d` | 2026-12-12 | Audita competências da FlorêncIA e projeta retirada verificável de respostas | demo |
| `d18fb8f` | 2026-12-12 | Vincula respostas da FlorêncIA a edições e competências e verifica exercícios por lente | demo |
| `acd3941` | 2026-12-12 | Compila biblioteca editorial da FlorêncIA com casos de transferência e vínculos científicos | demo |
| `13e2e9a` | 2026-12-12 | Verifica curadoria por edição e avalia respostas da FlorêncIA em laboratório local | demo |
| `0303eeb` | 2026-12-13 | Explica a orientação da FlorêncIA e oferece ensaios por perfil em etapas de espera | demo |
| `bb9806d` | 2026-12-13 | Aplica o ensaio da FlorêncIA a novos casos com pistas por perfil e escolha | demo |
| `7c0dcf2` | 2026-12-13 | Controla versão, integridade e retirada dos ensaios locais por perfil no servidor | demo |
| `ad82304` | 2026-12-13 | Reúne revisão local da FlorêncIA e preserva ressalvas na consulta editorial | demo |
| `f0e3ea6` | 2026-12-13 | Avalia regras das onze competências em revisão e restringe roteamento a perfis cadastrados | demo |
| `6ee9b6f` | 2026-12-14 | Explica os limites das conclusões da FlorêncIA e verifica a resposta por perfil e etapa | demo |
| `08008c9` | 2026-12-14 | Avalia competências da FlorêncIA em onze cenários Q1 e Q2 e confere tarefas da liderança | demo |
| `2f269f3` | 2026-12-14 | Orienta a interpretação do Q2 por perfil na FlorêncIA e confere publicação por setor | demo |
| `0b8ac8a` | 2026-12-14 | Ensina a interpretar evidências do Q2 com cinco casos fictícios na FlorêncIA | demo |
| `bc0837c` | 2026-12-14 | Adiciona pistas e transferência de aprendizagem em cinco novos casos da FlorêncIA | demo |

### AFT · curadoria (8)

| Commit | Data | Assunto | Linha |
| --- | --- | --- | --- |
| `ea866cf` | 2026-12-14 | Especifica a curadoria AFT, o estúdio da FlorêncIA e os artigos vivos para avaliação do IFT | demo |
| `6692b65` | 2026-12-14 | Implementa ensaio local de curadoria AFT com jornada sintética e guia ilustrado para RH | — |
| `35fc1f2` | 2026-12-14 | Ensaia aprendizagem em redes e especifica benefícios familiares e patrocínio escolar da AFT | — |
| `94ef476` | 2026-12-14 | Propõe integração da curadoria AFT aos contratos da VitalOS e corrige o escopo do laboratório | — |
| `6d8fad9` | 2026-12-14 | Valida no servidor a curadoria AFT em memória: aprovação do IFT, publicação pelo RH, feed, aula e retirada | — |
| `425a9c8` | 2026-12-14 | Separa decisão e gravação da curadoria AFT com compare-and-swap e prova o contrato do armazenamento no formato das RPCs | — |
| `008e00f` | 2026-12-14 | Liga a curadoria AFT aos painéis do RH e do colaborador atrás da capacidade desligada e registra o manual provisório | — |
| `7a3d086` | 2026-12-14 | Inclui na branch a migration da curadoria AFT e o armazenamento sobre as RPCs, sem aplicar e com a capacidade desligada | — |
