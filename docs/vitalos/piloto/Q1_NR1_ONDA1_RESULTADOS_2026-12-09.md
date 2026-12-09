# Q1 · NR-1 · Onda 1 (E1–E5) · Resultados · 09/12/2026

Escopo autorizado: desenvolvimento local e ensaio com dados sintéticos. Fora: migration em ambiente compartilhado, coleta real, merge, push na `main`, publicação/deploy. Coleta real do Q1 continua bloqueada; pré-teste Q1–Q2 preservado (nenhuma suíte existente foi alterada).

## Base

- Worktree irmão `..\vitalos-q1-nr1-onda1`, branch local `feat/q1-nr1-onda1`, **sem push**.
- **Base `bf53a2e`** = candidato empresarial `d31767f` (código `3a155ae`) + composição da Academia (`integ/academia-composicao-2026-12-02`); é a mesma base da branch Q3–Q4.
- Justificativa: a branch Q3–Q4 (`ad8f6ed`) só acrescenta criação atômica de onda, `db-adapter`, `wave-admin` e a migration `20261209120000` ainda não aplicada em ambiente compartilhado; não toca `src/domain/survey`, `src/engine/nr1` nem `capsule-aggregator`. Partir dela acoplaria esta onda a uma migration pendente. Partir de `bf53a2e` traz a Academia que o E5 usa e não depende do trabalho Q3–Q4.
- SHA inicial `bf53a2e` · manhã: código e provas `78d15e7` · tarde: **SHA final de código `e6fb5b9`** (este documento e as capturas vêm no commit seguinte, só documentação).

## Estado conferido antes de codar

Confere com o esperado: forma II-Br curta, soma por dimensão, só 1B invertido, ofensivos e brancos pendentes, devolutiva sem semáforo; coleta bloqueada; `WAVE_K_ANON_MIN = 5`; probabilidade só pela carga (`probabilityFromLoad`); severidade estrutural pelo crosswalk; matriz 4×4 (1..16) com comentário "5×5 reduzida" (corrigido). A bateria servida `br-medio.estrutural.1` não foi tocada.

## Matriz por nível de evidência

Legenda de prova: **U** teste unitário · **S** caso sintético versionado · **C** teste de componente (happy-dom) · **N** navegador real · **—** não se aplica · **NP** não provado.

| Épico / exigência | Motor puro | Domínio / registro | Servidor | Banco descartável | Tela / navegador | Documento |
|---|---|---|---|---|---|---|
| E1 sentinela · 1.5.4.2, Lei 14.457 | `sentinel-triage-engine` — U, S (9 casos, gatilho "qualquer sim", 300 populações de indistinguibilidade) | `…sentinel-cases.json` v2 (sintético) e contrato real desligado — S, U | `sentinel-triage.server.ts` + visão do SST em `onda1-role-view.server.ts` — U | — (população sintética no servidor; nenhuma tabela nova) | C + **N** (SST, 320 px: direta e por diferença) | decisão E1 |
| E2 critérios · 1.5.4.4.2.2 | `q1-criteria.v1` lido por `pgr-engine` — U (pin do comportamento anterior) | gerador do documento + `methodStatus` dos cortes — U | — | — | tela do SST cita `q1-criteria.v1` — C, N | `Q1_CRITERIOS_V1.md` gerado com seção 6 (fontes, hashes, classificação, lacunas); paridade — U |
| E3 cobertura · 1.5.3.3 | `coverage-engine` — U (500 cenários de supressão secundária; referência sem efeito no risco) | textos sem "representatividade" — C | adesão calculada e suprimida no servidor, sem contagens — U | contas e papéis reais na pilha descartável; contagens ainda das fixtures | C + **N** (liderança e SST, 320 px) | decisão E3 |
| E4 inventário · 1.5.4.3.1, 1.5.7.3 | `inventory-draft-engine` — U | 13 fatores **conferidos com o guia oficial do MTE** (p. 7, hash) — U, C | inventário só na visão do SST — U | — | C + **N** (SST, 320 px; tabela rola no próprio quadro) | decisão E4 |
| E5 devolutiva e trilha · 1.5.3.3, 1.5.5.1.3 | — | `q1-formative-feedback`, `q1-gro-trail`, `q1-onda1-audience` — C, U | papel resolvido pelo perfil da sessão; esquema recusa papel do cliente — U | perfis COLABORADOR, LIDER_EQUIPE, SST_PROFISSIONAL e RH_ADMIN reais na pilha | C + **N** (três papéis autenticados, 320 px) | decisão E5 |
| Rota `/inventario-q1-rascunho` | — | — | `loadOnda1RoleViewFn` (POST, `.strict()`) | sessão real (link mágico local) | C (4 estados + recusa) + **N** (sem sessão → `/entrar`; RH recusado) | — |

Prova estática da manhã (harness sem `AuthGate`): `provas/q1-nr1-onda1/trilha-gro-sst-320px.jpg`. A prova autenticada da tarde está abaixo.

## Ensaio autenticado por papel · 320 px · SHA `e6fb5b9`

Pilha descartável **separada da Q3–Q4**: projeto Compose `vitalos-q1nr1-onda1`, API `127.0.0.1:57931`, banco `127.0.0.1:57932`, correio `127.0.0.1:57934`, auth e REST não publicados (guard ok); cadeia do checkout aplicada (73 migrations, 2 exclusões históricas, compensações de lineage). App deste checkout em `127.0.0.1:8095` com `--no-env-file` e variáveis locais explícitas; **preflight: `runtime=local banco=local projeto=(local)`** antes de abrir o app. O `.env` rastreado não foi alterado nem usado como destino. Contas sintéticas criadas pela jornada `mo2` (`@integ.test`). Navegador: Edge headless por CDP, 320×800, toque; destinos observados só `localhost:8095` e `127.0.0.1:57931`.

Jornada repetível: `scripts/integ-local/q1-nr1-onda1-journey.ts` (portas da pilha padrão; rodada com cópia parametrizada para as portas acima). Resultado: **25 de 25 verificações**, saída 0.

| Papel (perfil) | O que recebe do servidor | Separação | Supressão | 320 px |
|---|---|---|---|---|
| Sem sessão | nada | rota redireciona para `/entrar` | — | — |
| Trabalhador (`COLABORADOR`) | devolutiva do grupo + "Como o trabalhador participa" | sem seletor de papel; sem adesão, grupos, inventário, quadro, triagem, critérios ou atalho do SST; `?cenario=diferenca` não muda nada | nenhum dado por grupo chega | sem rolagem horizontal |
| Liderança (`LIDER_EQUIPE`) | devolutiva + adesão por grupo | sem inventário, quadro, triagem ou critérios | A 70%; **C protegido (n = 3, direta)**; **B protegido (por diferença: total − A revelaria C)**; total 59% com aviso demonstrativo; nenhuma contagem na tela nem na resposta | sem rolagem horizontal |
| SST (`SST_PROFISSIONAL`) | todas as seções | quadro com os 13 fatores conferidos | triagem sintética: A "há relato a acolher", B "sem relato", **C "Protegido… nada é dito sobre relatos"**; cenário `diferenca` (só C com "sim"): **total "Não divulgado: revelaria, por diferença"**; linha de C idêntica nos dois cenários | página sem rolagem horizontal; a tabela rola no próprio quadro |
| RH (`RH_ADMIN`) | recusa | "aberto a trabalhador, liderança e SST" | nenhum dado | — |

Capturas: `provas/q1-nr1-onda1/onda1-trabalhador-320.png`, `onda1-lideranca-320.png`, `onda1-sst-320.png`, `onda1-sst-diferenca-320.png` (página inteira; a barra inferior fixa aparece sobre o conteúdo por causa da captura de página inteira).

Limite honesto: as contagens por grupo e a população da triagem continuam **sintéticas, em fixtures do servidor**; o banco descartável provou sessão, perfil e papel, não leitura de respostas. Coleta real do Q1 segue bloqueada.

## Resultado · SHA executado

Todo resultado abaixo cita o SHA em que rodou. Referência da regressão Q1–Q2: **155 testes em 24 arquivos** (lista abaixo).

| Resultado | SHA executado | Números |
|---|---|---|
| `bun run gate` (testes, paridade de schema, `tsc --noEmit`, varredura de segredos) | `e6fb5b9` | 5139 testes / 453 arquivos, 0 falhas; saída 0 |
| `bun run build` | `e6fb5b9` | verde |
| Jornada autenticada por papel, 320 px (`q1-nr1-onda1-journey.ts`) | `e6fb5b9` | 25 / 25, saída 0 |
| Regressão Q1–Q2 (24 arquivos sem alteração desde `bf53a2e`) | `e6fb5b9` | **155 / 0 falhas** |
| Testes focados NR-1 (`src/components/nr1`, `src/domain/nr1`, `src/lib/nr1`, `src/engine/nr1`, `src/app/academia`) | `64c5499` | 270 / 0 falhas |
| Varredura de segredos antes do push | `200da57` | nenhuma credencial nem identificador real |
| Push para revisão (`feat/q1-nr1-onda1`, sem PR, sem merge) | remoto `200da57` | `git ls-remote` = `200da57ebc6ab86dff33a8a133b557025a67baf7` |
| Gate da manhã | `78d15e7` | 5118 / 452, 0 falhas |
| Regressão da manhã (seleção não registrada; substituída pela referência de 155) | `78d15e7` | 170 / 26 arquivos, 0 falhas |

<details><summary>Arquivos da regressão Q1–Q2</summary>

- `src/app/academia/Q2LearningCase.test.tsx`
- `src/app/academia/q1-evidence-evaluation.test.ts`
- `src/app/academia/q1-evidence-search.test.ts`
- `src/components/ivo/CopsoqPreparationNotice.test.tsx`
- `src/components/ivo/Q1PreparationWorkspace.test.tsx`
- `src/components/ivo/Q1SyntheticFeedbackPreview.test.tsx`
- `src/components/ivo/Q2JourneyOrientation.test.tsx`
- `src/components/ivo/SstQ1ReviewShortcut.test.ts`
- `src/domain/help/contextual-help-q1q2.test.ts`
- `src/domain/ivo/q2-learning-curation.test.ts`
- `src/domain/survey/copsoq-ii-br-short-2021.cases.test.ts`
- `src/domain/survey/copsoq-ii-br-short-2021.reference.test.ts`
- `src/domain/survey/copsoq-instrument-manifest.test.ts`
- `src/domain/survey/q1-preparation.test.ts`
- `src/domain/survey/q1-synthetic-feedback.test.ts`
- `src/domain/survey/q1-technical-review.test.ts`
- `src/features/guide/Q2DemoWalkthrough.test.tsx`
- `src/features/landing/data/landing-copy.copsoq-truth.test.ts`
- `src/lib/env/q1-browser-proof-local-target.test.ts`
- `src/lib/ivo/ivo-q2-reading.projection.test.ts`
- `src/lib/ivo/q1-preparation.server.test.ts`
- `src/lib/ivo/q1-q2-contract.test.ts`
- `src/lib/pdf/q1-preparation-pdf.test.ts`
- `src/mocks/copsoq-crosswalk-consistency.test.ts`

</details>

## Decisões pendentes

Ver `docs/vitalos/decisions/Q1_NR1_PENDENCIAS_2026-12-09.md`. Resolvidos à tarde: gatilho sintético (qualquer "sim"), 60% demonstrativo, conferência dos 13 fatores, prova em banco descartável e rota autenticada. Principais pendentes:
- **P-E1-1 calibração da triagem para a coleta real** (fundadora + SST): contrato real desligado até lá.
- **P-E2-2 revisão metodológica dos cortes** 40/60/75, 4/8/12 e prazos, classificados como critério interno sem sustentação em fonte oficial; **P-E2-3** três lacunas frente à NR-1 (exigem `q1-criteria.v2`).
- P-E4-5 listagem do guia é exemplificativa; P-E5-4 visão do RH; P-E4-4 menu; P-E5-2 validação com pessoas reais.

## Objeção mais forte da banca, por épico

- **E1 · encarregado LGPD:** mesmo um sinal binário sobre grupo pequeno, somado a informação externa, pode localizar alguém; as barreiras são estruturais, mas o acesso à tela precisa de regra (P-E1-3).
- **E2 · auditor fiscal:** os cortes 40/60/75 e 4/8/12 não têm fonte externa; o documento agora os classifica como critério interno pendente e lista três lacunas frente à NR-1.
- **E3 · psicometrista:** adesão não mede viés de não resposta; a tela não conclui representatividade.
- **E4 · auditor fiscal:** a lista foi conferida com o guia oficial, mas é exemplificativa; perigos próprios da organização ainda não têm entrada (P-E4-5).
- **E5 · designer de aprendizagem:** teste de componente prova exibição, não entendimento.

## Como retomar

`git -C "..\vitalos-q1-nr1-onda1" log --oneline bf53a2e..HEAD`. Branch enviada só para revisão em 09/12/2026 (remoto `200da57`, https://github.com/minhafelicidadebr/vitalos-minha-felicidade-julho/tree/feat/q1-nr1-onda1); sem PR, merge ou publicação. Commits posteriores a `200da57` são locais até nova autorização. Especificação da próxima rodada: `docs/vitalos/decisions/Q1_NR1_ONDA2_ESPECIFICACAO_2026-12-09.md`. Para remover o worktree: `git worktree remove ..\vitalos-q1-nr1-onda1` (a branch local continua).
