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
| Gate | Verde (ver acima) |
| 0.2 revogar/reenviar convite | Migration `20261128120000` escrita, provada no banco local descartável (SQL) e ponta a ponta pelas server functions (12/12, `invite-revoke-journey.ts`). Painel `MemberInvitesPanel` + contêiner `MemberInvitesAdmin` prontos e testados, NÃO ligados ao `/admin`. **Migration AUTORIZADA pelo founder (28/11) para chegar à `main` por merge do PR; revisada contra as definições vigentes (ver matriz). Merge exige antes #84 e #85 e decisão de ordem; não executado.** |
| 0.3b | Parcial: rotas de demonstração abrem para colaborador real. Módulo `routeGuardNavId` + teste prontos; falta a linha no `AppShell` (nota ao Lovable). |
| 0.3c | Ícones de ajuda por papel efetivo feitos; `AppShell` sem piscar menu de demo é do Lovable. |
| 1.1 Q1 RH + SST | Prova local 16/16 (`q1-review-journey.ts`). O motivo da pendência COPSOQ tem teste de componente; falta vê-lo em navegador. |
| 2.1 Q2 | Parcial: jornada sintética passou; supressão k ≥ 5 provada na projeção; não há exportação do Q2. Lacuna: ativação do plano grava `activated_at` sem quem ativou. "Oito transições" não está definido em nenhum doc. |
| 0.1 | Roteiro único em prova local: `scripts/integ-local/onboarding-journey.ts` (15/15, 2 organizações). Homologação depende de D-04. |
| 5.0 Q5 | Não iniciado de propósito: sobreposição com #78/#80/#81/#82. |

## Decisões que só o founder toma (nenhuma foi presumida)
1. Migration `20261128120000` na `main`: houve autorização verbal do founder na sessão de 28/11, mas a passagem de bastão a lista como pendente. **Tratar como NÃO resolvida: reconfirmar com o founder, com a ordem #84 → #85 → #86 à vista, antes de qualquer merge.**
2. D-04: ambiente de homologação e contas de teste.
3. Ordem de merge: #84, depois #85 e #86 com rebase.
4. `/ondas`: manter a demonstração aberta a visitante sem sessão ou endurecer o servidor.
5. Registrar quem ativou o plano (migration) e definir o que são as "oito transições".
6. Dashboards-casa (`/rh`, `/lider`, `/clevel`): restringir a casca por papel ou não.

## Fila ao voltar (ordem)
1. Push da branch (commits locais desta onda) e atualização da descrição do PR #86.
2. Lovable: linha de `routeGuardNavId` no `AppShell` (+ QA da nota) e `<MemberInvitesAdmin />` no `/admin`.
3. Com D-04: provas 0.1, 0.3b em navegador, 1.1 e 2.1 em homologação.
4. Depois de #78/#80–#82 resolvidos: 5.0.
