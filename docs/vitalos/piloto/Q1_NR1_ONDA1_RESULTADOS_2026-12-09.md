# Q1 · NR-1 · Onda 1 (E1–E5) · Resultados · 09/12/2026

Escopo autorizado: desenvolvimento local e ensaio com dados sintéticos. Fora: migration em ambiente compartilhado, coleta real, merge, push na `main`, publicação/deploy. Coleta real do Q1 continua bloqueada; pré-teste Q1–Q2 preservado (nenhuma suíte existente foi alterada).

## Base

- Worktree irmão `..\vitalos-q1-nr1-onda1`, branch local `feat/q1-nr1-onda1`, **sem push**.
- **Base `bf53a2e`** = candidato empresarial `d31767f` (código `3a155ae`) + composição da Academia (`integ/academia-composicao-2026-12-02`); é a mesma base da branch Q3–Q4.
- Justificativa: a branch Q3–Q4 (`ad8f6ed`) só acrescenta criação atômica de onda, `db-adapter`, `wave-admin` e a migration `20261209120000` ainda não aplicada em ambiente compartilhado; não toca `src/domain/survey`, `src/engine/nr1` nem `capsule-aggregator`. Partir dela acoplaria esta onda a uma migration pendente. Partir de `bf53a2e` traz a Academia que o E5 usa e não depende do trabalho Q3–Q4.
- SHA inicial `bf53a2e` · SHA final de código e provas `78d15e7` (este documento vem no commit seguinte, só documentação).

## Estado conferido antes de codar

Confere com o esperado: forma II-Br curta, soma por dimensão, só 1B invertido, ofensivos e brancos pendentes, devolutiva sem semáforo; coleta bloqueada; `WAVE_K_ANON_MIN = 5`; probabilidade só pela carga (`probabilityFromLoad`); severidade estrutural pelo crosswalk; matriz 4×4 (1..16) com comentário "5×5 reduzida" (corrigido). A bateria servida `br-medio.estrutural.1` não foi tocada.

## Matriz por nível de evidência

Legenda de prova: **U** teste unitário · **S** caso sintético versionado · **C** teste de componente (happy-dom) · **N** navegador real · **—** não se aplica · **NP** não provado.

| Épico / exigência | Motor puro | Domínio / registro | Servidor | Banco descartável | Tela / navegador | Documento |
|---|---|---|---|---|---|---|
| E1 sentinela · 1.5.4.2, Lei 14.457 | `sentinel-triage-engine` — U, S (8 casos + 300 populações de indistinguibilidade) | `…sentinel-cases.json` v1 — S | `sentinel-triage.server.ts` (injetado, sem rota) — U | NP (sem tabela nova, por decisão) | só aviso "desligado" — C | decisão E1 |
| E2 critérios · 1.5.4.4.2.2 | `q1-criteria.v1` lido por `pgr-engine` — U (pin do comportamento anterior) | gerador do documento — U | — | — | — | `Q1_CRITERIOS_V1.md` gerado; paridade cálculo × documento — U |
| E3 cobertura · 1.5.3.3 | `coverage-engine` — U (500 cenários de supressão secundária) | textos sem "representatividade" — C | NP (contagem por recorte vinda do servidor ainda não ligada) | NP | C + N (320 px, sem rolagem horizontal) | decisão E3 |
| E4 inventário · 1.5.4.3.1, 1.5.7.3 | `inventory-draft-engine` — U | quadro de 13 fatores (lista **pendente de conferência**) — U | NP | NP | C + N (tabela rola dentro do contêiner) | decisão E4 |
| E5 devolutiva e trilha · 1.5.3.3, 1.5.5.1.3 | — | `q1-formative-feedback`, `q1-gro-trail` — C | — | — | C (3 papéis × próximo passo e participação) + N (troca de papel, foco) | decisão E5 |
| Rota `/inventario-q1-rascunho` | — | — | — | — | C (4 estados); N **NP** na rota autenticada | — |

Prova no navegador: harness estático local (127.0.0.1) com os componentes reais e o CSS do build, sem `AuthGate`; 320 px sem rolagem horizontal; alvos de toque ≥ 44 px; troca de papel com foco preservado. Captura: `provas/q1-nr1-onda1/trilha-gro-sst-320px.jpg`. A rota autenticada não foi aberta: o `.env` rastreado aponta para o backend de produção (servidor de desenvolvimento encerrado assim que isso apareceu; nenhuma requisição saiu do localhost) e o Docker Desktop não iniciou, então a pilha descartável não subiu.

## Gate e regressão (SHA `78d15e7`)

- `bun run gate`: **5118 testes / 452 arquivos, 0 falhas**; `parity` ok; `tsc --noEmit` limpo; `secret-scan` ok; saída 0.
- `bun run build`: verde (rodado em `94f5538`, antes só de documentos e do ajuste de frase).
- Regressão Q1–Q2 (26 arquivos existentes, inalterados): **170 / 0 falhas**. Motores NR-1/evolução que consomem a matriz (pgr, reavaliação, documento PGR, ponte do plano, evolução): **126 / 0**.

## Decisões pendentes

Ver `docs/vitalos/decisions/Q1_NR1_PENDENCIAS_2026-12-09.md`. Principais:
- **P-E1-1 calibração por tipo da sentinela** (fundadora + SST): mapa item → tipo e limiar; na II-Br os itens 20–23 são 0–1, então "a partir de às vezes" exige outra forma de resposta. Motor desligado até lá.
- **P-E4-1 lista dos 13 fatores** não conferida com o texto oficial do guia do MTE (não localizado no gov.br em 09/12); tela avisa.
- P-E2-2 justificativa dos cortes; P-E3-1 referência de 60%; P-E4-4 menu e guarda da rota (AppShell do Lovable); P-E5-2 validação com pessoas reais; P-OP-1 prova em banco descartável.
- Empates < 10% registrados: P-E2-1 (8,6%) e P-E5-1 (7,6%).

## Objeção mais forte da banca, por épico

- **E1 · encarregado LGPD:** mesmo um sinal binário sobre grupo pequeno, somado a informação externa, pode localizar alguém; as barreiras são estruturais, mas o acesso à tela precisa de regra (P-E1-3).
- **E2 · auditor fiscal:** os cortes 40/60/75 e 4/8/12 não têm fonte externa; o documento diz isso.
- **E3 · psicometrista:** adesão não mede viés de não resposta; a tela não conclui representatividade.
- **E4 · auditor fiscal:** lista de fatores não conferida com o guia oficial.
- **E5 · designer de aprendizagem:** teste de componente prova exibição, não entendimento.

## Como retomar

`git -C "..\vitalos-q1-nr1-onda1" log --oneline bf53a2e..HEAD`. Nada foi enviado ao remoto. Para remover o worktree: `git worktree remove ..\vitalos-q1-nr1-onda1` (a branch local continua).
