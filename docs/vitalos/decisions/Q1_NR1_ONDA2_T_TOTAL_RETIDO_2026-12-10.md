# Q1 · NR-1 · Onda 2 · T Total organizacional retido por padrão · 10/12/2026

## 1. Pedido da fundadora

- Reter por padrão o total organizacional quando houver risco de reconstrução de recortes protegidos.
- Provar a regra para RH, liderança e SST designado, dentro do ciclo e entre ciclos.
- Manter o agrupamento de recortes pequenos só no ensaio sintético até haver critério metodológico aprovado.
- Usar a mensagem genérica proposta e preparar um teste curto de compreensão com dados fictícios.
- Preservar o pré-teste Q1–Q2 e manter a cápsula do Q2 em revisão própria.

## 2. Problema (`4f291fb`)

O RH declara os grupos e o quadro de cada um. Na tela de adesão ele via o Turno A (70%) e o total (59%). Isso permite calcular:

- respostas do total: 59% de 44 dá 26;
- respostas de A: 70% de 20 dá 14;
- B e C juntos: 26 − 14 = **12 respostas**, valor exato.

A liderança fazia a mesma conta se conhecesse os quadros. A supressão secundária garante que essa soma é ≥ k, mas ela continuava revelando a adesão somada dos grupos ocultos.

## 3. Três abordagens

| | Abordagem |
|---|---|
| A | Total publicado em faixas largas (ex.: "entre 50% e 70%") |
| B | **Total retido sempre que algum recorte da partição for suprimido, para todos os papéis** |
| C | Total com ruído aleatório (privacidade diferencial) |

## 4. Notas ponderadas

| Critério (peso) | A | B | C |
|---|---|---|---|
| Privacidade ×3 | 3 | 5 | 4 |
| Defensabilidade ×3 | 3 | 5 | 2 |
| Utilidade ×2 | 3 | 2 | 4 |
| Simplicidade ×2 | 3 | 5 | 1 |
| Reversibilidade ×1 | 4 | 5 | 3 |
| **Total** | 33 | **49** | 30 |

## 5. Poda

- **A eliminada:** a faixa ainda limita a soma dos ocultos, e entre ciclos as faixas se cruzam.
- **C eliminada:** o ruído precisa de parâmetro metodológico aprovado, é difícil de explicar e um número ruidoso parece exato.
- **Escolhida B:** a regra é fácil de explicar, não tem exceção configurável e vale igual para todos os papéis, o que também cobre o caso de dois papéis juntarem o que veem.

## 6. Regra adotada · `q1-total-retencao.v1`

O total da partição é publicado somente se:

1. **nenhum** recorte da partição foi suprimido (nem por n < 5, nem por diferença); **e**
2. o total tem n ≥ 5.

Em qualquer outro caso o total sai como "Não exibido, para proteger o anonimato", para RH, liderança e SST designado. A regra está em `publishCoverage` (`src/engine/nr1/publication-projection.ts`), que é o único caminho de publicação da adesão.

- **Triagem protegida (só SST, só sintética):** o total da triagem segue a regra já existente de retenção por diferença. Num ciclo retido, nenhum papel recebe recorte de triagem (S2), então não há o que subtrair do total. Mantê-lo preserva o aviso de que há relato a acolher. Isto está registrado como pendência P-T-3.
- **O que a regra ainda revela:** um total retido diz que houve alguma supressão, mas não quantas nem quais. Com 1 ou com vários recortes suprimidos, a resposta tem a mesma forma (testado).

## 7. O que cada papel sabe → prova

| Papel | Sabe por fora do app | Recebe no app (ciclo com supressão) | Reconstrói? |
|---|---|---|---|
| RH | Grupos e quadro que declarou | Recortes publicáveis; total retido | Não: sem total não há o que subtrair |
| Liderança | O próprio recorte (pior caso: todos os quadros) | Recortes publicáveis; total retido | Não |
| SST designado | Cadastro e estado do ciclo | Nenhum recorte (S2); total retido | Não |
| Trabalhador | O próprio grupo | Nenhuma adesão | — |

**Entre ciclos (testado):**
- T1 todo publicado e T2 com C suprimido: T1 não completa T2, porque T2 não tem total.
- Mudança de quadro entre ciclos não reabre o total.
- T1 retido e T2 publicado: o total de T2 cobre todos os grupos e não aponta nenhum grupo de T1.

**Testes** em `src/engine/nr1/total-retention.test.ts` (13):
- O ataque por diferença é modelado com contagens compatíveis com as taxas arredondadas.
- **Controle:** sem a regra, o ataque reconstrói exatamente 12 respostas para B+C, então o teste não passa por vazio.
- 3 testes por papel no ciclo, mais a forma idêntica com 1 ou vários suprimidos.
- 3 testes entre ciclos.
- 1000 cenários aleatórios com 2 a 5 grupos: nenhum papel recebe total para subtrair quando há oculto.
- 3 testes do agrupamento.

## 8. Agrupamento de recortes pequenos

`src/engine/nr1/small-cut-grouping.ts`:
- Agrupa pelo **quadro declarado**, antes da coleta, nunca pelas respostas. Mínimo demonstrativo de 10 pessoas.
- O uso real é **recusado por construção** (`criterio_metodologico_pendente`) até haver critério aprovado (P-T-1).
- Não está ligado a nenhuma tela.

## 9. Mensagem

As telas do ensaio usam `q1-estado-protegido.real.v1`, que agora tem status `em_ensaio`:
- aviso: "Alguns recortes podem não ser exibidos para proteger o anonimato. Para aprofundar, use a escuta coletiva.";
- célula: "Não exibido, para proteger o anonimato".

Nenhuma das duas tem número ou faixa. O pré-teste Q1–Q2 segue com "menos de 5 respostas válidas" e nenhum dos 24 arquivos foi tocado.

## 10. Banca — objeção mais forte

- **RH:** "Perdi a adesão geral, meu principal indicador de participação." Resposta: só nos ciclos com supressão. A pendência de prazo e o convite seguem no painel do ciclo. O agrupamento pré-coleta (P-T-1) é o caminho para recuperar o total.
- **Encarregado LGPD:** "O total retido sinaliza a supressão." Sim, sem quantidade nem identidade. A alternativa (A ou C) vazaria mais.
- **Psicometrista:** "Sem total não há como comparar ciclos." A comparação entre ciclos só é feita quando os dois totais foram publicados.

## 11. Superfícies

| Superfície | Estado |
|---|---|
| Adesão para RH, liderança e SST | Total retido sob a regra T |
| Painel do ciclo do RH | Não usa taxa nem total |
| Triagem do SST | Total mantido (ver §6, P-T-3) |
| Trabalhador | Não recebe adesão |
| PDFs, exportações e copiloto | Não consomem esta leitura |
