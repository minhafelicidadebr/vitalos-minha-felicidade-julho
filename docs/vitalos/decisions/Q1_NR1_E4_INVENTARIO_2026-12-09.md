# Q1 · NR-1 · E4 Inventário de três elementos e quadro de fatores · 09/12/2026

## 1. Item, pergunta, evidência de sucesso

- **Itens:** NR-1 1.5.4.3.1 (perigo e possíveis agravos; fontes ou circunstâncias; grupo exposto) e 1.5.7.3 (inventário de riscos).
- **Pergunta (SST):** "O que neste rascunho é dado, o que é suposição, o que foi conferido e o que eu validei?"
- **Sucesso:** toda linha declara a camada (sinal, hipótese, evidência observada, perigo validado); só a validação do SST vira achado; todas as dimensões e todos os grupos aparecem; quadro de 13 fatores com quatro estados; "Sem dados" abre escuta.

## 2. Três abordagens

| | Abordagem |
|---|---|
| A | Inventário gerado do PGR existente (top 5 drivers) |
| B | **Grade grupo × dimensão com camadas explícitas + quadro de fatores derivado + tarefas de escuta** |
| C | Formulário livre do SST, sem pré-preenchimento |

## 3. Notas ponderadas

| Critério (peso) | A | B | C |
|---|---|---|---|
| Defensabilidade ×3 | 2 | 4 | 4 |
| Rigor ×3 | 2 | 4 | 3 |
| Privacidade ×3 | 4 | 5 | 5 |
| Aprendizagem ×2 | 3 | 5 | 2 |
| Simplicidade ×2 | 4 | 3 | 3 |
| Custo ×1 | 5 | 3 | 5 |
| Reversibilidade ×1 | 4 | 5 | 5 |
| **Total** | 47 | **63** | 56 |

## 4. Poda

Nenhuma nota 1. A descartada: corta dimensões triviais e apresenta driver como risco. Escolhida B.

## 5. Casos de borda → testes (`src/engine/nr1/inventory-draft-engine.test.ts`, `src/components/nr1/Q1Onda1Workspace.test.tsx`)

Todas as dimensões, inclusive triviais · desfechos fora do inventário · sem revisão do SST nada vira achado · carga na faixa mais baixa não vira hipótese · recorte n < 5 listado sem carga · SST "não identificado" sem dado vira Sem dados com escuta · empresa sem CIPA/controles: nada inventado · `criteriaId` registrado · tela: 13 fatores, aviso de lista em conferência, quatro estados.

## 6. Banca — objeção mais forte

- **Auditor fiscal (mais forte):** "A lista de 13 fatores não foi conferida com o texto oficial." Correto: a tentativa de ler o guia no gov.br em 09/12/2026 não encontrou o arquivo; os nomes estão marcados `pendente_conferencia_textual` e a tela mostra isso (P-E4-1). O vínculo fator → dimensão é hipótese VitalOS a validar pelo SST (P-E4-2).
- Médico do trabalho: a validação do SST vale para o fator inteiro no grupo, inclusive dimensão de carga baixa desse fator; pode ser preciso validar por dimensão (P-E4-3). Designer de aprendizagem: quatro camadas exigem legenda — a tela traz "Origem:" em cada linha.

## Atualização · 09/12/2026 (tarde) · conferência dos 13 fatores

**Conferido com a fonte oficial.** MTE, *NR-1 · GRO · Guia de informações sobre os Fatores de Riscos Psicossociais Relacionados ao Trabalho*, Brasília, 2025, p. 7, "Listagem exemplificativa de fatores de risco psicossociais relacionados ao trabalho". URL: `https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/guia-nr-01-revisado.pdf`, acesso 09/12/2026, SHA-256 `6f713c2b73743516794ec591a7e98daeecbdfc6ca7e19877b682d29b8c21a063`.

- Os 13 fatores e a ordem coincidem com o rascunho. Diferenças de redação corrigidas para a forma literal: "Assédio de qualquer natureza **no trabalho**", "Baixa clareza de papel**/**função", "Falta de suporte**/**apoio no trabalho", "Baixo controle no trabalho**/Falta** de autonomia", "**Más** relacionamentos no local de trabalho" (assim no guia). A coluna "possível consequência" do guia entrou no quadro.
- A lista é **exemplificativa**: não esgota os perigos da organização (nova pendência P-E4-5). O vínculo fator → dimensão continua hipótese VitalOS (P-E4-2).
- A fonte secundária não oficial (modelo de DRPS) não foi usada para conferir.
- Status no código: `mte-fatores.rascunho.v1`, `sourceCheck: "conferido_texto_oficial"`.
