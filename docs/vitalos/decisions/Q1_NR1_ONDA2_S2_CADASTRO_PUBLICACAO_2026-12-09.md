# Q1 · NR-1 · Onda 2 · S2 Cadastro de grupos expostos × estado de publicação (SST designado) · 09/12/2026

## 1. Pedido da fundadora

- Separar, para o SST designado, o cadastro de grupos expostos do estado de publicação.
- Provar que a combinação das duas visões não revela qual grupo foi suprimido.
- Manter fora das visões publicadas os filtros capazes de isolar recortes.
- Abrir um item separado para a cápsula longitudinal do Q2.
- Manter o texto do pré-teste como referência e preparar a microcopy da versão real, sem faixa de contagem.

## 2. Problema (`a37b243`)

O SST via o cadastro completo (três grupos no inventário) e a publicação por grupo: adesão só do Turno A, triagem de A e B, e carga no inventário para A e B. Cruzando as duas, o grupo sem leitura (Equipe C) aparecia por diferença. O próprio inventário marcava esse grupo com "Leitura própria deste grupo não exibida". Havia ainda uma incoerência: o inventário mostrava a carga do Turno B, enquanto a adesão suprimia B por diferença.

## 3. Três abordagens

| | Abordagem |
|---|---|
| A | Cadastro sem marcador, publicação por grupo só dos publicáveis |
| B | **Cadastro sem atributo de publicação, com publicação tudo-ou-nada por partição: com qualquer supressão, nenhum grupo tem leitura própria e só sai o agregado** |
| C | Fundir os grupos suprimidos com um grupo visível ("demais grupos") |

## 4. Notas ponderadas

| Critério (peso) | A | B | C |
|---|---|---|---|
| Privacidade ×3 | 1 | 5 | 2 |
| Defensabilidade ×3 | 2 | 5 | 3 |
| Utilidade para o SST ×2 | 4 | 2 | 3 |
| Simplicidade ×2 | 4 | 4 | 2 |
| Reversibilidade ×1 | 4 | 4 | 3 |
| **Total** | 30 | **46** | 28 |

## 5. Poda

- A eliminada: cadastro menos grupos publicados é igual ao grupo suprimido.
- C eliminada: a composição de "demais grupos" é cadastro menos listados, que de novo identifica o grupo.
- Escolhida B. O custo é que, num ciclo com supressão, o SST trabalha sem leitura por grupo: usa evidências observadas, o quadro de fatores, perigos validados e a escuta coletiva, que é o caminho que a NR-1 e o guia já preveem para grupos pequenos.

## 6. Desenho

`src/engine/nr1/sst-group-separation.ts`:

| Função | O que faz |
|---|---|
| `splitCadastroPublicacao` | Devolve o cadastro (ids na ordem declarada, sem atributo que dependa de respostas) e `publication: "publicado" \| "retido"`. Com "retido", a adesão por grupo sai vazia e só o total permanece |
| `maskInventoryGroups` | Com "retido", nenhum grupo recebe carga, então todas as linhas têm o mesmo estado de sinal |
| `publishSentinelAllOrNothing` | Com qualquer recorte protegido, a triagem não lista recortes e só sai o total, que pode ficar retido |

O servidor envia ao SST `groupPublication`. `inventory.groups` passou a ser só `{ groupId }`: o campo `visible` saiu do contrato.

A tela mostra uma frase única para o ciclo, sem marcar nenhum grupo: "Neste ciclo, a leitura por grupo está retida…".

Liderança e RH continuam com o S1: recortes publicáveis por grupo e a mensagem constante. Eles não recebem o cadastro no app.

## 7. Casos de borda → testes

`sst-group-separation.test.ts` (7):
- Sem supressão: publicado, uma linha por grupo, na ordem declarada.
- Diferença: com C, B, A ou B e C suprimidos, os grupos com leitura própria são nenhum.
- Ordem e contagem de linhas: a forma é idêntica seja qual for o grupo suprimido.
- 500 cenários aleatórios: os grupos com leitura própria são sempre nenhum ou todos.
- Entre ciclos: T2 retido tem a mesma forma, seja qual for o grupo que caiu.
- Inventário retido: todos os grupos ficam iguais.
- Triagem: suprimir C ou suprimir B dá a mesma saída.

`suppression-surfaces.test.ts` (+2):
- Resposta real do servidor ao SST nos dois cenários: cadastro completo e nenhuma leitura própria por grupo.
- Guarda P-S-2: uma única partição fixa e o esquema recusa `disclosurePartition`, `partition`, `filtro`, `setor` e `turno`.

`publication-projection.test.ts` (já existente): o teste "troca de filtro entre publicações" fica como guarda de regressão do isolamento.

`q1-protected-copy.real-proposal.test.ts` (3): sem dígito, faixa nem quantidade; o texto do pré-teste segue intocado; a frase de recortes ocultos é a mesma das telas.

## 8. Banca — objeção mais forte

- **SST:** "Sem a carga por grupo, perco a priorização do inventário." Resposta: só no ciclo em que algum grupo precisaria ser suprimido. Nesse caso a priorização vem das evidências observadas e da escuta. Alternativa para decidir: reagrupar recortes na preparação para que todos atinjam k (P-S-5).
- **Encarregado LGPD:** "O estado 'retido' revela que existe supressão." Sim, mas não quantos grupos nem quais. A forma é a mesma com 1 ou com vários grupos.
- **Psicometrista:** "O total também é uma leitura." O total cobre todos os grupos do cadastro e não aponta nenhum. Se o total tiver n < 5, ele também é ocultado.

## 9. Superfícies conferidas nesta rodada

| Superfície | Estado |
|---|---|
| SST designado: adesão, triagem, inventário e quadro de fatores | Tudo-ou-nada, com cadastro separado |
| Liderança e RH | Sem mudança (S1) |
| Trabalhador | Sem mudança: não recebe recortes |
| Server function `loadOnda1RoleViewFn` | `visible` saiu; a barreira de chaves recusa qualquer campo fora do contrato |
| PDFs, exportações e copiloto | Não consomem esta leitura (igual a S1) |
