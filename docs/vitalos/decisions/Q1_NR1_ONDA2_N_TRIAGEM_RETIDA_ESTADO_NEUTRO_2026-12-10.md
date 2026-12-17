# Q1 · NR-1 · Onda 2 · N Triagem retida, estado neutro e pendência protegida · 10/12/2026

## 1. Pedido da fundadora

- Reter o total de triagem na visão do SST quando ele puder expor recortes protegidos.
- Estados equivalentes de indisponibilidade com a mesma mensagem e a mesma resposta pública (campos, valores, chaves ausentes, códigos e metadados). Ninguém deve deduzir, pela tela ou pela API do seu papel, se houve supressão, quantos grupos foram afetados ou se um grupo teve relato.
- SST designado: receber e encaminhar uma pendência protegida no ensaio, com o mínimo de informação. Provar separadamente quem opera e quem vê; cobrir papel incorreto, SST sem designação, outro ciclo e outra organização. Fluxo real desativado.
- Prova de privacidade com 0, 1 ou vários recortes suprimidos, combinando cadastro, leituras, totais, inventário e períodos; registrar as superfícies que consomem a leitura.
- Microcopy candidata e kit de compreensão para a equipe do IFT, sem contatar ninguém.

## 2. Problema (`b85c481`)

| Risco | Onde |
|---|---|
| RH e liderança viam só os recortes publicáveis. Comparando com o cadastro que conhecem, sabiam **quantos e quais** grupos ficaram de fora | Adesão |
| O total da triagem do SST distinguia "relato num grupo publicável" (Há relato) de "relato só em grupo protegido" (Não exibido). Quem soubesse por fora que houve relato concluía que ele estava num grupo oculto | Triagem |
| O payload carregava a causa: `protected` × `withheld` × `not_disclosed`, `publication: hold/keep/withdraw` e `reason` (configuração desligada, calibração pendente…) | Servidor |
| Inventário: "sem sinal" (`ausente`) e "protegido" eram estados diferentes | Inventário |

## 3. Três abordagens

| | Abordagem |
|---|---|
| A | Manter recortes publicáveis para a gestão; só neutralizar textos e payload |
| B | **Tudo-ou-nada para todos os papéis, total e triagem retidos com qualquer supressão, e um único estado neutro `{ state: "indisponivel" }` para toda causa** |
| C | Mostrar sempre tudo indisponível até o fim do ciclo, e só então publicar |

## 4. Notas ponderadas

| Critério (peso) | A | B | C |
|---|---|---|---|
| Privacidade ×3 | 2 | 5 | 5 |
| Defensabilidade ×3 | 2 | 5 | 4 |
| Utilidade ×2 | 4 | 3 | 1 |
| Simplicidade ×2 | 4 | 4 | 3 |
| Reversibilidade ×1 | 4 | 4 | 3 |
| **Total** | 30 | **46** | 38 |

## 5. Poda

- **A eliminada:** a gestão conhece o cadastro; a lista parcial revela quantos e quais grupos caíram.
- **C eliminada:** some a leitura também nos ciclos em que nada foi suprimido, sem ganho de privacidade sobre B.
- **Escolhida B.** O custo é que, com qualquer recorte suprimido, ninguém vê leitura por grupo. O caminho é a escuta coletiva e o agrupamento pré-coleta (P-T-1).

## 6. Regras adotadas

| Regra | Onde | O que faz |
|---|---|---|
| Tudo-ou-nada para todos (`splitCadastroPublicacao`) | `onda1-role-view.server.ts` | RH, liderança e SST recebem o **cadastro** completo e, com qualquer supressão, nenhum recorte e total indisponível |
| T · total da adesão (`q1-total-retencao.v1`) | `publishCoverage` | Total só sai sem supressão e com n ≥ 5 |
| TT · total da triagem (`q1-triagem-retencao.v1`) | `publishSentinel` | Com recorte protegido, nenhum recorte e total `indisponivel` |
| N · estado neutro | `publication-projection.ts` | Toda indisponibilidade é `{ "state": "indisponivel" }`. Saíram do payload: `reason`, `publication`, `protected`, `withheld`, `not_disclosed`, motivos de desligamento. Inventário: `protected` e `ausente` viram o mesmo estado |
| Pendência protegida | `protected-pending-engine.ts`, `protected-pending.server.ts`, `protected-pending.functions.ts` | Uma pendência **constante** por ciclo para o SST designado ("verifique a caixa protegida de acolhimento e encaminhe"), com ou sem relato; destinos: canal de acolhimento, SESMT, escuta coletiva. Sem grupo, contagem ou sinal. `dataOrigin` real é recusado (`fluxo_real_desativado`) |

Perigos: a gestão passa a ver os grupos do **cadastro** de cada perigo. Grupo declarado não é leitura e não muda com as respostas, então não indica supressão.

Microcopy (`q1-estado-protegido.real.v3`, candidata da fundadora, só no ensaio):
- recorte e triagem: "Não há uma leitura disponível para este recorte. Use a escuta coletiva para orientar os próximos passos.";
- adesão geral: "A adesão geral não está disponível neste ciclo.".

Pré-teste Q1–Q2: texto e comportamento preservados (24 arquivos iguais a `bf53a2e`).

## 7. O que o usuário ainda consegue inferir (resíduo)

- Que **neste ciclo** não há leitura por grupo. Isso é o mesmo com 1 ou vários grupos afetados e com causa "sem dados" (respostas zero), então não revela quantos nem quais. Não há como esconder isso sem esconder também os ciclos completos (abordagem C).
- A pendência protegida aparece em todo ciclo; ela não diz se houve relato.

## 8. Provas → testes

| Arquivo | O que prova |
|---|---|
| `triage-retention.test.ts` (7) | Controle: sem TT, as publicações para "relato em A" e "relato em C" diferem. Com TT, são iguais. Byte a byte igual para C com/sem relato, B ou C protegidos. Entre ciclos. 1000 cenários: todo cenário com recorte protegido publica **o mesmo objeto** (com a regra: 1 forma; sem a regra: várias) |
| `payload-shape.test.ts` (13) | Cada causa (n < 5, diferença, total < 5, vários, sem respostas; triagem desligada, calibração pendente, só sintética, sem regra, não publicada) gera o mesmo objeto. Inventário `protected` = `ausente`. Por papel (RH, liderança, SST, trabalhador): `base` × `diferenca` e 1 × vários suprimidos dão payload idêntico, chaves e tipos iguais, sem palavras de causa. Entre períodos. Lista de superfícies que consomem a leitura |
| `protected-pending.server.test.ts` (8) | Motor (papel, fluxo real, destino, uma vez só). **Operar**: só SST designado; RH, liderança, trabalhador e CIPA recusados; SST sem designação; outro ciclo; outra organização. **Ver**: só o SST designado recebe a chave; a pendência é igual em todos os cenários |
| `ProtectedPendingCard.test.tsx` (2) | Tela da pendência e encaminhamento |
| Jornada 320 px | L2c, R4, E3c, E3 (frase neutra); Z1–Z4 (leitura disponível e 1 × vários); K1–K2 (pendência aberta e encaminhada pela tela) |

## 9. Superfícies que consomem a leitura

| Superfície | Estado |
|---|---|
| `src/routes/inventario-q1-rascunho.tsx` → `loadOnda1RoleViewFn` → `loadOnda1RoleView` | Única consumidora; regras N, T, TT aplicadas no servidor |
| `publication-projection.ts`, `sst-group-separation.ts` | Motores puros |
| PDFs, exportações, copiloto, relatórios | Não consomem (teste de varredura em `payload-shape.test.ts`) |
| Cápsula longitudinal do Q2 | Fora desta rodada; item próprio P-Q2-1 |
