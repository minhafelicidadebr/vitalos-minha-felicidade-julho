# Q1 · NR-1 · Onda 2 · S1 Inferência do grupo protegido · 09/12/2026

## 1. Problema

Na Onda 2 (`2212598`), a gestão via "um grupo protegido" junto de cada perigo, e a adesão listava cada recorte suprimido pelo nome ("Protegido (menos de 5 respostas ou para evitar dedução por diferença)"). Com um único grupo suprimido, o marcador o identificava por eliminação. Os textos também diziam quantos recortes estavam ocultos ("um grupo protegido") e por quê (n < 5 ou supressão secundária).

## 2. Pedido da fundadora

Mensagem genérica que preserve a orientação ao usuário sem revelar quantidade ou identidade. Testar um único grupo suprimido, diferenças entre totais e recortes, troca de filtros e comparação entre períodos. Conferir as superfícies que exibem ou exportam essa leitura.

## 3. Três abordagens

| | Abordagem |
|---|---|
| A | Trocar só o texto do marcador por algo genérico ("alguns grupos") |
| B | **O servidor publica só recortes publicáveis (sem chave, rótulo nem motivo do suprimido) e a tela mostra uma mensagem genérica constante** |
| C | Esconder toda leitura por grupo da gestão (só total) |

## 4. Notas ponderadas

| Critério (peso) | A | B | C |
|---|---|---|---|
| Privacidade ×3 | 2 | 5 | 5 |
| Defensabilidade ×3 | 2 | 5 | 4 |
| Utilidade para a gestão ×2 | 4 | 4 | 1 |
| Simplicidade ×2 | 5 | 4 | 5 |
| Reversibilidade ×1 | 5 | 4 | 4 |
| **Total** | 37 | **52** | 42 |

## 5. Poda

A eliminada: o marcador, mesmo genérico, aparece só quando há supressão e só nos perigos daquele grupo. Combinado com a lista de grupos da resposta, ele ainda revela o grupo. C eliminada: tira da gestão a adesão publicável, que é a única leitura que ela pode usar para reforçar o convite. Escolhida B.

## 6. Desenho

- `src/engine/nr1/publication-projection.ts`:
  - `publishCoverage` remove os recortes protegidos (chave e motivo). O total, se protegido, sai como `{ state: "protected" }`, sem motivo.
  - `publishSentinel` remove recortes protegidos e não divulgados da triagem.
- Servidor (`onda1-role-view.server.ts`):
  - A gestão (RH e liderança) recebe rótulos só dos grupos publicáveis.
  - Os perigos mostram só grupos publicáveis, sem marcador. O campo `includesProtectedGroup` saiu do contrato.
  - O campo `reason` saiu da lista de chaves de adesão de todos os papéis.
  - O formulário de proposta da gestão oferece só grupos publicáveis.
- Mensagem constante, mostrada sempre (com 0, 1 ou vários recortes suprimidos) na adesão, nos perigos e na triagem: "Alguns recortes podem não ser exibidos para proteger o anonimato. Para aprofundar, use a escuta coletiva."
- Textos de célula protegida (total, triagem) passam a "Não exibido, para proteger o anonimato", sem quantidade nem motivo.

## 7. Casos de borda → testes

- `publication-projection.test.ts` (8):
  - Um único grupo com n < 5 nunca fica sozinho; 500 cenários aleatórios.
  - Total menos os recortes publicados deixa ≥ 5 ocultos.
  - n < 5 e supressão secundária publicam a mesma forma.
  - Recorte visível num ciclo e suprimido no outro.
  - Partição não divulgada não lista recortes.
  - Risco documentado: troca de partição entre publicações.
- `suppression-surfaces.test.ts` (5):
  - Resposta da gestão sem chave, rótulo ou motivo, mesmo com perigo só de grupo suprimido.
  - Trocar o cenário não muda a resposta da gestão.
  - Trocar o ciclo mantém só recortes publicáveis.
  - SST designado sem recorte suprimido na adesão e na triagem.
  - Publicação sem campo que conte ou sinalize supressão.
- `Q1Onda2Panels.test.tsx`: a mensagem na tela é idêntica com zero e com vários suprimidos.
- `q1-access.server.test.ts`: o navegador não escolhe a partição (`disclosurePartition`, `partition`, `filtro`).

## 8. Superfícies conferidas

| Superfície | Estado |
|---|---|
| Tela da liderança: adesão e perigos | Corrigida: só recortes publicáveis e mensagem constante |
| Tela do RH: ciclo, adesão e perigos | Corrigida. As pendências contam perigos por estado, nunca grupos |
| Formulário de proposta da gestão | Corrigido: só grupos publicáveis |
| Tela do SST designado: adesão e triagem | Corrigida: sem recorte suprimido e com mensagem constante |
| Tela do SST designado: inventário | Mantém o grupo exposto (o inventário é por grupo). Texto genérico, sem quantidade. Pendente P-S-1 |
| Tela do trabalhador: devolutiva | Não mostra recortes. O texto do estado protegido da devolutiva formativa (`q1-formative-feedback.ts`, material do pré-teste Q1–Q2) diz "menos de 5 respostas válidas" sobre o próprio grupo. A visão por papel não envia esse estado. Pendente P-S-4 |
| Server functions `loadOnda1RoleViewFn` e `operateHazardRegisterFn` | Corrigidas. A barreira de chaves recusa `includesProtectedGroup` e `reason` na adesão |
| RPC `q1_org_hazard_register` | Devolve os grupos declarados do perigo só ao servidor. A projeção filtra antes de sair |
| PDFs e exportações (`pgr-document*.server.ts`, `expedition-real.server.ts`) | Não consomem esta leitura do Q1. Nenhuma exportação do rascunho existe |
| Copiloto e FlorêncIA | Não consomem esta leitura do Q1. As cápsulas de medição (Q2) já proíbem nomear dimensão suprimida, mas `capsule-longitudinal-engine.ts` conta dimensões excluídas. Pendente P-S-3, fora desta leitura |
| Textos de ajuda | "nem grupos com menos de 5 respostas" (RH) e "grupo com menos de 5 respostas não diz se houve relato" (triagem) descrevem a regra geral, sem quantidade nem identidade de recorte. Mantidos |

## 9. Riscos residuais

- **P-S-1:** no inventário, o SST designado vê qual grupo exposto não tem leitura própria. O inventário NR-1 é por grupo, e o SST é o revisor técnico designado.
- **P-S-2:** a troca de partição entre publicações isola um recorte (provado em teste). Hoje o servidor fixa a partição "grupo" e o cliente não pode escolher. Se filtros forem criados, cada nova publicação precisa ser auditada contra as anteriores.
- **Perigo só de grupos não exibidos:** para a gestão, ele aparece sem a linha "Grupos". Isso mostra que existe ao menos um recorte não exibido, mas não diz quantos nem quais.
- **Conhecimento externo:** o RH declarou os grupos na preparação. Comparando sua lista com a tela, ele sabe quais não apareceram. O app não ajuda nessa inferência; ela não some.
