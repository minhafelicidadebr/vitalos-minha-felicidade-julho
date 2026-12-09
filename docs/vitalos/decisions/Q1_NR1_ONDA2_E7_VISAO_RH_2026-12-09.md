# Q1 · NR-1 · Onda 2 · E7 Visão operacional do RH · 09/12/2026

## 1. Item, pergunta, evidência de sucesso

- **Item:** NR-1 1.5.3 (responsabilidades da organização no GRO) e P-E5-4 (que visão o RH recebe).
- **Pergunta:** "Em que etapa está o ciclo, o que vence e o que está travado?"
- **Sucesso:** a tela do RH começa por estado do ciclo, prazos e pendências; adesão só onde o recorte é publicável, senão "Protegido" sem número; o RH nunca vê respostas, contagens por grupo, triagem, autor de relato, grupo com menos de 5 nem ranking.

## 2. Três abordagens

| | Abordagem |
|---|---|
| A | Reaproveitar a visão da liderança e acrescentar prazos |
| B | **Motor próprio de ciclo (etapa, marcos, pendências) alimentado só por dados de processo; adesão reaproveita o motor de cobertura com supressão** |
| C | Painel com contagem de respostas por grupo para o RH cobrar adesão |

## 3. Notas ponderadas

| Critério (peso) | A | B | C |
|---|---|---|---|
| Defensabilidade ×3 | 3 | 5 | 1 |
| Rigor ×3 | 3 | 4 | 3 |
| Privacidade ×3 | 4 | 5 | **1** |
| Aprendizagem ×2 | 3 | 4 | 3 |
| Simplicidade ×2 | 4 | 3 | 4 |
| Custo ×1 | 5 | 3 | 4 |
| Reversibilidade ×1 | 4 | 4 | 3 |
| **Total** | 56 | **71** | 39 |

## 4. Poda

C eliminada (privacidade 1: contagem por grupo pequeno e pressão sobre quem não respondeu). A eliminada (a liderança recebe devolutiva de grupo, que o RH não deve receber, e não tem prazos). Escolhida B.

## 5. Desenho

- Motor puro `src/engine/nr1/hr-cycle-engine.ts`: etapa atual = primeiro marco não concluído; status por prazo (concluído, no prazo, vence em breve ≤ 14 dias, atrasado); pendências ordenadas (bloqueia → atenção → informativo): designar o SST, publicar comunicado, etapa atrasada, perigos aguardando revisão, perigos em revisão, coleta real bloqueada. A entrada não tem campo de pessoa, resposta, grupo ou triagem (provado em teste).
- Fontes: designação do SST e contagem de perigos por estado vêm do banco; marcos, data de referência (2027-02-20) e comunicado vêm do cenário sintético `ONDA2_*` (P-O2-1).
- Seções do RH: `ciclo`, `adesao`, `perigos_gestao`. Sem `devolutiva` (o RH não é um dos três papéis da devolutiva formativa), `inventario`, `fatores`, `triagem`, `criterios`.

## 6. Casos de borda → testes

`src/engine/nr1/hr-cycle-engine.test.ts` (4), `src/lib/nr1/q1-access.server.test.ts` (RH), `src/components/nr1/Q1Onda2Panels.test.tsx` (RH): ciclo concluído sem pendências; atraso em dias; designação revogada vira bloqueio no topo; adesão B (por diferença) e C (n < 5) protegidas; tela começa pelo ciclo; proposta pela tela com dado pessoal recusado.

## 7. Banca — objeção mais forte

- **RH:** "Sem números por grupo não consigo cobrar adesão." Resposta: o RH vê a taxa onde o recorte é publicável e o total; onde é protegido, a ação é ampliar o convite ao grupo, nunca procurar quem não respondeu.
- **Psicometrista:** "Prazos sintéticos podem ser lidos como reais." Resposta: a tela diz que marcos e comunicado são do cenário de demonstração, com data de referência.
