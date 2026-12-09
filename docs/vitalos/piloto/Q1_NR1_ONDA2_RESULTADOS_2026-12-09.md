# Q1 · NR-1 · Onda 2 · Resultados do ensaio local · 09/12/2026

Escopo autorizado: execução local. Sem push, merge, migration em ambiente compartilhado, coleta real ou publicação. Sentinela só sintética (contrato real `q1-sentinel.v1` desligado), cortes como critério interno pendente, CIPA sem permissão nova.

## 1. Branch e SHAs

| Item | SHA |
|---|---|
| Base (Onda 1 enviada para revisão) | `200da57` |
| Especificação da Onda 2 (cherry-pick de `ba2c396`) | `69106bc` |
| Código: registro de perigos, visão do RH, contrato de acesso, migration descartável | `5049e7a` |
| Jornada 320 px e ajuste de texto | `1440113` (**SHA de código validado**) |
| Documentação e capturas | commit seguinte, só `docs/` |

Branch local: `feat/q1-nr1-onda2`. `feat/q1-nr1-onda1` não foi movida (local `ba2c396`, remota `200da57`).

## 2. Entregas

| Pedido | Entrega | Decisão |
|---|---|---|
| Registro revisável de perigos fora do catálogo | Motor somente-acréscimo, RPC e tabela na pilha descartável, server function, telas de proposta e de revisão | `Q1_NR1_ONDA2_E6_REGISTRO_PERIGOS_2026-12-09.md` |
| Visão operacional do RH | Começa por etapa, pendências e prazos; adesão só publicável; perigos sem autor | `Q1_NR1_ONDA2_E7_VISAO_RH_2026-12-09.md` |
| Contrato de acesso do SST designado | Acesso por organização, ciclo e designação; lista exata de chaves por papel; barreira na saída; provas de recusa | `Q1_NR1_ONDA2_E8_CONTRATO_ACESSO_SST_2026-12-09.md` |
| Pendências | Resolvidas P-E4-5 e P-E5-4; novas P-O2-1 a P-O2-7 | `Q1_NR1_PENDENCIAS_2026-12-09.md` |

## 3. Resultados por camada · SHA `1440113`

| Camada | Resultado |
|---|---|
| Gate (`bun test src scripts` + paridade + `tsc` + varredura de segredos) | 5185 aprovados, 0 falhas, 458 arquivos |
| Regressão Q1–Q2 (24 arquivos de referência de `bf53a2e`) | **155 aprovados, 0 falhas, 24 arquivos**. Lista inalterada e nenhum dos 24 arquivos mudou desde `bf53a2e` |
| Build de produção | verde |
| Testes novos da onda | motor de perigos 10 · motor do ciclo 4 · servidor de perigos 9 · contrato de acesso 17 · telas da Onda 2 5 · visão por papel 10 (atualizado) · tela da Onda 1 (atualizado) |
| Migration na pilha descartável | aplicada; conferência no próprio arquivo: `authenticated` sem EXECUTE, `service_role` sem acesso direto à tabela |
| Jornada autenticada 320 px | 43 de 43 verificações |

## 4. Pilha descartável

Projeto `vitalos-q1nr1-onda1`, API `127.0.0.1:57931`, banco `127.0.0.1:57932`, correio `127.0.0.1:57934`, app `localhost:8095` com `--no-env-file`. Preflight: `runtime=local banco=local projeto=(local)`. Guarda de portas: ok. Destinos de rede vistos pelo navegador: só `localhost:8095` e `127.0.0.1:57931` (H1). O `.env` rastreado (produção) não foi lido nem alterado.

## 5. Jornada por papel · SHA `1440113`

Script: `scripts/integ-local/q1-nr1-onda2-journey.ts` (cópia com portas 57931/8095 na pilha descartável). Capturas: `docs/vitalos/piloto/provas/q1-nr1-onda2/`.

| Papel ou situação | Verificações | Captura |
|---|---|---|
| Sem sessão | S0 | — |
| Trabalhador | T1–T3 | `onda2-trabalhador-320.png` |
| Liderança | L1–L4 | `onda2-lideranca-320.png` |
| RH | R1–R6 | `onda2-rh-320.png` |
| SST designado | E1–E5 | `onda2-sst-designado-320.png` |
| SST sem designação | N1–N2 | `onda2-sst-nao-designado-320.png` |
| Outro ciclo | C1 | — |
| Designação revogada | V0–V3 | `onda2-sst-revogado-320.png` |
| Outra empresa | B1–B2 | `onda2-outra-empresa-320.png` |
| Q1 desabilitado | M0–M2 | `onda2-q1-desabilitado-320.png` |
| Recusas pela API (mesmo caminho da tela) | P1–P10 | — |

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
| L2 | PASS | liderança: grupo protegido vira marcador, sem nome |
| L3 | PASS | liderança: sem ciclo do RH, fila do SST, inventário ou triagem |
| L4 | PASS | liderança: 320 px sem rolagem horizontal |
| R1 | PASS | RH: a tela começa pelo ciclo · Ciclo do Q1 | Adesão por grupo | Perigos da organização (fora da lista do guia) |
| R2 | PASS | RH: etapa atual, prazos e pendências |
| R3 | PASS | RH: SST designado: sem pendência de designação |
| R4 | PASS | RH: adesão só publicável: A 70%, B e C protegidos sem número |
| R5 | PASS | RH: nunca respostas, triagem, inventário, autor ou devolutiva de grupo |
| R6 | PASS | RH: 320 px sem rolagem horizontal |
| E1 | PASS | SST designado: fila com origem, papel de quem propôs e evidência |
| E2 | PASS | SST designado: inventário, 13 fatores, triagem sintética e critérios |
| E3 | PASS | SST designado: recorte protegido direto (C) e por diferença (B na adesão) |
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

## 6. Dependência da migration `20261209120000` (Q3–Q4)

- `bf53a2e..feat/q3-q4-mensuracao-continuidade` (`ad8f6ed`): 24 arquivos; inclui `20261209120000_wave_creation_atomic_idempotent.sql`, `db-adapter`, `wave-admin`, convite e captura de respostas.
- `bf53a2e..feat/q1-nr1-onda2`: nenhum código usa a migration `20261209120000` nem seus objetos. A única menção é uma linha de documentação da especificação.
- Arquivo em comum: só `supabase/migrations.manifest.json`. As duas branches acrescentam uma migration ao manifesto, então o merge do segundo gera conflito ali (`git merge-tree` confirma). Nenhum outro conflito.
- Ordem de timestamps: Q3–Q4 `20261209120000` < Q1 `20261209160000`. Aplicar na ordem do nome é coerente.
- **Conclusão:** a branch do Q1 não depende da migration `20261209120000`. A Onda 1 (`200da57`) não tem migration. A Onda 2 tem migration própria, independente, que hoje só existe na pilha descartável.

## 7. Ordem recomendada de revisão e homologação

1. **Q1 Onda 1** (`feat/q1-nr1-onda1`, remota `200da57`): já está em revisão; não tem migration, então pode ser revisada e homologada sem tocar banco.
2. **Q3–Q4** (`feat/q3-q4-mensuracao-continuidade`): a migration `20261209120000` tem aceite pendente; homologar e aplicar primeiro mantém a ordem dos timestamps.
3. **Q1 Onda 2** (`feat/q1-nr1-onda2`): depois de Q3–Q4, refazer o manifesto com `bun run manifest:write` sobre a base atualizada (resolve o único conflito) e só então pedir aceite da migration `20261209160000`.

Se Q3–Q4 atrasar, a Onda 2 pode seguir antes. Nesse caso a migration de Q3–Q4, que tem o horário menor, seria aplicada depois da Onda 2, fora de ordem. Convém dar a ela um horário posterior antes de aplicar.

## 8. Pendências

Ver `docs/vitalos/decisions/Q1_NR1_PENDENCIAS_2026-12-09.md` (P-E1-1, P-E1-2, P-E1-3, P-E2-1, P-E2-2, P-E2-3, P-E3-2, P-E4-2, P-E4-3, P-E4-4, P-E5-1, P-E5-2, P-E5-3 e P-O2-1 a P-O2-7). Exigem aceite separado: push de `ba2c396` e de `feat/q1-nr1-onda2`, merge, migration compartilhada, coleta real.
