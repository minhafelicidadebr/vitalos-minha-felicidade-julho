# Runbook · homologação da Onda 0 (decisão D-04)

Pacote de decisão e de execução para o dia em que a homologação for autorizada. **Este documento não executa nada**: não acessa banco, não aplica migration e não cria conta. O bloqueio operacional da produção (desde 28/07/2026) continua valendo, e o acesso a qualquer projeto remoto, inclusive o de staging, exige autorização específica por tarefa.

Base: `PRONTIDAO_VITALOS_EMPRESARIAL.md` (§1, §6.3, §7–§9), `AMBIENTES_E_DEPLOY.md`, `RUNBOOK_MIGRACOES_LOVABLE.md`, `ROTEIRO_TESTE_CONVITE_ORG_FICTICIA_2026-11-23.md`.

## 1. Decisão D-04: onde homologar

| Opção | O que é                                                                                    | Prós                                                                              | Contras                                                                                         | Veredito                                   |
| ----- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------ |
| A     | Projeto de staging existente (`vitalos-staging`), app em modo `preview` apontando para ele | Já separado de produção; o preflight tem o par `preview → staging`; sem dado real | Paridade de schema com o candidato **não comprovada**; acesso depende de autorização por tarefa | **Recomendada**, condicionada ao passo 4.1 |
| B     | Projeto remoto novo, só para homologação                                                   | Schema limpo e controlado; sem herança de dados                                   | Custo e tempo de provisionar; mais um ambiente a governar                                       | Plano B se a paridade da opção A falhar    |
| C     | Organização de teste dentro do banco de produção                                           | Nenhum ambiente novo                                                              | Conflita com o bloqueio vigente e com a regra de "produção nunca é ambiente de teste"           | **Descartada**                             |

Quem decide: o founder. A escolha deve ser registrada em `PRONTIDAO_VITALOS_EMPRESARIAL.md` (D-04) com a data.

## 2. Autorizações específicas a pedir (cada uma separada, nenhuma implícita)

- [ ] **Acesso ao ambiente escolhido** para leitura do manifesto de migrations e conferência de schema (passo 4.1). Escopo: só leitura.
- [ ] **Aplicar a migration `20261128120000` somente no ambiente de homologação**, pelo procedimento de `RUNBOOK_MIGRACOES_LOVABLE.md`. Não implica merge na `main`, que aplicaria a migration no projeto sincronizado.
- [ ] **Criar duas organizações de teste e suas contas** no ambiente de homologação e **removê-las ao final**.
- [ ] **Contas de teste com e-mails do próprio proponente** (aliases), nunca de pessoas da equipe.
- [ ] **Publicar/abrir uma prévia** do commit candidato apontando para o ambiente de homologação.
- [ ] **Correção SQL de `accept_member_invite`** (ver §6.2 da matriz): só depois de decisão separada; sem ela, o item "identidade do aceite" fica como lacuna conhecida.

## 3. Pré-condições técnicas (todas obrigatórias)

1. SHA candidato definido e registrado. O gate local (`bun run gate`) verde nesse SHA.
2. CI do PR verde (o primeiro check real do GitHub ainda não rodou; ver §6, L-1).
3. Preflight do comando de execução recusando produção: `--runtime=preview --db=staging`, com referências de staging e de produção distintas (identidade exata, `AMBIENTES_E_DEPLOY.md`). Nenhuma variável de produção no ambiente de quem executa.
4. Responsável pela execução e responsável pela autorização identificados e diferentes quando possível.

## 4. Passos

### 4.1 Paridade de schema (só leitura, antes de qualquer teste)

Comparar o manifesto de migrations do candidato (`scripts/migration-manifest.ts`) com o que o ambiente registra. Se houver migration do candidato ausente ou objeto divergente, **parar** e voltar à decisão A × B. Não inserir linhas em `supabase_migrations.schema_migrations`.

### 4.2 Massa de teste

- Duas organizações fictícias (Alfa e Beta), plano Growth.
- Uma conta por papel em cada organização: RH, liderança, SST e colaborador, com os e-mails do proponente.
- Respostas sintéticas suficientes para o recorte da Alfa publicar (k ≥ 5) e o da Beta ficar protegido (k < 5). **Como gerar essas respostas no ambiente remoto sem usar produção ainda não está definido** (ver §6, L-2).

### 4.3 Roteiro por item (execução guiada)

Os scripts de `scripts/integ-local/` recusam alvo que não seja a pilha descartável, por desenho. Em homologação os itens são executados **à mão**, seguindo o mesmo roteiro, e a evidência é colhida como indicado.

| Item                             | Passos                                                                                                        | Aceite                                                                                          | Prova local de referência                    |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------- |
| 0.1 Onboarding                   | Org limpa → primeiro administrador → aceite → `/rh` → preparação Q1 → nova sessão e retomada; repetir na Beta | Cada passo ok; Beta sem nenhuma leitura da Alfa                                                 | `onboarding-journey.ts` (15/15)              |
| 0.2 Revogar e reenviar convite   | Cancelar, reenviar, abrir a tela pública do convite; checar assentos com o plano real                         | Convite cancelado não aceita; reenvio gera novo link; teto respeitado; isolamento entre orgs    | `invite-revoke-journey.ts` (12/12)           |
| 0.3b Rotas por papel             | Colaborador nas rotas de RH; RH com persona de colaborador salva; liderança e SST em navegador                | Negado/aberto conforme o papel da conta; dado só depois do contexto resolvido                   | `browser-journey.ts` e §8 da matriz          |
| `/ondas` no servidor             | RH, C-Level, SST e liderança                                                                                  | Só quem pode transiciona; os demais veem sem botões ou são recusados                            | `ondas-authz-journey.ts` (13/13)             |
| 1.1 Q1 RH + SST                  | Preparação, revisão técnica do SST, devolução com ajustes, retomada                                           | Estado persiste; colaborador e liderança sem acesso                                             | `q1-review-journey.ts` (16/16)               |
| 2.1 Q2                           | Leitura agregada → prioridade → plano → atribuição → evidência → síntese                                      | Alfa publicada, Beta protegida; liderança vê só suas ações                                      | `mo2-journey.ts`                             |
| Identidade do aceite             | Aceitar convite com e-mail divergente do convidado; confirmação de e-mail no Auth                             | Recusado; nenhuma conta ligada à organização errada                                             | Descrito na §6.2 da matriz (SQL não escrito) |
| Síntese Q5 e painel da liderança | Liderança → ação → registro → síntese; RH vê a organização; SST e colaborador recusados                       | Execução, decisão, aprendizagem, mudança e efeito em campos distintos; sem dado de demonstração | `browser-journey.ts`                         |
| Ciência em prática               | Estudo concluído por colaborador; progresso separado por conta                                                | Liderança não herda o progresso do colaborador                                                  | `browser-journey.ts`                         |

### 4.4 Evidência por item

Registrar: SHA candidato, ambiente identificado pela referência curta, data e hora, papel, resultado, `requestId` quando existir e captura de tela. Sem esses campos o item continua "Implementada".

## 5. Parar e registrar quando

- qualquer dado de outra organização aparecer;
- qualquer requisição sair para um projeto que não seja o de homologação;
- erro de permissão inesperado;
- "função não encontrada" (cache de schema da API): pedir a recarga ao responsável, não repetir;
- credencial ou chave ausente: não improvisar nem pedir a chave de produção.

## 6. Lacunas conhecidas deste runbook

| ID  | Lacuna                                                                                                             | Efeito                                               |
| --- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| L-1 | O gate do CI só dispara em PR de qualquer base a partir do commit `bf997a2`; o primeiro check real ainda não rodou | A pré-condição 2 não pode ser dada como cumprida     |
| L-2 | Sem definição de como criar respostas sintéticas (k ≥ 5) no ambiente remoto                                        | Item 2.1 fica manual e incompleto até decidir        |
| L-3 | Sem runner de homologação com guarda de alvo remoto                                                                | Execução manual; menos repetível que a jornada local |
| L-4 | Paridade de schema do ambiente A desconhecida                                                                      | Pode forçar a opção B                                |
| L-5 | Confirmação de e-mail no Auth do ambiente não verificada                                                           | O item "identidade do aceite" depende dela           |

## 7. Encerramento

1. Atualizar a matriz (§1 e §6.3): "Implementada" passa a "Comprovada" **só** onde houver evidência em homologação.
2. Remover as organizações e contas de teste pelo procedimento autorizado e confirmar por leitura.
3. Registrar o que não foi provado.
4. Merge, publicação em produção e migration na `main` seguem como decisões separadas.
