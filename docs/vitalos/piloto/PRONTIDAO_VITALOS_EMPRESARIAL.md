# Prontidão do VitalOS Empresarial — matriz única

> Documento de controle da macro-onda **VitalOS Empresarial — da contratação ao próximo ciclo**.
> Única matriz de prontidão do segmento empresarial. Atualize esta, não crie outra.

## Base e procedência

| Item | Valor |
| --- | --- |
| Commit base | `main` @ `78ed5d5` (merge do #83) |
| Branch desta continuação | `claude/empresarial-onda0-q1-continuidade` (parte de `codex/empresarial-ativacao-q1`, PR #84, commit `968c63c`) |
| PRs abertos que podem duplicar trabalho | #80, #81 (orientação Q2 por perfil), #82 (Q5 decisão + cabeçalho 320 px), #67 (isolamento de assentos entre orgs). Rever antes de tocar Q2/Q5 ou convites. |
| Verificação local (gate completo, 28/11/2026, branch `feat/empresarial-onda0-claude` @ `6e9c8aa`) | `bun install` resolveu 508 pacotes sem o espelho bloqueado (lockfile sem alteração). `bun run gate` saiu com código 0: **`bun test src scripts` 4809 testes / 407 arquivos, 0 falhas**; paridade de schema OK; `tsc --noEmit` limpo; varredura de segredos sem achados (artefato de build ausente, não incluído). As 25 falhas e os 13 erros `ajv` da sessão anterior eram só de ambiente e desapareceram. Isto prova o **código** (Implementada), não o app publicado nem homologação. |

### Estados

**Demonstrativa** (dado fictício) · **Implementada** (caminho no código + contrato de servidor identificado) · **Comprovada em homologação** (ponta a ponta com org e contas de teste) · **Operacional para a organização** (versão, configuração e acesso verificados no ambiente de uso) · **Pendente** (decisão/dependência com responsável e impacto).

Regra de evidência: teste verde comprova só o que ele cobre; commit sincronizado no Lovable comprova recebimento do código; publicação e prova por perfil são verificações próprias.

---

## 1. Matriz por fase

| Fase · tarefa | Perfil | Condição de acesso | Estado | Evidência (ambiente · versão · resultado) | Próximo passo |
| --- | --- | --- | --- | --- | --- |
| 0 · Criar organização | Operador IFT (`PLATFORM_ADMIN`) | Sessão de plataforma | Implementada | Código: `/plataforma`, `first-admin.functions.ts`. Sem prova nesta versão. | Prova em homologação com org limpa. |
| 0 · Unidades da organização | Operador IFT, admin empresarial | Escopo contratado | **Pendente — lacuna de modelo** | O pack declara hierarquia `organization/site/department/team/shift`, mas nenhuma migration cria unidade; `profiles` tem só `org_id`. | Decisão D-01 (abaixo). Não bloqueia a prova de 1 unidade. |
| 0 · Pacote e capacidades | Operador IFT | `org_module_entitlements` | Implementada (parcial) | Migration `20261115135955`: só módulos `Q1` e `Q2`, falha fechada, revisão otimista. Q3–Q5 sem entitlement. | Estender lista de módulos quando Q3/Q4 tiverem contrato (D-02). |
| 0 · Primeiro administrador | Operador IFT → RH | Convite emitido para a conta designada | Implementada | `issue/revoke/inspect/acceptFirstAdminFn`; aceite leva a `/rh` (#84). Testes de servidor do Codex: 49 em 5 suítes (local, 27/11). | Prova em navegador: emitir → aceitar → `/rh` → cartão Q1. |
| 0 · Convidar integrantes e atribuir papéis | RH autorizado | Org, papel, teto de assentos | Implementada (parcial) | `member-invite.*`: criar, listar, checar, aceitar; reserva atômica de assentos (`20261121120000`); expiração tratada. **Revogação e reenvio de convite de integrante: código e migration ESCRITOS localmente em 28/11 (`20261128120000`, NÃO aplicada em nenhum banco; autorização só para escrever); gate verde com 4817 testes; **provado em Postgres local descartável (pilha `vitalos-q1q2-integ`, cadeia de 73 migrations com a nova no fim, 28/11): revogado não aceita (`revoked`, nenhum perfil criado); reenvio invalida o anterior e mantém 1 assento; token de outra organização → `not_found`; teto cheio recusa o reenvio sem revogar o anterior; convite aceito não revoga; `anon`/`authenticated` sem EXECUTE; corrida aceitar × revogar em 20 convites paralelos = 11 aceitos/11 perfis, 9 revogados, nunca os dois. Pilha derrubada, nada remoto tocado. Continua pendente a autorização separada para a migration chegar à `main`. Painel `src/components/admin/MemberInvitesPanel.tsx` (cancelar em 2 passos, reenviar, 4 estados, testado) pronto e AINDA NÃO ligado a `/admin`: ligar junto da migration (a listagem e a tela pública de aceite passam a ler `revoked_at`, então código e migration precisam entrar na `main` juntos), coordenando o `admin.tsx` com o Lovable.** | Recorte 0.2: revogar/reenviar convite de integrante + teste de vínculo incorreto. |
| 0 · Isolamento entre organizações | Todos | RLS + servidor | Implementada | Oráculo adversarial e paridade RLS existentes; PR #67 aberto com teste de assentos entre orgs. | Prova com 2ª org de teste (exigida no critério da Onda 0). |
| 0 · Papel efetivo nas telas | Todos com conta real | Sessão `ready` | **Implementada (recortes 0.3 + 0.3b)** | Local, 28/11, branch `feat/empresarial-papel-efetivo-academia`: `resolveRoleContext` + `useEffectiveRole` em `/academia`, `DemoRouteGuard`, `/experimentos`, `/onda`, `/devolutiva`, `/copilota`, `/viat`, `/reconhecimento`, `/ondas`, `useLiveEconomy`. Guarda `effective-role-consumers.test.ts` trava a lista de leitores diretos da persona (11, cada um com motivo). Sem regressão na suíte. Sem prova em navegador. | Prova em homologação: conta colaborador com persona "RH" salva no navegador não abre rota de RH nem vê agregado. |
| 1 · Preparar Q1 (escopo, público, comunicado, responsáveis) | RH, representante autorizado | Entitlement Q1 + `checkQ1PreparationAccess` | Implementada | `q1-preparation`, `q1-delegation`; atalho no `/rh` (#84). | Prova visual aceite → preparação → estado persistido → retomada. |
| 1 · Revisão técnica SST | SST | Delegação registrada | Implementada | `q1-technical-review.functions.ts`, migration `20261119103000`. | Incluir na mesma prova, com a conta SST. |
| 1 · Aplicar COPSOQ | RH + SST competentes | Versão, cálculo e publicação validados | **Pendente — metodológico e operacional** | Licença de instrumento **não** é mais pendência (`DECISAO_INSTRUMENTOS_USO_LIVRE_2026-12-10.md`). Seguem: bateria servida autoral (41 itens, `demonstrativo`) × COPSOQ II-Br curta (40) sem correspondência comprovada (D5); calibração da triagem (P-E1-1); gates operacionais da coleta real. Manifesto `copsoq-instrument-manifest.json` congelado. | Decidir a correspondência da versão aplicada (D5) e vencer os gates operacionais. Desenvolvimento segue sem bloqueio de licença. |
| 2 · Nova escuta FIB-T → leitura agregada → prioridade → plano → designação → evidência → revisão → devolutiva | RH, liderança, colaborador | Entitlement Q2 + leitura elegível (k ≥ 5) | Comprovada em pilha descartável (histórico) | `CHECKLIST_LIBERACAO_PILOTO_Q2_2026-11-23.md`; demo com testes próprios (#78, #83). Versão atual não reprovada. | Repetir com contas de teste na versão atual; checar supressão em totais e exportações. |
| 3 · Prática educativa | Perfis elegíveis | Prática aprovada | Demonstrativa | Política de papéis Q3 escrita e testada, sem ligação ao fluxo institucional (MO3). | Ligar a política ao servidor quando a Onda 2 estiver comprovada. |
| 3 · Coleta PERMA+V | Perfis elegíveis | Fonte, parâmetros e acesso comprovados | Pendente — metodológico | `docs/vitalos/Q3_PERMA_V_FUNDACAO_2026-11-19.md`. | Decisão metodológica (D-03). |
| 4 · Devolutiva individual VIA-T | Participante | Leitura individual autorizada | Demonstrativa | Engine `viat` com testes; lente exploratória, não VIA Survey oficial. | Contrato de controle de acesso pela pessoa. |
| 4 · Leitura coletiva de forças | Equipe | Finalidade + elegibilidade | Pendente | Sem contrato de publicação coletiva. | Definir após devolutiva individual. |
| 5 · Síntese institucional + Relatório ESG + Plano do próximo ano | RH, direção | Registros autorizados do ciclo | Demonstrativa | Síntese fictícia integrada no #83; #82 aberto (proposta do próximo ciclo). | Contrato de evidências do Q5 assim que a estrutura do Q2 estiver comprovada. |

---

## 2. Matriz por perfil — quem vê, aprende, executa e acompanha

Diagnóstico de 28/11 (pack `enterprise`, 53 itens de navegação): `COLABORADOR` vê 24 itens, `LIDER_EQUIPE` 31, `RH_ADMIN` 51, `SST_PROFISSIONAL` 17. Oito itens são `all` (`overview, wave, ivo, devolutiva, ai, access, methodology, settings`). A amplitude do colaborador vem desses oito somados a 16 itens explícitos de prática e participação; a trilha "Liderando com Segurança Psicológica" já é restrita a liderança/RH/CHRO no catálogo.

| Eixo do menu | Colaborador | Liderança | RH | SST | Direção |
| --- | --- | --- | --- | --- | --- |
| Visão Geral | **Vê**: próxima tarefa, práticas, devolutivas | Vê ações atribuídas | **Acompanha** implantação e cobertura | Vê frente técnica | Vê síntese |
| Medir | **Executa**: responde escutas elegíveis; **vê** devolutiva coletiva publicada | Vê leitura da equipe (k ≥ 5) | **Executa**: abre ondas, publica leituras | **Executa**: revisão técnica Q1 | Vê leitura agregada |
| Comunidade e Educação | **Aprende**: trilhas do próprio papel | **Aprende** facilitação; trilhas de liderança | **Aprende** intervenção; cura catálogo | Trilhas técnicas | Trilhas estratégicas |
| Agir e Transformar | **Executa** prática atribuída; sugere | **Executa** e registra evidência das ações | **Pactua** prioridades; designa | Encaminhamentos de prevenção | Aprova prioridades |
| Provar e Estratégico | Vê compromissos coletivos | Vê evidências da equipe | **Consolida** evidências | Vê evidência técnica | **Decide** continuidade (Q5) |
| Confiança | **Vê** uso dos próprios dados e canais | idem | Administra permissões | idem | Governança |

Regra de aceite desta matriz: a mesma resposta precisa valer no **menu**, na **tela** e na **autorização do servidor**, condicionada a contratado × habilitado × condição metodológica.

---

## 3. Registro de decisões (ToT, ≤ 5 linhas cada)

**Onda 0–1 · Codex (27/11).** Reutilizar o convite institucional e o controle de acesso da preparação. Completar a passagem ao Q1 no `/rh` fecha a primeira lacuna com duas mudanças de interface. Retomar: se a prova em navegador falhar no aceite, investigar `acceptFirstAdminFn` antes de alterar a UI.

**Recorte 0.3 · papel efetivo (28/11).** Ramos: (a) reutilizar `resolveEffectiveRoleId` direto na Academia; (b) completar com `resolveRoleContext` que distingue `pending` e suprime sinais fictícios para conta real; (c) criar camada de autorização de curadoria no servidor. Escolhido (b): fecha a incoerência apontada (menu ≠ Academia ≠ origem do dado) com uma função pura testável e sem migration. Evidência: AppShell usa o papel da sessão, `academia.tsx` lia `usePersona()` e calculava prioridades com `getSectorData` + `MARINA_VIAT_RESULT`. Retomar (c) quando a Academia tiver progresso persistido por organização.

**Recorte 0.3b · consumidores restantes (28/11).** Regra única: **sessão pendente = visão mais restrita**. Achados que motivaram a regra:
- `DemoRouteGuard` (aplicado pelo AppShell também a sessões reais) liberava rota pela persona salva no navegador, não pelo papel da conta. Corrigido: usa o papel efetivo e aguarda a sessão.
- `/onda`, `/devolutiva` e `canSeeCollective` usam **lista de bloqueio** (quem não é participante vê o agregado). Com papel ainda indefinido, isso liberava o agregado. Corrigido para pendente → individual. Fica a decisão D-06: trocar por lista de permissão, pois papéis reais como `SST_PROFISSIONAL`, `CIPA_MEMBRO`, `CONSULTOR_EXTERNO` e `PARCEIRO_LOCAL` caem hoje na visão agregada dessas telas.
- `/ondas` enviava `actorRole` do cliente a `transitionWave`, e as três server functions não checavam sessão. **Endurecido no servidor em 29/11 (ver §6.1):** o papel e a organização vêm da sessão (`requireOrgAdmin`/`resolveOrgMembership`), o pack vem da organização e o `actorRole` deixou de existir no payload. O estado servido continua sendo o seed de demonstração (`ephemeral_demo`, não persiste); a gestão institucional de ondas passa por `wave-admin.server`.
- `ContextualHelp` aparece várias vezes por tela: **não** chama a sessão (seriam N consultas). Quem chama passa `roleId`; acrescentado em `/devolutiva`, `/expedicao` e nas variantes reais dos dashboards de colaborador e RH. Faltam `LiderDashboard`, `/embaixadorias` e as seções internas de `/viat`.
- `AppShell` ainda usa a persona durante o carregamento da sessão (o menu de demo pisca). Alinhar a `resolveRoleContext` em coordenação com o Lovable, dono visual do arquivo.

### Decisões humanas agrupadas

| ID | Decisão | Quem | Impacto se adiada |
| --- | --- | --- | --- |
| D-01 | Unidades: modelar `org_units` (site/departamento/equipe) agora ou operar o piloto com 1 unidade e recortes por cohort? | Founder | Bloqueia só "troca de unidade" e recortes por unidade; a prova de 1 unidade segue. |
| D-02 | Entitlements Q3/Q4/Q5: quais módulos entram no pacote contratado? | Founder + comercial | Q3–Q5 ficam demonstrativos; não bloqueia Q1/Q2. |
| D-03 | Instrumento PERMA+V: versão, método de leitura e fonte. | Comitê científico | Bloqueia coleta Q3; prática educativa segue. |
| D-04 | Homologação: qual projeto/ambiente e quais contas de teste usar para as provas da Onda 0. | Founder | Bloqueia a passagem de "Implementada" para "Comprovada". |
| D-05 | Lockfile: trocar o espelho privado por `registry.npmjs.org` no `bun.lock` ou manter. | Founder | Gate rodou verde em 28/11 com o lockfile atual (Windows, bun 1.3.14); só falha em ambientes que não alcançam o espelho. Decisão pode virar "manter". |
| D-06 | Telas com lista de bloqueio (`/onda`, `/devolutiva`, `canSeeCollective`): trocar por lista de permissão do que cada papel vê agregado. | Founder + produto | SST, CIPA, consultor e parceiro seguem vendo a visão agregada demonstrativa. |

---

## 4. Protocolo de execução por recorte

1. Base: `git pull`, registrar commit, checar PRs abertos da tabela acima.
2. ToT em 3 ramos (reutilizar · completar menor lacuna · criar), decisão em ≤ 5 linhas na §3.
3. Critério de aceite → teste ou prova reproduzível **antes** do código.
4. Menor mudança que fecha o percurso; diff revisado; `bun run gate`.
5. Prova no papel que inicia, no papel que recebe e no registro persistido; retomada; isolamento se tocou acesso.
6. Atualizar a linha da matriz com ambiente · versão · resultado. Reabrir se a evidência cobrir só parte.
7. PR em rascunho, um recorte por PR. Produção, migrations e dados reais só com autorização explícita.

## 5. Próximos recortes (em ordem)

| # | Recorte | Critério de aceite |
| --- | --- | --- |
| 0.1 | **Roteiro único executado em prova LOCAL (28/11, pilha descartável, 2 organizações limpas): PASS 15/15** em `scripts/integ-local/onboarding-journey.ts` (primeiro admin e aceite sem duplicar, módulo Q1 só na organização habilitada, preparação salva com `requestId` impresso, repetição do mesmo `requestId` não duplica, retomada em novo login na mesma revisão, segunda organização sem leitura nem gravação cruzada, sem sessão recusado). Não é homologação: o mesmo roteiro, com alvo de homologação, depende de D-04 e de guarda de alvo própria. Prova em homologação: org limpa → primeiro admin → aceite → `/rh` → cartão Q1 → preparação salva → retomada | Roteiro executado com 2 orgs de teste; prints + IDs de request; nenhuma leitura cruzada. Depende de D-04. |
| 0.2 | **Navegador local 29/11 (pilha descartável, contas sintéticas, 2 organizações):** painel de convites ligado ao `/admin` (commit `ef3e3bb`, mudança mínima em arquivo do Lovable, para revisão dele): lista só os convites da própria organização; cancelar em dois passos e reenviar pela interface; o banco local confirmou (cancelado com autoria; 1 ativo + 1 cancelado); a tela pública de aceite diz "cancelado pelo administrador"; o RH da segunda organização vê só os convites dela. Jornadas HTTP reexecutadas no commit atual: convites, Q1 RH+SST e roteiro 0.1, todas verdes. Não é homologação. **Prova ponta a ponta local 28/11 (pilha descartável, migration aplicada): PASS 12/12** em `scripts/integ-local/invite-revoke-journey.ts` (revogado não aceita e nenhum perfil nasce; reenvio invalida o anterior e vincula à org certa; aceito não revoga; RH de outra org e colaborador não cancelam nem reenviam; sem sessão recusado; reenvio administrativo mantém 1 assento e cancelar libera). **Revisão pré-`main` (28/11; houve autorização verbal nessa sessão, mas em 29/11 o founder disse que AINDA NÃO autoriza o merge que aplicaria a migration: tratar como não autorizada):** a primeira versão copiava o corpo ANTIGO de `accept_member_invite` e teria desfeito o fechamento de identidade vigente (20260901120000). Corrigido: corpo parte da versão vigente + só a checagem `revoked`; guarda `member-invite-migration.test.ts` trava isso; prova reexecutada (12/12 + `authenticated` com outro uid → `identity_mismatch`). Achado pré-existente, **estudado em 29/11 e corrigido LOCALMENTE em 01/12 (autorização "só local"; não aplicado em banco algum, ver §6.2):** sem claims JWT a função vigente pula a checagem de identidade (`auth.role() = 'service_role'` dá NULL); só `service_role` tem EXECUTE. Revogar e reenviar convite de integrante | Convite revogado não aceita; reenvio invalida o anterior; teste de servidor + teste de vínculo com conta de outra org. |
| 0.3b | **Atualização 29/11: política de rota adotada no `AppShell` neste branch (`ef3e3bb`, em revisão do Lovable). Servidor de `/ondas` endurecido na 2ª onda de 29/11 (§6.1).** Prova local em navegador após a mudança: colaborador real com persona "RH" salva é NEGADO em `/ondas`, `/experimentos`, `/atlas`, `/relatorios` e abre `/academia`, `/pulse`, `/ivo`; RH real com persona "Colaborador" salva abre `/ondas`, `/experimentos`, `/relatorios`, `/sst`, `/admin` e é negado em `/atlas` (o pack não lista RH ali). Texto do bloqueio ajustado para conta real ("Acesso restrito ao seu papel", sem "modo demonstração"). Segue aberta a casca das casas por papel (`/rh`, `/lider`, `/clevel`): decisão de produto pendente; o servidor recusa o dado real. Liderança e SST não foram verificadas em navegador (só por teste). Histórico da prova anterior: ✅ Código entregue (28/11). **Prova local em navegador (28/11, pilha descartável, app em 127.0.0.1:8094, contas sintéticas): PARCIAL.** Conta real de colaborador com persona "RH" salva: entra em `/colaborador`; `/academia` mostra só o recorte do papel; `/rh` carrega a casca mas o servidor recusa os dados ("Sessão ou vínculo administrativo inválido"). **Falha do critério "não abre rota de RH":** `/ondas`, `/lider`, `/clevel`, `/experimentos` e `/devolutiva` ABREM para o colaborador (conteúdo demonstrativo/mock, sem dado real da organização); `/ondas` lista e aceita transições de ondas de demonstração com `actorRole` vindo do cliente. Causa: o guarda de rota (`DEMO_ROUTE_POLICIES` no `AppShell`) cobre só `/sst` e `/pipeline-dados`; os demais itens do pack só somem do menu. **Correção: módulo `routeGuardNavId` (`src/engine/rbac/route-policy.ts`) + teste prontos neste PR; falta a linha no `AppShell` e o QA descritos em `docs/handoff/NOTA_LOVABLE_ROTAS_POR_PAPEL_2026-11-28.md` (território do Lovable). Endurecer o servidor de `/ondas`: decisão pendente (demo para visitante).** Liderança recebe as ações atribuídas e o colaborador não vê ação alheia: PASS (jornada Q2 sintética). | Quem explorou a demo como liderança entra como colaborador e recebe trilhas, tarefas e devolutivas do papel real; a liderança da mesma org recebe as ações atribuídas. |
| 0.3c | Papel nos ícones de ajuda restantes + `AppShell` sem piscar menu de demo | Guarda estendida: todo `<ContextualHelp>` em tela com sessão recebe `roleId`. **Feito em 28/11 (ícones de ajuda): `LiderDashboard`, `/embaixadorias`, `/viat` passam o papel efetivo; guarda `contextual-help-role.test.ts` falha se qualquer `<ContextualHelp>` ficar sem `roleId`. `AppShell` sem piscar o menu de demo: NÃO feito, é território do Lovable (CLAUDE.md), a coordenar. Limite conhecido: durante o carregamento da sessão o ícone ainda cai na persona de demonstração (`roleId` nulo).** |
| 1.1 | **Prova local 28/11 (pilha descartável, mesmo caminho das telas): PASS 16/16** em `scripts/integ-local/q1-review-journey.ts` (comunicado, controle, cobertura, medida, designação do SST pela plataforma, encaminhamento, leitura pelo SST, devolutiva, persistência; RH não responde como revisor, SST não grava na preparação, colaborador/liderança sem acesso). Em navegador: comunicado registrado, persistência após recarregar e próximo passo ("Declarar o primeiro controle") conferidos; o resto por HTTP. Motivo da pendência COPSOQ na interface: coberto por teste de componente (`CopsoqPreparationNotice.test.tsx`: versão servida, pré-requisito, "permanecem indisponíveis", continuidade do Q2 independente do Q1, sem botão de abrir coleta/publicar/criar plano); visto em navegador local (29/11) com RH real em `/ivo-integral`: versão servida, "Coleta e publicação empresariais de Q1 permanecem indisponíveis até essa conferência", próximo passo indicado, sem botão de coleta. Não é homologação. Prova Q1 com RH + SST | RH conclui preparação, SST revisa, estado persiste, interface mostra próximo passo e motivo da pendência COPSOQ. |
| 2.1 | **Parcial (28/11, prova local; navegador local 29/11: RH da Alfa vê o setor com 5 respostas publicado e nenhuma leitura da onda inteira; RH da Beta vê o setor com 4 respostas como "Protegido", sem contagem).** jornada sintética Q2 `scripts/integ-local/mo2-journey.ts` passou inteira na versão atual (plano, designação, execução, evidência, aplicação, revisão, devolutiva coletiva; isolamento entre organizações; setor com 4 respostas não publicado). Supressão k ≥ 5: `ivo-q2-reading.projection.test.ts` prova, com mutação confirmada, que grupo suprimido não leva média, escore, data nem contagem, e que a visão não tem total/participação da onda; **não existe endpoint de exportação do Q2** (varredura de código), então não há saída exportada a auditar. Autoria e data (consulta ao banco local, dados sintéticos): `action_log` 2/2 eventos com autor, papel e data (execução iniciada, evidência); plano tem `created_by/created_at`; **ativação do plano grava só `activated_at`, sem coluna de quem ativou** (lacuna a decidir: coluna nova exige migration). O critério "oito transições" não está definido em nenhum documento atual do repositório: pedir a definição ao founder antes de contar. Falta: repetir em homologação. Re-prova do percurso Q2 institucional na versão atual | Oito transições com autoria e data; retomada; supressão k ≥ 5 também em totais e exportações. |
| 5.0 | **Motor e adaptador entregues em 29/11 (local, sem UI):** `src/engine/q5/q5-evidence-contract.ts` (quatro fases separadas; origem, período e cobertura por linha; k ≥ 5; recusa afirmação causal e efeito sem protocolo; fase vazia diz por quê) e `src/lib/ivo/q5-records.ts` (planos do ciclo → registros, só contagens). Comparado com a `main` (78ed5d5): o conteúdo dos PRs #78/#80/#81/#82 já entrou pelo #83; o Q5 da `main` é demonstrativo. Falta: tela institucional que consome o contrato e a capa Q1–Q5 da Academia, que está só no checkout do Codex, sem commit. Contrato de evidências do Q5 sobre a estrutura do Q2 | Cada seção aponta fase, origem, período, cobertura e limitações. |
---

## 6. 2ª onda de 29/11: servidor de `/ondas`, identidade do aceite e o que sobra para a homologação

Branch `feat/empresarial-onda0-claude`. Commit de código da onda: `8ff580d`. Commit isolado para o Lovable (AppShell + `/admin`, 2 arquivos, +20/−2, sem mudança desde então): `ef3e3bb8b92737872f41f24d9a8bfe0b51ed5b42`.
Gate no commit de código `8ff580d`: saída 0; 4887 testes em 419 arquivos, 0 falhas; paridade de schema ok; tsc limpo; varredura de segredos sem achados (sem artefato de build para varrer). Prova local; nada foi comprovado em homologação.

### 6.1 `/ondas`: autorização no servidor (feito, local)
- **Antes:** `listPackWaveLifecycles`, `getWaveLifecycle` e `transitionWave` não checavam sessão; `transitionWave` gravava na trilha o `actorRole` que o navegador mandava; o pack vinha do payload.
- **Agora** (`wave-lifecycle-access.server.ts`): sem `orgId`/`actorRole`/papel no payload (o schema os descarta). Com token: identidade e organização por `resolveOrgMembership`; **pack = o da organização** (`organizations.pack_id`), nunca o do payload; leitura só para os papéis que veem "Gestão de Ondas" no pack; **transição só com `requireOrgAdmin`** e só em onda do pack da organização (onda alheia responde igual a onda inexistente); a trilha registra o papel do vínculo. Sem token: leitura de demonstração somente leitura (estado de exemplo), transição sempre recusada com motivo. Token inválido não cai em demonstração.
- **Tela:** envia só o token; estados novos (negado; aviso "estado de exemplo, ações não gravadas"; papel que só consulta não vê botões).
- **Prova:** 18 testes de unidade (5 mutações do código detectadas) e jornada HTTP real `scripts/integ-local/ondas-authz-journey.ts` **13/13** (sessões reais, 2 organizações, papel/pack/orgId adulterados, sessão forjada, colaborador, organização de outro setor). Navegador local: RH real opera ("Encerrar e selar concluído") e o aviso aparece; C-Level vê 4 ondas, sem botões, com o aviso de só consulta.
- **Limite que a prova não cobre:** o seed de ondas não é por organização (todas as organizações do mesmo setor veem o mesmo exemplo); o isolamento entre organizações de dados reais só se mostra quando houver persistência (Fase 2).
- **Decisão que fica com o founder (item 4 da nota de retomada):** a leitura de demonstração continua aberta (já fica atrás do portão de senha da demonstração); fechá-la é uma linha.

### 6.2 `accept_member_invite` e `provision_organization_from_invite` sem claims JWT (corrigido LOCALMENTE em 01/12, não aplicado em lugar nenhum)
- **Risco:** `v_is_service := (auth.role() = 'service_role')` é NULL sem claims, o bloco de identidade não roda e `p_user_id` é confiado. Alcança só quem tem conexão direta ao banco com EXECUTE; o e-mail do convite ainda precisa casar. Severidade baixa, defesa em profundidade.
- **Autorização (01/12, do usuário, "só local"):** editar `20261128120000` localmente e provar em pilha descartável. **Não** autoriza merge na `main` que leve a migration ao ambiente publicado, aplicação em outro banco, push, publicação nem mudança de secrets.
- **Correção escrita** em `supabase/migrations/20261128120000_member_invite_revoke_reissue.sql` (branch `fix/accept-invite-identidade-local`): `v_is_service BOOLEAN := COALESCE(auth.role() = 'service_role', FALSE);` em `accept_member_invite` e, na mesma migration, `CREATE OR REPLACE` de `provision_organization_from_invite` com o corpo IDÊNTICO ao vigente (`20260726120000`) salvo essa linha. `CREATE OR REPLACE` preserva os GRANT/REVOKE; nenhum privilégio foi tocado.
- **Prova local (pilha descartável, transações com ROLLBACK, mesma função antes e depois):**
| Cenário | `accept_member_invite` antes | depois | `provision_organization_from_invite` antes | depois |
| --- | --- | --- | --- | --- |
| sem claims (conexão direta) | `invalid_token` (identidade **pulada**) | `unauthenticated` | `invalid_token` (identidade **pulada**) | `not_authenticated` |
| `authenticated` de OUTRO usuário | `identity_mismatch` | `identity_mismatch` | `identity_mismatch` | `identity_mismatch` |
| `service_role` (caminho do servidor) | passa o portão | passa o portão | passa o portão | passa o portão |
  Com token inexistente, "passa o portão" aparece como `invalid_token`. A leitura de persistência depois do ROLLBACK confirmou que o "antes" e o "com COALESCE" transitórios não ficaram no banco.
- **Suítes e jornadas reexecutadas na pilha com a migration final aplicada:** `supabase/tests/01` e `02` sem falha (todas as linhas `PROVEN`, `psql` saída 0); `bun scripts/integ-local/run-all.ts`: onboarding 18, mo2 54, q1-review 16, invite-revoke 12, ondas-authz 13 e navegador 42, **155 PASS**, saída 0 (caminho do servidor intacto).
- **Guardas de código:** `member-invite-migration.test.ts` exige o `COALESCE` na última definição de `accept_member_invite` e confere que `provision_organization_from_invite` só difere do corpo vigente nessa linha. Mutação (remover o `COALESCE`) derruba o teste.
- **Impacto no uso legítimo:** nenhum no servidor do app (`service_role` tem claim). Quem chamar por conexão direta (psql, SQL editor, job) passa a precisar de `set_config('request.jwt.claims', '{"role":"service_role"}', true)` antes; `scripts/` e `supabase/` não têm chamada sem claims.
- **Continua sem homologação:** aplicar a migration no ambiente de homologação (autorização própria, ver o runbook D-04); confirmação de e-mail no Auth do projeto (o vínculo convite↔pessoa é por e-mail e só é forte com ela exigida); a migration segue **não aplicada em nenhum banco** que não seja a pilha local descartável.
- **Feito antes só em TypeScript:** `acceptInviteForSession` com dependências injetáveis e `member-invite-accept.identity.test.ts` travam que o RPC recebe SEMPRE o `userId` da sessão.

### 6.3 Comprovado localmente × falta em homologação (item a item)
| Item | Local (29/11, pilha descartável, contas sintéticas) | Falta em homologação |
| --- | --- | --- |
| 0.1 roteiro único | 15/15, 2 organizações | Roteiro completo com alvo de homologação (D-04 e guarda de alvo) |
| 0.2 revogar/reenviar | 12/12 HTTP; navegador (cancelar, reenviar, tela pública); isolamento entre 2 organizações | Migration `20261128120000` aplicada (hoje não aplicada em lugar nenhum), mesma prova, e checagem de assentos com plano real |
| 0.3b rotas por papel | Navegador: colaborador negado nas rotas de RH; RH com persona de colaborador abre as dele | Prova com contas reais de homologação; liderança e SST em navegador (só teste hoje) |
| 0.3b `/ondas` servidor | 13/13 HTTP + navegador (RH e C-Level) | Repetir com organizações reais e, quando houver, ondas persistidas |
| 0.3c | Ícones de ajuda por papel | Menu de demonstração piscando no `AppShell` (Lovable) |
| 1.1 Q1 RH+SST | 16/16 HTTP; COPSOQ pendente visto no navegador | Mesmo percurso em homologação com o SST designado de verdade |
| 2.1 Q2 | Jornada Q2 passou; k ≥ 5 por teste com mutação; navegador (Alfa publicado, Beta "Protegido") | Repetir em homologação; coluna de quem ativou o plano e definição das "oito transições" (decisões) |
| 5.0 Q5 | Contrato e adaptador (testes) | Tela institucional e capa da Academia (aguardam o commit do Codex) |
| Identidade do aceite | Correção SQL escrita e provada localmente em 01/12 (`COALESCE` em `accept_member_invite` e `provision_organization_from_invite`; `supabase/tests/01` e `02`; 155 PASS nas jornadas); teste TS | Aplicar e reprovar em homologação (autorização própria); confirmação de e-mail no Auth |

---

## 7. 3ª onda de 29/11: jornada por perfil, Q5 institucional, Academia

Prova local (pilha descartável, contas sintéticas, 2 organizações). Nada comprovado em homologação.

**Decisões (≤ 3 linhas cada).** Academia: reusar os 4 commits do Codex (`codex/academia-hero-ux`, cherry-pick sem conflito) e ligar `AcademyLearningCases` à página com o papel efetivo (`labRoleForEffectiveRole`); a ligação que o Codex tinha só sem commit estava num academia.tsx antigo e foi refeita sobre o atual. Q5: estender o contrato existente com uma tela de leitura (`/ivo-integral/sintese`) alimentada pelo mesmo carregador e filtro por papel das ações; aprendizagem relatada entra como contagem da própria visão, fora do contrato. Passagem ao próximo ciclo: leitura, porque não há capacidade de gravação prevista para a decisão manter/ajustar/encerrar.

**Jornada por perfil (navegador local).**
| Perfil | Rota | Resultado |
| --- | --- | --- |
| Liderança | `/ondas`, `/sst` | Bloqueio "Acesso restrito ao seu papel — não pertence ao escopo de Líder de Equipe", com volta à visão geral |
| Liderança | `/experimentos`, `/ivo-integral/acoes` | Abre (o pack lista a liderança); ações só as atribuídas |
| Liderança | `/ivo-integral/sintese` | Síntese com as ações das quais é responsável (aviso de escopo) |
| Liderança | `/rh` | Casca abre; o dado real é recusado no servidor (decisão 6 segue aberta) |
| Liderança | `/lider` | **Achado:** abre com conteúdo de demonstração ("Olá, Rafael…", IVO 645) para conta real; não há variante real do dashboard de liderança |
| SST | `/sst`, `/ivo-integral/preparar-q1` | Abre; revisão técnica é etapa distinta da preparação |
| SST | `/ondas` | Vê as ondas, sem botões, com "Seu papel consulta o painel" |
| SST | `/ivo-integral/sintese` | "Acesso não autorizado: a leitura FIB-T por setor é conduzida pelo RH" (texto do servidor, fala de FIB-T) |
| RH Beta | `/ivo-integral/sintese` | Estado vazio próprio; nenhum dado da Alfa |
| RH Alfa | `/academia` | Trilha Q1 a Q5 e casos fictícios identificados, perfil inicial RH; `/ivo-integral/preparar-q1` mostra "Praticar antes da coleta" |
Observação: o menu lateral não foi lido (recolhido); a prova de menu por papel segue sendo a de 0.3b. Uma tentativa por iframe derrubou a sessão por concorrência (artefato do método) e foi refeita por navegação.

**Q5 (`/ivo-integral/sintese`).** Cards separados (execução, decisão, aprendizagem relatada, mudança observada, efeito avaliado) com origem, data e cobertura; "Ainda não avaliado" + próximo passo onde não há avaliação; leitura protegida some sem número; estados carregando, vazio, erro e acesso; sem rolagem horizontal a 375 px; margem inferior para os controles flutuantes. 6 testes de componente e de proposta. Comparado com a `main` (#83): o Q5 de lá é demonstrativo; esta tela usa o contrato institucional.
**Lacunas registradas:** (a) mudança observada fica sempre vazia (não há comparação de leituras publicadas no contrato); (b) efeito avaliado depende de protocolo de eficácia; (c) a decisão manter/ajustar/encerrar não é gravada (sem capacidade prevista); (d) o servidor devolve texto de FIB-T ao SST na síntese; (e) `/lider` com conteúdo de demonstração para conta real.
**Falta em homologação:** todo o percurso acima com contas reais; leitura Q5 com planos persistidos de homologação.

---

## 8. 4ª onda de 30/11: liderança, menu, Q5 e Academia (delta)

Prova local (pilha descartável, contas sintéticas, 2 organizações), navegação sequencial (sem iframes). Nada comprovado em homologação.

**Decisões.** Liderança: entre reusar o dashboard de demonstração, entregar uma visão de leitura ou deixar dependente de produto, escolhida a visão de leitura sobre o contrato já autorizado (`loadFibtActionLoopFn`, filtro `own_actions`); a demonstração fica só para visitante sem sessão. `/rh` e `/lider` para outro papel: manter a decisão vigente (casca aberta, servidor é a autoridade) e acrescentar aviso com volta ao painel próprio; **proposta de restrição adicional segue para decisão de produto (item 6 da retomada)**. Academia: aplicar só o delta `0869189`.

**Liderança (`lider.alfa`).** `/lider` com sessão pendente → "Verificando sua organização…" → "Carregando as ações atribuídas a você…" → visão de trabalho; amostragem a cada 150 ms por 9 s: nenhum quadro com nome, IVO ou cards da demonstração. A visão traz responsabilidade, próximo passo (atenção primeiro), ações atribuídas com revisão, o que acompanhar e nº de registros, e links para registrar nas ações e para a síntese do ciclo. Antes: "Olá, Rafael", IVO 645.
**Menu.** Liderança: sem "Gestão de Ondas" nem SST. SST: "Gestão de Ondas", "Relatórios", "SST & NR-1", "Matriz NR-1", "Drivers de Trabalho", "Pipeline Protegido"; o menu de grupo "Medir" a 1440 px e o menu completo a 1100 px e a 375 px listam o mesmo conjunto, sem rolagem horizontal. A `Síntese do ciclo` não está no menu (item de pack/AppShell, proposta ao Lovable: adicionar `synthesis` ao pack e a `NAV_ROUTES`).
**Entrada direta.** SST em `/lider`: aviso "Este é o painel da liderança…" com "Ir para o meu painel" e recusa "As ações do ciclo são atribuídas às lideranças pelo RH…" (sem FIB-T). Liderança em `/rh`: aviso "Este é o painel do RH…" com volta. Liderança em `/ondas` e `/sst`: "Acesso restrito ao seu papel".
**Q5.** SST em `/ivo-integral/sintese`: recusa específica da síntese com próximo passo; estados vazios com rótulos distintos ("Sem registro", "Leitura protegida", "Sem comparação disponível", "Ainda não avaliado").
**Academia (delta 0869189 aplicado).** Liderança abre com perfil "Liderança"; Q2 liderança: cenário → aplicação → resposta → cartão de revisão com "Competência: Organizar a escuta e dar retorno à equipe" → resposta → "Ver fonte e limites da revisão" (Edmondson, 1999, com limites) → "Lembrei com esforço" → "Próxima revisão em 01/12/2026", salva por perfil no navegador. "Por que isso importa?": `<dialog>` com X de 44 px, Escape fecha e o foco volta ao botão. Exercícios identificados como fictícios.
**Limitações.** Menu de grupo em 1100 px vira menu completo (breakpoint do shell). A revisão da Academia fica no navegador (sem persistência institucional). Aprendizagem individual separada dos registros institucionais: a revisão não entra no Q5.
**Falta em homologação:** tudo acima com contas reais; leitura com planos persistidos; decisão sobre restringir as cascas.

## 9. 5ª onda de 30/11: fechamento do ciclo (jornada por papel, menu Q5, delta da Academia)

Prova local (pilha descartável, contas sintéticas, 2 organizações, navegação sequencial). Nada comprovado em homologação.

**Decisões.** Liderança: a ação prioritária passa a abrir o painel (antes vinha o texto de responsabilidade); o texto desce para depois do cartão. Menu: item `synthesis` proposto em commit próprio (pack + `NAV_ROUTES` + grupo Agir), papéis RH_ADMIN, CHRO e LIDER_EQUIPE, igual ao contrato do servidor; `ef3e3bb` segue intacto para revisão do Lovable. Academia: aplicados só `be911a4` e `b653c84` (cherry-pick, um conflito de estado inicial resolvido mantendo o papel efetivo da sessão). Restrição das cascas `/rh` e `/lider`: segue decisão de produto, sem alteração.

**Jornada por papel (Alfa; Beta só nos isolamentos já provados em §7).**
| Papel | Passo | Resultado |
| --- | --- | --- |
| Liderança | `/lider` | "Verificando acesso…" → visão de trabalho; próximo passo e os dois links (registrar, síntese) antes do texto; sem dado de demonstração |
| Liderança | `/ivo-integral/acoes` | 3 ações atribuídas; evidência de execução gravada na ação "Aplicação da prática aprovada" (o campo recarregou com o registro) |
| Liderança | `/ivo-integral/sintese` | A evidência aparece como "1 evidência(s)" na execução; aprendizagem "Sem registro"; mudança observada "Sem comparação disponível"; efeito "Ainda não avaliado"; propostas de manter com responsável, revisão e pergunta do novo ciclo; aviso "você vê as ações das quais é responsável" |
| RH Alfa | `/ivo-integral/sintese` | Mesma síntese sem o aviso de escopo (visão da organização); 4 propostas |
| RH Alfa | menu | "Síntese do ciclo" no grupo Agir |
| Liderança | menu desktop e 375 px | "Síntese do ciclo" listada; sem rolagem horizontal; no 375 px os controles flutuantes cobrem o canto direito do texto, e o conteúdo segue alcançável pela rolagem |
| SST | `/ivo-integral/sintese` | Recusa genérica do shell ("não pertence ao escopo de Profissional SST"); com o item no pack o guard responde antes da página, então o texto específico da §8 (com próximo passo) deixa de aparecer; item ausente do menu |
| Colaborador | `/ivo-integral/sintese` | Mesma recusa genérica; item ausente do menu |
| SST e colaborador | `/devolutiva` | Abre com conteúdo rotulado "Q3 PERMA+V · demonstração" (IVO 618); a cerimônia real depende da capability DEVOLUTIVA e não foi exercida |
**Lacunas registradas.** (a) a devolutiva que chega à equipe hoje, nesta pilha, é a demonstração rotulada; o fluxo real não foi provado; (b) o texto específico da síntese para SST fica oculto pelo guard se o item entrar no pack (ganho: uma regra só; custo: mensagem menos útil, a decidir no review); (c) pousio pós-login: SST e colaborador entram em `/colaborador` e liderança também antes de ir a `/lider` por URL (não investigado nesta rodada); (d) o nome mostrado é a parte local do e-mail enquanto não houver nome de exibição.
**Academia.** Testes de `src/app/academia`: 45 passam com os dois commits. O percurso Q2 → fonte → retomar prática com o perfil do cartão → voltar à revisão e o segundo cenário do Q5 estão cobertos por teste de componente; **não** reabertos em navegador nesta rodada (a prova de §8 cobriu o cartão e o diálogo).
**Falta em homologação:** tudo acima com contas reais, a devolutiva real, a decisão sobre o item no menu e sobre as cascas.

### Encaixe da Bem-Estar TV (contrato mínimo)
Ponto de entrada: card em `/academia` (pack empresarial) → `/bem-estar-tv`. Reuso: hero fotográfico da Academia (`academia-lab-q2.webp`), ficha de evidência (`employeeVoiceEvidence`, fonte, limites, nível), agendador de revisão espaçada (`engine/learning/sm2-engine.ts`) e prática por perfil (Q2). Contrato mínimo da recomendação: `{ perfil, etapa (Q1–Q5), motivo (basis: sinal agregado | fase e papel | tema escolhido | curadoria geral), fonte (id do episódio + versão da ficha + identificador do provedor), direitos por ativo }`; só dado agregado autorizado entra como sinal, e sem leitura utilizável a recomendação cai para fase e papel e diz isso. Implementação própria na branch `feat/bem-estar-tv` (documentos em `docs/vitalos/bem-estar-tv/`); capa, player, legenda, transcrição e uso em IA dependem de autorização por conteúdo.

## Fontes internas

- [Continuidade do dashboard](MACRO_ONDA_DASHBOARD_CONTINUIDADE_2026-11-25.md)
- [Roteiro de convite](ROTEIRO_TESTE_CONVITE_ORG_FICTICIA_2026-11-23.md)
- [Checklist de liberação Q2](CHECKLIST_LIBERACAO_PILOTO_Q2_2026-11-23.md)
- [Prontidão por lente](MO3_LENTES_2026-11-21.md)
