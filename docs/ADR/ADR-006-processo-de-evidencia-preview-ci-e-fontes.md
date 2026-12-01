# ADR-006: Processo de evidência — preview guardado, gate em PR empilhado, jornada de navegador e fonte sem resumo conferido

**Status:** Aceito pela equipe de desenvolvimento em 01/12/2026 (decisões já implementadas nas branches `chore/assertividade-dev-ci-e2e` e `feat/academia-ciencia-em-pratica`; revisão do Lovable pendente no que toca o shell)
**Data:** 2026-12-01
**Relacionado:** `docs/AMBIENTES_E_DEPLOY.md` · `.github/workflows/gate.yml` · `scripts/integ-local/README.md` · `docs/vitalos/academia/CIENCIA_EM_PRATICA_PILOTO.md` · `docs/vitalos/piloto/RUNBOOK_HOMOLOGACAO_D04.md`

## 1 · Problema

A prova de que uma entrega funciona dependia de execução manual e de atenção individual. Quatro riscos concretos apareceram em 30/11/2026:

1. `bun run dev` (que é `vite dev`, exceção do sandbox do Lovable) lê o `.env` versionado, cujo `VITE_SUPABASE_URL` aponta para produção. O preview do Claude Code usava esse comando.
2. O gate do CI só rodava em PRs com base `main`. PRs empilhados (#84 → #85 → #86) ficavam sem nenhum check.
3. As provas de navegador eram manuais e não se repetiam.
4. Uma ficha científica podia afirmar um resultado sem que o resumo da fonte tivesse sido lido.

## 2 · Alternativas e decisões

| Tema               | Alternativas                                                                                                                          | Decisão                                                                                                                                      | Motivo                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Preview            | (a) trocar o `dev` por `dev:checked`; (b) manter `dev` e confiar em quem executa; (c) `launch.json` só com caminhos guardados         | **(c)** `dev:checked` (preflight recusa produção) e a pilha descartável (`--no-env-file`), com teste que impede o retorno do `dev` sem trava | O `dev` sem trava é exceção registrada e testada para o sandbox do Lovable; mexer nele exige revisão deles         |
| CI                 | (a) manter `branches: [main]`; (b) rodar em PR de qualquer base; (c) acrescentar push em todas as branches                            | **(b)**                                                                                                                                      | O job é inerte (sem secrets, URLs `.invalid`), então ampliar o gatilho não amplia acesso; (c) duplicaria execuções |
| Prova de navegador | (a) Playwright; (b) CDP com Edge headless, sem dependência nova; (c) manual                                                           | **(b)** `bun run e2e:integ`                                                                                                                  | Reusa `scripts/ivo-cdp.ts`; sem baixar navegador nem alterar o lockfile; só loopback                               |
| Fonte científica   | (a) escrever pelo que se conhece; (b) afirmar só o que o resumo lido sustenta e marcar a ficha como pendente quando não houver resumo | **(b)** campo `abstractChecked` por fonte e teste                                                                                            | Evidência não conferida não vira afirmação                                                                         |

## 3 · Consequências

- Positivas: o risco de apontar o app para produção por descuido deixa de depender de atenção; PRs empilhados passam a ter check; a jornada de navegador detecta regressão (mutações de UI a derrubam) e já achou dois defeitos do shell (tema claro perdido ao recarregar; movimento reduzido do sistema ignorado após a primeira visita).
- Custos: a jornada de navegador exige Docker, a pilha e o Edge, e **não roda no CI** ainda; o gate ampliado consome mais minutos de CI.
- Aberto: levar a jornada ao CI (Chrome em runner Linux), primeiro como informativa; runner de homologação com guarda de alvo remoto (ver o runbook, L-3).

## 4 · Fora de escopo

Merge, publicação, migration `20261128120000`, SQL de `accept_member_invite`, secrets e qualquer acesso a banco do projeto seguem como decisões separadas, com autorização específica.
