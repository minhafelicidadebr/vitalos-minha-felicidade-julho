# Retomada — VitalOS Empresarial, fim da onda autônoma de 28/11/2026

Branch `feat/empresarial-onda0-claude` (PR #86, rascunho, base `feat/empresarial-papel-efetivo-academia`).
Gate no último commit: `bun run gate` verde. Detalhe por item: `docs/vitalos/piloto/PRONTIDAO_VITALOS_EMPRESARIAL.md`.

## Método desta onda (limites firmes, sem pedir aprovação a cada passo)
Pode, sem perguntar: ler, editar e criar arquivos na branch, rodar o gate, subir/derrubar a pilha local
descartável (`scripts/integ-local`, loopback, dados sintéticos), commitar localmente, escrever notas.
Não faz, nunca sem decisão do founder: push, PR/merge, tocar a `main`, aplicar migration fora do banco local
descartável, produção, SQL de escrita em dado real, editar `AppShell`/`admin.tsx` (Lovable), mexer em #65 #67
#68 #69 #72 #78 #80 #81 #82. Decisão de produto nunca é inventada: vira pendência escrita.

## Estado
| Item | Situação |
| --- | --- |
| Gate | Verde no commit de código `8ff580d`: saída 0; 4887 testes em 419 arquivos, 0 falhas; paridade de schema ok; tsc limpo; varredura de segredos sem achados (sem artefato de build para varrer) |
| Commit para o Lovable | `ef3e3bb8b92737872f41f24d9a8bfe0b51ed5b42` (AppShell + `/admin`, 2 arquivos, +20/−2), isolado, sem mudança desde então. Dependências: `route-policy.ts` e `MemberInvitesAdmin` já estão neste branch. |
| `/ondas` servidor | Feito e provado local (18 testes + jornada HTTP 13/13 + navegador). Ver matriz §6.1. |
| Identidade do aceite | TS travado por teste; **SQL corrigido LOCALMENTE em 01/12** (autorização "só local"), provado em pilha descartável e **não aplicado em lugar nenhum**; falta homologação e a decisão sobre o merge (matriz §6.2). |
| 0.2 revogar/reenviar convite | Migration `20261128120000` escrita, provada no banco local descartável (SQL) e ponta a ponta pelas server functions (12/12, `invite-revoke-journey.ts`). Painel `MemberInvitesPanel` + contêiner `MemberInvitesAdmin` prontos e testados, NÃO ligados ao `/admin`. **Migration NÃO autorizada para a `main`: o founder confirmou em 29/11 que ainda não autoriza o merge que a aplicaria; revisada contra as definições vigentes (ver matriz). Ordem proposta #84 → #85 → #86; nada executado.** |
| 0.3b | Política de rota adotada no `AppShell` em `ef3e3bb` (para revisão do Lovable) e provada em navegador local: colaborador real negado nas rotas de RH, RH real abre as dele. Casca das casas por papel (`/rh`, `/lider`, `/clevel`) segue aberta (decisão 6). Liderança e SST só por teste. |
| 0.3c | Ícones de ajuda por papel efetivo feitos; `AppShell` sem piscar menu de demo é do Lovable. |
| 1.1 Q1 RH + SST | Prova local 16/16 (`q1-review-journey.ts`). O motivo da pendência COPSOQ tem teste de componente; falta vê-lo em navegador. |
| 2.1 Q2 | Parcial: jornada sintética passou; supressão k ≥ 5 provada na projeção; não há exportação do Q2. Lacuna: ativação do plano grava `activated_at` sem quem ativou. "Oito transições" não está definido em nenhum doc. |
| 0.1 | Roteiro único em prova local: `scripts/integ-local/onboarding-journey.ts` (15/15, 2 organizações). Homologação depende de D-04. |
| 5.0 Q5 | Contrato de evidências e adaptador feitos (testes); #78/#80/#81/#82 já entraram na `main` pelo #83. Faltam a tela institucional e a capa da Academia (aguardam o commit do Codex). |

## Decisões que só o founder toma (nenhuma foi presumida)
1. Migration `20261128120000` na `main`: **NÃO autorizada.** Em 29/11 o founder respondeu que a ordem #84 → #85 → #86 é só a proposta e que ainda não autoriza o merge que aplicaria a migration. Sem essa autorização, nenhum merge.
2. D-04: ambiente de homologação e contas de teste.
3. Ordem de merge: #84, depois #85 e #86 com rebase.
4. `/ondas`: **servidor endurecido em 29/11** (papel e organização da sessão; pack da organização; transição só de admin). A leitura de demonstração segue aberta e somente leitura, atrás do portão de senha da demonstração. Decidir apenas se a leitura de demonstração deve fechar também (uma linha).
5. Registrar quem ativou o plano (migration) e definir o que são as "oito transições".
6. Dashboards-casa (`/rh`, `/lider`, `/clevel`): restringir a casca por papel ou não.
7. **Correção SQL de `accept_member_invite` e `provision_organization_from_invite` sem claims JWT: ESCRITA em 01/12 só localmente** (branch `fix/accept-invite-identidade-local`, `COALESCE` na `20261128120000`), provada em transação e com `supabase/tests/01` e `02` e 155 PASS nas jornadas locais. **Segue exigindo** autorização específica para aplicar em qualquer banco, para o merge que leve a migration ao ambiente publicado e para push.

## Merge: decisão devolvida ao founder
Ordem proposta **#84 → #85 → #86**. A migration `20261128120000` **continua sem autorização para chegar à `main`** (o founder disse que ainda não autoriza o merge que a aplicaria; o Lovable aplica migrations ao sincronizar a `main`). Nada foi enviado, mesclado ou publicado.

## Fila ao voltar (ordem)
1. Push da branch (commits locais desta onda) e atualização da descrição do PR #86 — só com pedido explícito do founder.
2. Lovable: linha de `routeGuardNavId` no `AppShell` (+ QA da nota) e `<MemberInvitesAdmin />` no `/admin`.
3. Com D-04: provas 0.1, 0.3b em navegador, 1.1 e 2.1 em homologação.
4. Depois de #78/#80–#82 resolvidos: 5.0.
