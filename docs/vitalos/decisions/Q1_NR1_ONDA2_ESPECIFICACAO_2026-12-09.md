# Q1 · NR-1 · Próxima rodada · Especificação · 09/12/2026

> Só especificação. Nada aqui está implementado. Decisões da fundadora que valem para a rodada: a triagem protegida continua **desligada para a coleta real** (`q1-sentinel.v1`); os cortes 40/60/75, 4/8/12 e os prazos continuam **critério interno pendente de revisão metodológica** (`q1-criteria.v1.methodStatus`). A Onda 1 foi aceita como ensaio sintético validado localmente (SHA remoto `200da57`, branch `feat/q1-nr1-onda1`). Merge, publicação e ativação da coleta real ficam para decisão separada.

## 1. Registro revisável de perigos fora do catálogo

**Por quê.** A listagem do guia do MTE (2025, p. 7) é exemplificativa (P-E4-5). A organização precisa registrar perigos próprios sem que eles virem verdade automática nem exponham quem os relatou.

**Quem propõe.** RH (`RH_ADMIN`), liderança (`LIDER_EQUIPE`) e SST designado, autenticados e na própria organização. O trabalhador não propõe direto nesta rodada: o que ele traz entra pela escuta coletiva, registrada pelo SST como origem `escuta_coletiva`, sem autor individual.

**Campos de uma proposta** (todos validados por esquema `.strict()`):

| Campo | Regra |
|---|---|
| `label` | 3–120 caracteres; recusado se repetir um dos 13 fatores do guia (comparação normalizada) |
| `description` | 10–1500 caracteres; sem nome, matrícula ou e-mail (validação de padrões e aviso na tela) |
| `possibleConsequence` | texto livre curto; não é diagnóstico |
| `groupIds` | grupos expostos declarados na preparação Q1; nunca pessoa |
| `origin` | `observacao_trabalho` · `escuta_coletiva` · `documento` · `relato_canal` |
| `evidence` | referência à evidência observada (controle/registro da preparação), opcional na proposta, obrigatória para validar |
| `proposedBy` | gravado pelo servidor (papel, não nome, nas telas); o cliente não envia |

**Estados e transições.** `proposto` → `em_revisao` → `validado` | `recusado`; `validado` → `arquivado` (com motivo). Só o SST designado muda de `em_revisao` para `validado`/`recusado`, sempre com justificativa (10–1500). Toda transição gera um evento imutável (quem, papel, quando, de/para, motivo). Nada é apagado; correção = nova versão.

**Versão.** Cada edição de conteúdo cria a versão `n+1`; o inventário cita `hazardId@versão`. Uma proposta validada entra no quadro de fatores como linha **"Perigo da organização"**, separada visualmente dos 13 do guia, com origem e versão.

**k ≥ 5 e proteção de quem relata.**
- A proposta nunca mostra autor individual a RH ou liderança; para o SST mostra o papel de quem propôs.
- Origem `escuta_coletiva` ou `relato_canal` ligada a grupo com menos de 5 pessoas fica marcada `grupo_protegido`: o perigo pode ser validado e tratado, mas a tela de RH e liderança não mostra qual grupo pequeno originou o relato (mostra "um grupo protegido"), e o total por origem não é publicado se permitir dedução por diferença (mesma regra de supressão secundária da adesão).
- Nenhuma proposta carrega resposta individual do questionário.

**Recusas (cada uma com teste):** papel sem permissão de propor; outra organização; rótulo igual a fator do catálogo; descrição com padrão de identificação pessoal; validação por quem não é o SST designado; validação sem evidência; transição fora da sequência; designação de SST revogada no meio da revisão (revisão volta para `em_revisao`, sem perder histórico); módulo Q1 desabilitado.

**Fora do escopo:** coleta real, banco compartilhado. A implementação usa a pilha descartável; a migration só sai para homologação com aceite.

## 2. Visão operacional do RH

O RH conduz o processo; não lê risco por pessoa nem a triagem.

| Etapa | O que o RH vê | O que o RH faz |
|---|---|---|
| Preparação | grupos declarados, quadro informado, comunicado, controles, estado da revisão técnica | declara grupos e quadro, publica o comunicado, designa o SST (já existe `assign`), responde à revisão |
| Coleta (quando autorizada) | adesão por grupo já suprimida (direta e por diferença), sem contagem de respostas; aviso demonstrativo de 60% | reforça convite e escuta; nunca vê quem respondeu |
| Inventário | estado de cada linha (sinal, hipótese, evidência observada, perigo validado) **sem** carga numérica, e o quadro de fatores com o estado; perigos da organização com estado e versão | propõe perigo fora do catálogo; acompanha pendências do SST |
| Plano de ação | medidas, responsáveis, prazos, execução e evidência | cria e acompanha ações; registra evidência de execução |
| Devolutiva | a devolutiva coletiva publicada por grupo (n ≥ 5) | agenda a conversa com as equipes; registra pedidos de revisão coletiva |

**O RH nunca vê:** resposta individual; contagem de respostas por grupo; carga por dimensão de grupo protegido; qualquer estado da triagem protegida (nem "protegido", nem "não divulgado"); autor individual de proposta ou relato; recorte com n < 5 ou dedutível por diferença; ranking de grupos ou pessoas.

**Provas exigidas:** teste de servidor por campo (o que entra e o que não entra na resposta do RH) e jornada autenticada em 320 px, com as mesmas checagens de supressão da Onda 1 e a ausência da seção de triagem.

## 3. Contrato de acesso do SST designado (substitui "SST vê tudo")

Hoje (`ONDA1_SECTIONS.sst` em `src/domain/nr1/q1-onda1-audience.ts`) o perfil `SST_PROFISSIONAL` recebe todas as seções. Na próxima rodada o acesso passa a depender de **designação**, não só de perfil, e a resposta lista exatamente os dados abaixo.

**Quem é o SST designado:** usuário com perfil `SST_PROFISSIONAL`, na organização da sessão, apontado como revisor da preparação Q1 corrente (`reviewerId` do comando `assign`), com designação ativa e módulo Q1 habilitado para a organização.

**Dados permitidos ao SST designado (lista fechada):**

| Seção | Campos |
|---|---|
| Adesão | por grupo: `visible` (taxa inteira em %, aviso) ou `protected` (motivo `below_k`/`secondary`); total com a mesma regra. Sem respostas nem quadro. |
| Inventário | por grupo visível e dimensão: camada, probabilidade (faixa), carga agregada 0–100, hipóteses (drivers), evidência observada da preparação, perigo validado e descrição; grupo protegido: só "protegido", sem linha por dimensão |
| Quadro de fatores | estado por fator e grupo, base (camadas), revisado pelo SST, tarefas de escuta |
| Perigos da organização | proposta, versão, estado, origem, evidência, histórico de transições (papel de quem propôs, sem nome) |
| Triagem protegida (só ensaio sintético; desligada na coleta real) | por recorte: `triage_required` · `no_triage_signal` · `protected` · `not_disclosed`; total: os mesmos ou `withheld`. Nunca contagem, item, resposta ou pessoa. |
| Critérios | id e versão do contrato, `methodStatus` e lacunas |
| Devolutiva | a mesma devolutiva coletiva publicada |

**Nunca, nem ao SST:** resposta individual; contagem de "sim" por item ou recorte; identidade de respondente; dado de outra organização; dado de onda com contrato diferente do gravado.

**Provas de recusa (uma por linha; teste de servidor e, onde houver tela, jornada autenticada):**

| Caso | Resultado esperado |
|---|---|
| Papel errado (COLABORADOR, LIDER_EQUIPE, RH_ADMIN) pedindo a visão do SST | só a visão do próprio papel; nenhum campo exclusivo do SST na resposta |
| Outra empresa (SST designado na organização B pedindo dados de A) | recusa sem dado; mesma resposta para "não existe" e "não é sua" |
| Designação revogada (SST deixa de ser o revisor) | recusa na chamada seguinte; nada em cache no cliente sobrevive à recarga |
| Módulo Q1 desabilitado para a organização | recusa `module_disabled`, sem dado |
| Papel, organização ou seção enviados pelo navegador | rejeitado pelo esquema `.strict()` (já provado na Onda 1 para papel, organização, seções e audiência) |
| Recorte com n < 5 (supressão direta) | `protected`, sem taxa, carga ou sinal |
| Recorte dedutível por diferença (supressão secundária) | `protected` (adesão) ou total `withheld` (triagem); a linha do grupo protegido é idêntica com e sem relato |

## 4. Referência de regressão e vínculo ao SHA

- Regressão Q1–Q2 de referência: **155 testes em 24 arquivos** (lista em `docs/vitalos/piloto/Q1_NR1_ONDA1_RESULTADOS_2026-12-09.md`), executada em `e6fb5b9`.
- Todo resultado de teste, gate, build ou jornada registrado nos documentos de resultados passa a citar o SHA em que foi executado (tabela "Resultado · SHA" no documento de resultados). Resultado sem SHA não conta como prova.

## Pendências que esta especificação não decide

P-E1-1 (regra da triagem para a coleta real), P-E2-2 e P-E2-3 (revisão dos cortes e lacunas, `q1-criteria.v2`), P-E1-2 (fluxo humano da triagem), P-E1-3 (CIPA), P-E5-2 (validação com pessoas reais), P-E4-4 (menu). A decisão sobre a visão do RH (P-E5-4) fica proposta na seção 2, aguardando aceite.
