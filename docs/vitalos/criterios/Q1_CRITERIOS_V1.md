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

## 6. Origem dos valores e estado metodológico

- Faixas de probabilidade (40/60/75): Critério interno VitalOS, pendente de revisão metodológica.
- Cortes de nível (4/8/12): Critério interno VitalOS, pendente de revisão metodológica.
- Prazos por nível: Critério interno VitalOS, pendente de revisão metodológica.

As fontes oficiais conferidas exigem critérios documentados pela organização, mas não fixam faixas, matriz nem pontos de corte. Os valores acima não vêm de nenhuma delas.

Lacunas frente aos requisitos mínimos da NR-1:

- Probabilidade: a NR-1 pede considerar as exigências da atividade e a eficácia das medidas de prevenção implementadas (1.5.4.4.5.3); aqui ela vem só da carga agregada do questionário. O SST completa a avaliação.
- Severidade: a NR-1 pede a magnitude da consequência de cada perigo, escolhendo a maior quando houver mais de uma (1.5.4.4.4 e 1.5.4.4.4.1); aqui ela vem da célula prioritária do crosswalk. O SST confirma por perigo.
- Prioridade: o número de trabalhadores possivelmente atingidos deve aumentar a prioridade de ação (1.5.5.2.1.1); esta versão ainda não aplica esse refinamento.

Fontes conferidas em 09/12/2026:

- MTE · Manual de interpretação e aplicação do GRO/PGR da NR-1 (2026). Critérios documentados pela organização (1.5.4.4.2.2, quadro 10). A matriz 5×5 da figura 31 é exemplo (ISO 45002:2023), não obrigação. Nenhuma metodologia ou questionário é prescrito (p. 114). https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/manuais-e-publicacoes/2026/manual_gro_pgr_da_nr_1.pdf (SHA-256 2865e511aa76e58e0d99528cb6f006657cf1c238168a3b3a24f0102a31afbca2)
- MTE · Guia de informações sobre os Fatores de Riscos Psicossociais Relacionados ao Trabalho (2025). Remete aos critérios da organização para severidade, probabilidade, níveis e decisão (p. 9 e 12); não traz cortes. https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/guia-nr-01-revisado.pdf (SHA-256 6f713c2b73743516794ec591a7e98daeecbdfc6ca7e19877b682d29b8c21a063)
- MTE · FAQ GRO e PGR da NR-01, v01 (27/04/2022), pergunta 48. Não há matriz padronizada; o número de níveis fica a critério da organização (p. 39–40). https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/pgr/faq-perguntas-e-respostas-gro-e-pgr-da-nr-01.pdf/@@download/file (SHA-256 01c3f225c3ca29a0ec4cf5f5370768c60b8f05e18798212ebc4af2282c7d63ed)
