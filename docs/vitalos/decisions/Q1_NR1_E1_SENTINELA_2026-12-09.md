# Q1 · NR-1 · E1 Evento sentinela (protótipo de triagem protegida) · 09/12/2026

Autorização: desenvolvimento local e ensaio com dados sintéticos (fundadora, 09/12/2026). Coleta real do Q1 segue bloqueada.

## 1. Item, pergunta, evidência de sucesso

- **Item:** NR-1 1.5.4.2 (identificação de perigos inclui situações de assédio/violência relatadas) e Lei 14.457/2022 (prevenção do assédio), conforme indicado no plano da onda.
- **Pergunta do usuário (SST):** "Algum relato nos itens de comportamentos ofensivos exige triagem protegida, sem que isso exponha quem relatou?"
- **Sucesso:** o motor diz, por recorte publicável, só *se há* sinal para triagem; não conta, não soma, não entra em zona; e nenhuma publicação muda quando muda o relato de alguém que está em recorte protegido (prova por indistinguibilidade).

## 2. Três abordagens

| | Abordagem | Resumo |
|---|---|---|
| A | Contagem por recorte com supressão k | Mostra nº de relatos por recorte com n ≥ 5 |
| B | **Sinal binário + barreiras estruturais** | Só "há sinal / não há", total só quando dedutível do publicado, uma partição por publicação, lote k na republicação |
| C | Fila individual ao SST | Encaminha cada relato ao SST, sem agregação |

## 3. Notas (1–5) ponderadas

| Critério (peso) | A | B | C |
|---|---|---|---|
| Defensabilidade normativa ×3 | 3 | 4 | 3 |
| Rigor psicométrico ×3 | 2 | 4 | 3 |
| Privacidade ×3 | 2 | 5 | **1** |
| Valor de aprendizagem ×2 | 3 | 3 | 2 |
| Simplicidade de uso ×2 | 4 | 4 | 3 |
| Custo técnico ×1 | 4 | 3 | 2 |
| Reversibilidade ×1 | 4 | 5 | 2 |
| **Total** | 43 | **61** | — |

## 4. Poda

C eliminada (privacidade 1: resposta individual sairia do servidor). A: contagem permite subtração entre total e recortes; mantida só como alternativa de registro. Escolhida **B** (diferença > 10%).

## 5. Casos de borda → testes

`src/domain/survey/copsoq-ii-br-short-2021.sentinel-cases.json` (+ `.test.ts`), `src/lib/nr1/sentinel-triage.server.test.ts`:
n = 4 (protegido) · n = 5 controle sem recorte · recorte suprimido com e sem relato (saída idêntica, total retido) · relato em recorte visível · branco não aciona nem vira zero · recortes complementares (2ª partição não divulgada) · recorte declarado vazio · recorte que some entre ciclos · republicação com delta < k · revogação com tela aberta (n 10→9 retira) · troca de versão no ciclo (recusada antes de ler) · 300 populações aleatórias com indistinguibilidade.

## 6. Banca adversarial — objeção mais forte

- **Encarregado LGPD (mais forte):** "Mesmo um booleano por recorte é dado sensível sobre um grupo pequeno; com várias publicações em ciclos diferentes, a sequência pode localizar uma pessoa." Resposta: as barreiras não dependem do valor oculto (decisão estrutural), uma partição por publicação e lote k; resta o risco de cruzamento com informação externa (ex.: quem estava de férias), que nenhum motor resolve — fica na pendência P-E1-3 (regra de acesso à tela: só SST designado).
- Auditor fiscal: o protótipo não é inventário; triagem não substitui apuração. Psicometrista: II-Br codifica 20–23 em 0–1, então "a partir de às vezes" não se aplica sem nova forma de resposta. Médico do trabalho: canal protegido precisa de fluxo humano definido. Cientista do bem-estar: desfecho não reclassifica risco sozinho (mantido). Designer de aprendizagem / UX: tela só diz "desligado". Segurança: ponte server-only, saída sem números.

## Estado

Desligado por contrato (`SENTINEL_CONFIG_V0`: `enabled: false`, `calibration: "pendente"`, `minCode: null`). Calibração por tipo = decisão metodológica pendente (P-E1-1).

## Atualização · 09/12/2026 (tarde) · decisão da fundadora

- Ensaio sintético: **qualquer "sim" (código 1) nos itens 20 a 23 aciona a triagem protegida**; a regra de frequência foi removida (o motor agora usa `trigger: "sim" | null`, sem `minCode`). Contratos: `q1-sentinel.v1-sintetico` (ligado, calibração `sintetica`, só roda com `dataOrigin: "synthetic"`) e `q1-sentinel.v1` (coleta real: desligado, calibração pendente, nenhuma regra ativa). O antigo `SENTINEL_CONFIG_V0` deixou de existir.
- Visão por papel: só o SST recebe a triagem sintética, montada no servidor (`src/lib/nr1/onda1-role-view.server.ts`); trabalhador e liderança não recebem a seção. Prova no navegador em 320 px: A aciona, B sem relato, C (n = 3) "Protegido… nada é dito sobre relatos", e no cenário `diferenca` (só C com "sim") o total sai "Não divulgado: o total revelaria, por diferença, um grupo protegido"; a linha de C é idêntica nos dois cenários.
- Continua pendente para a coleta real: calibração por tipo e fluxo humano (P-E1-1, P-E1-2).
