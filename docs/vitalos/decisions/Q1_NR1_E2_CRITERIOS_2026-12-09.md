# Q1 · NR-1 · E2 Critérios executáveis · 09/12/2026

## 1. Item, pergunta, evidência de sucesso

- **Item:** NR-1 1.5.4.4.2.2 (critérios de avaliação do risco documentados).
- **Pergunta:** "Com que critério o sistema classificou este risco, e o documento diz exatamente isso?"
- **Sucesso:** um registro versionado (`q1-criteria.v1`) é lido pelo motor; o documento é gerado dele; um teste falha se cálculo e documento divergirem; nenhum número muda.

## 2. Três abordagens

| | Abordagem |
|---|---|
| A | Documento escrito à mão + teste de amostras |
| B | **Contrato TS no motor (códigos e números) → documento gerado no domínio → teste de paridade em três vias (motor, tabela lida do documento, cópia literal do comportamento anterior)** |
| C | JSON em `src/domain` passado por parâmetro a todos os chamadores do motor |

## 3. Notas ponderadas

| Critério (peso) | A | B | C |
|---|---|---|---|
| Defensabilidade ×3 | 3 | 5 | 5 |
| Rigor ×3 | 3 | 5 | 5 |
| Privacidade ×3 | 5 | 5 | 5 |
| Aprendizagem ×2 | 3 | 4 | 4 |
| Simplicidade ×2 | 4 | 4 | 3 |
| Custo ×1 | 4 | 4 | 2 |
| Reversibilidade ×1 | 4 | 5 | 3 |
| **Total** | 55 | **70** | 64 |

B e C ficam a 8,6% — **empate técnico registrado** (P-E2-1): C deixa o número "de domínio", mas exige mudar todos os chamadores de `buildPgrPlan`/`reavaliacao` e importar domínio no motor (proibido). Segui em B: números são método do motor, rótulos ficam no domínio.

## 4. Poda

Nenhuma eliminada por nota 1.

## 5. Casos de borda → testes (`src/domain/nr1/q1-criteria-parity.test.ts`)

Cargas 0..100 em passos de 0,05 e bordas (−1, 39,999, 40, 59,999, 60, 74,999, 75, 100, 101) · as 16 células · níveis cobrem 1..16 sem buraco · pontuação máxima 16 · fim de linha CRLF no checkout Windows · comentário "5×5" proibido no motor · versão registrada · troca de versão: plano PGR agora carrega `criteriaId`.

## 6. Banca — objeção mais forte

- **Auditor fiscal:** "Os cortes 40/60/75 e 4/8/12 são de onde?" Resposta honesta, escrita no documento: critério de gestão VitalOS, não corte do instrumento nem da II-Br. A justificativa técnica dos cortes não existe no repositório (P-E2-2).
- Psicometrista: probabilidade pela carga média é proxy, não probabilidade de dano. Médico do trabalho: severidade estrutural ignora gravidade observada caso a caso (mantido por desenho: desfecho não reclassifica sozinho).

## Mudanças

`src/engine/nr1/q1-criteria.ts` (novo), `pgr-engine.ts` lê o contrato e expõe `criteriaId`, comentário corrigido para "matriz 4×4", `docs/vitalos/criterios/Q1_CRITERIOS_V1.md` gerado por `scripts/generate-q1-criteria-doc.ts`.

## Atualização · 09/12/2026 (tarde) · classificação dos cortes frente à fonte oficial

Fontes conferidas (URL, data de acesso 09/12/2026 e SHA-256 no próprio documento gerado): Manual de interpretação e aplicação do GRO/PGR da NR-1 (MTE, 2026); Guia de informações sobre os Fatores de Riscos Psicossociais Relacionados ao Trabalho (MTE, 2025); FAQ GRO/PGR v01 (2022), pergunta 48.

- Achado: a NR-1 exige critérios documentados pela organização (1.5.4.4.2.2; quadro 10 do manual), mas nenhuma fonte fixa faixas, matriz ou pontos de corte. A matriz 5×5 do manual (figura 31, ISO 45002:2023) é exemplo, não obrigação. O MTE não prescreve questionário nem metodologia.
- **Classificação:** faixas de probabilidade 40/60/75, cortes de nível 4/8/12 e prazos por nível = **critério interno VitalOS, pendente de revisão metodológica** (`q1-criteria.v1.methodStatus`). Nenhum valor foi alterado; v1 continua paritária com o comportamento anterior.
- Lacunas declaradas no documento (`Q1_CRITERIOS_V1.md`, seção 6): probabilidade sem a eficácia das medidas de prevenção (1.5.4.4.5.3); severidade pela célula do crosswalk, não pela magnitude da consequência de cada perigo (1.5.4.4.4 e 1.5.4.4.4.1); prioridade sem o refinamento pelo número de trabalhadores atingidos (1.5.5.2.1.1).
- Teste de paridade novo garante que a classificação e os hashes das fontes aparecem no documento gerado e que nada é chamado de "sustentado por fonte oficial".
