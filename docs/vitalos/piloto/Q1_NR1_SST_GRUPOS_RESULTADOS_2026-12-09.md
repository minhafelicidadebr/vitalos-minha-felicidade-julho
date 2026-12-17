# Q1 · NR-1 · Rodada S2 (cadastro × publicação) · Resultados · 09/12/2026

Escopo: execução local na branch `feat/q1-nr1-onda2-sst-grupos`, a partir de `a37b243`. Esta rodada não teve push, merge, migration compartilhada, publicação nem coleta real. Decisão: `docs/vitalos/decisions/Q1_NR1_ONDA2_S2_CADASTRO_PUBLICACAO_2026-12-09.md`.

## 1. SHAs

| Item | SHA |
|---|---|
| Base (rodada S1, remoto `feat/q1-nr1-onda2-supressao`) | `a37b243` |
| Separação cadastro × publicação, guarda de filtros, microcopy proposta | `c2430ae` (**SHA de código validado**) |
| Documentação e capturas | commit seguinte, só `docs/` |

## 2. Resultados por camada · `c2430ae`

| Camada | Resultado |
|---|---|
| Gate | 5211 aprovados, 0 falhas, 462 arquivos. São 12 testes a mais que em `a37b243` |
| Regressão Q1–Q2 (24 arquivos de `bf53a2e`) | 155 aprovados, 0 falhas. Lista inalterada e nenhum dos 24 arquivos mudou. O pré-teste foi preservado |
| Testes novos | `sst-group-separation.test.ts` (7), `suppression-surfaces.test.ts` (+2), `q1-protected-copy.real-proposal.test.ts` (3) |
| Jornada autenticada 320 px | 46 de 46. A prova nova é E3b, do cadastro com leitura retida para todos |

## 3. Pilha descartável

Projeto `vitalos-q1nr1-onda1` (API 57931, banco 57932, correio 57934, app 8095, `--no-env-file`). Preflight: `runtime=local banco=local projeto=(local)`. Destino de rede: só loopback (H1). Capturas: `docs/vitalos/piloto/provas/q1-nr1-sst-grupos/`.

## 4. Jornada · `c2430ae`

| Id | Resultado | Verificação |
|---|---|---|
| S0 | PASS | sem sessão: redireciona para /entrar, sem dado |
| N1 | PASS | SST sem designação: recusado, sem dado |
| N2 | PASS | SST sem designação: 320 px sem rolagem horizontal |
| D0 | PASS | plataforma designa sst.alfa no ciclo 2027-T1: ready |
| P1 | PASS | RH propõe perigo fora do catálogo: {"ok":true} |
| P2 | PASS | liderança propõe perigo: {"ok":true} |
| P3 | PASS | recusa: trabalhador não propõe (papel errado) · {"ok":false,"reason":"role_not_allowed"} |
| P4 | PASS | recusa: perigo que já está no catálogo do guia · {"ok":false,"reason":"duplicate_catalog"} |
| P5 | PASS | recusa: dado pessoal no texto · {"ok":false,"reason":"personal_data"} |
| P6 | PASS | recusa: escuta coletiva fora do SST designado · {"ok":false,"reason":"origin_not_allowed"} |
| P7 | PASS | recusa: RH não revisa (só o SST designado) · {"ok":false,"reason":"role_not_allowed"} |
| P8 | PASS | recusa: papel enviado pelo navegador é rejeitado pelo esquema · {"httpStatus":200} |
| P9 | PASS | recusa explícita: pedido de respostas brutas rejeitado · {"httpStatus":200} |
| P10 | PASS | resposta do SST sem respostas, contagens, ids de pessoa ou organização |
| T1 | PASS | trabalhador: só a devolutiva do papel |
| T2 | PASS | trabalhador: sem ciclo, adesão, perigos, inventário, triagem |
| T3 | PASS | trabalhador: 320 px sem rolagem horizontal |
| L1 | PASS | liderança: devolutiva, adesão e perigos sem autor nem descrição |
| L2 | PASS | liderança: perigo mostra só grupo publicável; nenhum recorte suprimido nomeado ou contado |
| L2b | PASS | liderança: mensagem genérica constante na adesão e nos perigos |
| L3 | PASS | liderança: sem ciclo do RH, fila do SST, inventário ou triagem |
| L4 | PASS | liderança: 320 px sem rolagem horizontal |
| R1 | PASS | RH: a tela começa pelo ciclo · Ciclo do Q1 | Adesão por grupo | Perigos da organização (fora da lista do guia) |
| R2 | PASS | RH: etapa atual, prazos e pendências |
| R3 | PASS | RH: SST designado: sem pendência de designação |
| R4 | PASS | RH: adesão só publicável: A 70% e total; recortes suprimidos não aparecem nem contados |
| R4b | PASS | RH: mensagem genérica constante na adesão e nos perigos |
| R5 | PASS | RH: nunca respostas, triagem, inventário, autor ou devolutiva de grupo |
| R6 | PASS | RH: 320 px sem rolagem horizontal |
| E1 | PASS | SST designado: fila com origem, papel de quem propôs e evidência |
| E2 | PASS | SST designado: inventário, 13 fatores, triagem sintética e critérios |
| E3 | PASS | SST designado: adesão e triagem sem recorte suprimido (C direto, B por diferença) e com a mensagem genérica |
| E3b | PASS | SST designado: cadastro com os 3 grupos expostos e leitura por grupo retida para todos (nenhum grupo marcado sozinho) |
| E4 | PASS | SST designado: inicia revisão e valida pela tela, com justificativa no histórico |
| E5 | PASS | SST designado: 320 px sem rolagem horizontal da página |
| C1 | PASS | recusa: SST designado em 2027-T1 não entra em 2027-T2 |
| V0 | PASS | plataforma revoga a designação: ready |
| V1 | PASS | recusa: SST com designação revogada perde o acesso |
| V2 | PASS | recusa: SST revogado não grava no registro · {"ok":false,"reason":"not_designated","error":"Você não é o SST designado para este ciclo. A designação é feita pela plataforma, a pedido do RH."} |
| V3 | PASS | RH: revogação reaparece como pendência que bloqueia |
| B1 | PASS | outra empresa: RH Beta vê o ciclo da Beta, sem perigos da Alfa |
| B2 | PASS | outra empresa: Beta sem SST designado: pendência que bloqueia |
| M0 | PASS | plataforma desabilita o Q1 da Beta: {"ok":true} |
| M1 | PASS | recusa: módulo Q1 desabilitado: nada é montado |
| M2 | PASS | plataforma reabilita o Q1 da Beta (estado restaurado): {"ok":true} |
| H1 | PASS | destino só local (app e API em loopback): localhost:8095 |
