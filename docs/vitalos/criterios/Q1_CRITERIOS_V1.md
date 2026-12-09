# Critérios de avaliação de risco psicossocial · q1-criteria.v1

> Documento gerado por `src/domain/nr1/q1-criteria-document.ts` a partir de `src/engine/nr1/q1-criteria.ts`.
> Não edite à mão: rode `bun scripts/generate-q1-criteria-doc.ts`. O teste `q1-criteria-parity.test.ts` falha se este arquivo e o cálculo divergirem.

Versão 1 · estado: vigente. Critério de gestão VitalOS para apoiar o inventário (NR-1 1.5.4.4.2.2); não é corte do instrumento COPSOQ nem da II-Br, e não substitui a avaliação do profissional de SST designado.

## 1. Probabilidade (pela carga média agregada da dimensão)

Carga de entrada: 0–100, valor alto = maior exposição. A faixa vale da carga mínima (inclusive) ao limite superior.

| Código | Faixa | Pontos | Carga mínima | Limite superior |
| --- | --- | --- | --- | --- |
| muito_alta | Muito alta | 4 | 75 | ≤ 100 |
| alta | Alta | 3 | 60 | < 75 |
| media | Média | 2 | 40 | < 60 |
| baixa | Baixa | 1 | 0 | < 40 |

## 2. Severidade (origem estrutural)

A severidade vem da célula prioritária mais forte do driver no crosswalk versionado; não vem da resposta das pessoas. Um desfecho nunca reclassifica a severidade sozinho.

| Regra | Origem | Pontos | Código | Faixa |
| --- | --- | --- | --- | --- |
| critical | Célula do driver marcada como crítica | 4 | severa | Severa |
| P0 | Célula prioritária P0 | 3 | alta | Alta |
| P1 | Célula prioritária P1 | 2 | moderada | Moderada |
| P2_ou_sem_celula | Célula P2 ou nenhuma célula prioritária | 1 | leve | Leve |

## 3. Matriz 4×4 (produto probabilidade × severidade)

| Probabilidade \ Severidade | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| 4 | 4 moderado | 8 alto | 12 critico | 16 critico |
| 3 | 3 baixo | 6 moderado | 9 alto | 12 critico |
| 2 | 2 baixo | 4 moderado | 6 moderado | 8 alto |
| 1 | 1 baixo | 2 baixo | 3 baixo | 4 moderado |

## 4. Níveis, prioridade e prazo

| Código | Nível | Pontuação mínima | Pontuação máxima | Prioridade | Prazo de tratamento |
| --- | --- | --- | --- | --- | --- |
| critico | Crítico | 12 | 16 | Altíssima | Imediato |
| alto | Alto | 8 | 11 | Alta | Menor que 3 meses |
| moderado | Moderado | 4 | 7 | Moderada | Menor que 9 meses |
| baixo | Baixo | 1 | 3 | Baixa | Monitoramento contínuo |

## 5. Tolerabilidade

- Nível Crítico: ação corretiva imediata, sempre.
- Demais níveis: tolerável só quando o risco residual estimado é Baixo; caso contrário, adotar medidas de controle.
- Residual estimado: cai 2 nível(is) quando todas as medidas do risco estão implementadas e há ao menos uma medida na fonte (eliminação ou organização do trabalho); cai 1 quando parte está implementada; cai 0 sem medida na fonte ou sem execução. Medida individual (atenuante) nunca reduz o residual sozinha.
- O residual é estimativa orientativa, não promessa.
