# Q1 · NR-1 · E3 Cobertura por recorte · 09/12/2026

## 1. Item, pergunta, evidência de sucesso

- **Item:** NR-1 1.5.3.3 (participação dos trabalhadores).
- **Pergunta:** "Quantas pessoas de cada grupo participaram, em relação ao quadro que informamos?"
- **Sucesso:** taxa por recorte com denominador do quadro informado; 60% só como parâmetro sintético de aviso; nenhum texto conclui representatividade; com k ≥ 5 nunca bloqueia; nenhum grupo < 5 reconstruível por diferença.

## 2. Três abordagens

| | Abordagem |
|---|---|
| A | Taxa por recorte com supressão primária k |
| B | **A + supressão secundária (soma dos protegidos ≥ k) + avisos de quadro ausente/inconsistente** |
| C | Faixas de adesão (baixa/média/alta) sem número |

## 3. Notas ponderadas

| Critério (peso) | A | B | C |
|---|---|---|---|
| Defensabilidade ×3 | 4 | 4 | 3 |
| Rigor ×3 | 3 | 4 | 2 |
| Privacidade ×3 | **1** | 5 | 3 |
| Aprendizagem ×2 | 4 | 4 | 3 |
| Simplicidade ×2 | 4 | 3 | 4 |
| Custo ×1 | 5 | 4 | 4 |
| Reversibilidade ×1 | 5 | 5 | 4 |
| **Total** | — | **62** | 46 |

## 4. Poda

A eliminada (privacidade 1: total − visíveis revela o n de um único recorte protegido). Escolhida B.

## 5. Casos de borda → testes (`src/engine/nr1/coverage-engine.test.ts`)

n = 4 / n = 5 · supressão secundária · 500 cenários (soma dos protegidos ≥ k) · recorte em branco (0 respostas) protegido, nunca "0%" · controle sem recorte · quadro não informado · quadro menor que respostas · recorte que some entre ciclos · versão de parâmetros (`q1-coverage.v1`) · tela sem "representativ".

## 6. Banca — objeção mais forte

- **Psicometrista:** "Adesão alta não garante ausência de viés de não resposta; adesão baixa não invalida." Por isso a tela diz "não indica se o grupo está representado". Encarregado LGPD: o quadro informado por recorte pequeno já é dado da empresa, não do respondente (aceito). UX: grupo B aparece "Protegido" mesmo com n ≥ 5 por causa da supressão secundária — o texto explica "para evitar dedução por diferença".

## Atualização · 09/12/2026 (tarde) · decisão da fundadora

Os 60% ficam como **parâmetro demonstrativo de cobertura** (`q1-coverage.v1`, `reference.status: "parametro_demonstrativo"`), sem efeito na classificação de risco: testes provam que a referência não entra no motor de critérios nem muda probabilidade, nível ou prazo. A adesão agora sai do servidor já calculada e suprimida (sem contagens de respostas nem quadro na resposta): a liderança e o SST veem A 70%, B "Protegido" (por diferença), C "Protegido" (n = 3) e total 59%; o trabalhador não recebe a seção.
