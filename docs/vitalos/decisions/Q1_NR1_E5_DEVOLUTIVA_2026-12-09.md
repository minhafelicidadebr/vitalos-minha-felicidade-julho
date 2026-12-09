# Q1 · NR-1 · E5 Devolutiva formativa e trilha mínima · 09/12/2026

## 1. Itens, pergunta, evidência de sucesso

- **Itens:** NR-1 1.5.3.3 (participação) e 1.5.5.1.3 (informação aos trabalhadores), conforme o plano da onda.
- **Pergunta (cada papel):** "O que isso diz do nosso grupo, e o que cabe a mim fazer?"
- **Sucesso:** devolutiva descritiva preservada, sem semáforo; três perguntas; por papel, forma de participação e próximo passo; trilha curta (o que é o GRO, como participar, como pedir revisão) dentro do orçamento de evidência; testes de componente provam o que cada papel vê.

## 2. Três abordagens

| | Abordagem |
|---|---|
| A | Texto único para todos, com seção de papéis |
| B | **Três perguntas fixas + seletor de papel que troca próximo passo e participação; trilha de 3 passos com verificação** |
| C | Vídeo/roteiro narrado por papel |

## 3. Notas ponderadas

| Critério (peso) | A | B | C |
|---|---|---|---|
| Defensabilidade ×3 | 4 | 4 | 3 |
| Rigor ×3 | 4 | 4 | 3 |
| Privacidade ×3 | 5 | 5 | 5 |
| Aprendizagem ×2 | 2 | 5 | 4 |
| Simplicidade ×2 | 4 | 4 | 3 |
| Custo ×1 | 5 | 4 | 1 |
| Reversibilidade ×1 | 5 | 5 | 2 |
| **Total** | 61 | **66** | 50 |

A e B a 7,6% — **empate registrado** (P-E5-1); segui em B pelo critério de aprendizagem pedido no épico.

## 4. Poda

Nenhuma nota 1.

## 5. Casos de borda → testes (`src/components/nr1/Q1Onda1Workspace.test.tsx`, `src/app/academia/Q1GroTrail.test.tsx`)

Trabalhador, liderança e SST: próximo passo e participação próprios · grupo protegido (n = 4) sem observação · aguardando publicação · sem palavras de semáforo · trilha: 3 passos, 2–6 âncoras, sem número de efeito/DOI · resposta errada recebe "Vale rever" não punitivo · papel inicial vem do perfil sem conceder acesso.

## 6. Banca — objeção mais forte

- **Designer de aprendizagem (mais forte):** "Teste de componente prova que o texto aparece, não que a pessoa entendeu." Correto: entendimento real exige validação com pessoas, fora do escopo desta onda (P-E5-2).
- UX/a11y: rádios com alvo ≥ 44 px, `aria-live` na participação e no passo, foco visível. Encarregado LGPD: "Sua resposta individual nunca é mostrada a ninguém" é verdade de desenho do produto, não promessa de anonimato (frase proibida evitada).

## Nota sobre âncoras

A trilha cita só itens da NR-1 indicados no plano da onda (1.5.3.3, 1.5.4.3.1, 1.5.5.1.3); a redação desses itens não foi conferida neste repositório (P-E5-3). Nenhum claim científico, efeito ou percentual.

## Atualização · 09/12/2026 (tarde) · jornada autenticada por papel

A rota `/inventario-q1-rascunho` passou a pedir sessão e a receber do servidor só a visão do papel do perfil (COLABORADOR → trabalhador, LIDER_EQUIPE → liderança, SST_PROFISSIONAL → SST; RH_ADMIN recusado até decisão, P-E5-4). O cliente não escolhe papel: o seletor some quando o papel vem do servidor, e o esquema da função recusa `role`, `orgId`, `sections` e `audience`. Prova em navegador real, 320 px, pilha descartável: ver resultados da onda.
