# Pacote de decisão D-04 a D-08 · homologação do MVP Empresarial (revisão de 01/12/2026)

**Estado:** plano operacional para revisão. **Nada foi executado fora da pilha local descartável.** Nenhuma conta, dado persistente, questionário remoto, migration, SQL ou configuração remota foi criado ou tocado. A configuração abaixo (3 organizações, 9 contas, respostas sintéticas ao Q2, retenção máxima de 14 dias) é **proposta**, não autorização.

Complementa `RUNBOOK_HOMOLOGACAO_D04.md` e `MATRIZ_PRONTIDAO_HOMOLOGACAO_2026-12-01.md`. Regras: nenhuma pessoa real sem autorização explícita e consentimento aplicável; nenhuma resposta fictícia em organização real para atingir limiar de publicação; sintético, demonstração, protegido e real ficam identificáveis.

## 1. Decisões

| # | Decisão | Recomendação | Se não decidir |
| --- | --- | --- | --- |
| D-04 | Ambiente: A (staging existente, após paridade de schema), B (projeto novo só para homologação), C (produção) | **A** condicionada à paridade; **B** se a paridade falhar; **C descartada** | Nada é homologado |
| D-05 | Quem responde o Q2 nas organizações de teste | **Script sintético** com carimbo de teste, só contra o ambiente de homologação; pessoas reais só com consentimento por escrito e autorização explícita | Não há como chegar a 5 respostas |
| D-06 | Retenção dos dados de teste | **No máximo 14 dias** depois do último teste, ou antes se o roteiro terminar | Dados de teste sem prazo |
| D-07 | Pouso do operador depois do login | Manter `/onboarding`; alternativa: consulta de servidor no callback (toca autenticação; revisão própria). **Não alterado nesta onda** | Permanece `/onboarding` |
| D-08 | Ordem de fusão da pilha, migration `20261128120000` e **procedimento de remoção** (ver §5 e §11) | Decidir a fusão **depois** da homologação, **revisando #86 e D juntos**: o #86 não entra sozinho (§11). O procedimento de remoção precisa de decisão própria | Nada é fundido; remoção só parcial |

## 2. Paridade de schema (pré-condição, só leitura)

| Passo | Como | Evidência esperada | Responsável |
| --- | --- | --- | --- |
| 2.1 | `bun run parity` no commit candidato (local, sem rede) | Saída 0; manifesto de migrations do commit | Quem executa o gate |
| 2.2 | **Com autorização de leitura:** comparar a lista de migrations aplicadas no ambiente escolhido com `supabase/migrations.manifest.json` | Lista idêntica, exceto a `20261128120000` (ausente na `main`) | Founder autoriza; quem executa só lê |
| 2.3 | Registrar o resultado e o SHA avaliado na matriz | Diferença zero ou decisão de parar | Quem executa |

Se 2.2 mostrar diferença: **parar** e decidir entre alinhar o ambiente (nova autorização) ou usar a opção B.

## 3. Contas sintéticas (todas em e-mails de caixa controlada pelo proponente, nunca de pessoas da equipe)

| Quantidade | Conta | Organização | Para quê |
| --- | --- | --- | --- |
| 1 | Operador da plataforma | nenhuma | Ativar organizações, emitir o primeiro convite de RH, designar o SST revisor |
| 2 | RH | Alfa, Beta | Preparar o Q1, abrir e selar a coleta, priorizar e acompanhar ações |
| 2 | Liderança | Alfa, Beta | Registrar a evidência da execução |
| 1 | SST (designado revisor) | Alfa (Beta fica **sem** SST) | Revisar o Q1 |
| 2 | Colaborador | Alfa, Beta | Ver a devolutiva coletiva sem dados internos |
| 1 | RH de uma terceira organização | Gama | Provar o percurso do primeiro convite de RH |
| **9** | **Total de contas autenticadas** | | |

Quem responde o Q2 **não precisa de conta** (link anônimo): 5 envios na Alfa (publica), 4 na Beta (fica protegida).

**Identificação de teste (evita confundir sintético com real):** nome e identificador das 3 organizações começam por `TESTE-HML-`; e-mails usam um único alias reconhecível (ex.: `proponente+hml-<papel>-<org>`); nenhum desses nomes pode coincidir com a organização do IFT; ao fim, a contagem de organizações sem o prefixo deve ser a mesma de antes do teste.

## 4. Dados que seriam criados, finalidade e retenção

| O quê | Quantidade | Finalidade | Retenção |
| --- | --- | --- | --- |
| Organizações de teste | 3 | Isolamento e primeiro convite | até 14 dias após o último teste |
| Contas e vínculos | 9 | Papéis do roteiro | idem |
| Convites (primeiro RH e de membros) | cerca de 8 | Percurso de convite e recusas | idem; **ver §5 (linhas imutáveis)** |
| Ondas, setores, links anônimos | 2 ondas (uma por organização com coleta) | Coleta e publicação | idem |
| Respostas anônimas do Q2 | 9 envios (5 Alfa, 4 Beta), 32 itens cada | Limiar de publicação e proteção | idem; sintéticas (D-05) |
| Preparação e revisão do Q1, plano, ações, evidências | dezenas de registros | Ciclo de ponta a ponta | idem |
| Registro operacional (`ops_events`) | dezenas | Rastro de recusas | idem; **ver §5** |

Só no navegador de quem testa (não vai ao banco): progresso da Academia e o diário.

## 5. Remoção: privilegiada × aposentadoria (comparação; nenhuma das duas será executada em homologação sem decisão)

### 5.1 O que a prova local mostrou (pilha descartável; `removal-journey`, 19 verificações)

- **A exclusão direta da organização é recusada.** 15 chaves estrangeiras apontam para ela sem cascata (perfis, convites, ondas, setores, módulos, tabelas do Q1). Nada é apagado pela metade.
- **Os convites do primeiro administrador são imutáveis por desenho** (gatilho de auditoria `first_admin_immutable`): a remoção na ordem correta, sem privilégio, é recusada e desfeita.
- **`ops_events` não tem chave estrangeira** e mantém linhas depois da exclusão; só uma varredura explícita as remove.
- **29 chaves sem cascata apontam para as contas de login** (`auth.users`), inclusive `issued_by`, `accepted_by` e `revoked_by` do convite imutável. Uma conta só sai depois de todas as linhas que a citam.
- A ordem de remoção é derivada do catálogo (21 tabelas, dos dependentes para a organização); contas de login só saem depois dos perfis.

### 5.2 Comparação

| Critério | **A · Remoção privilegiada** | **B · Aposentadoria** |
| --- | --- | --- |
| O que é | Ordem derivada + suspender os gatilhos de usuário nas 21 tabelas **dentro de uma transação**, apagar tudo, reativar os gatilhos antes do `commit` | Mesma ordem, **sem** apagar a organização nem os convites imutáveis; nenhum gatilho é tocado |
| O que sobra (provado local) | **Nada**: 0 linhas nas 28 tabelas com `org_id` e nas 7 com `wave_id`; 0 perfis; 0 contas de login da organização; 0 gatilhos desativados; organização irmã intacta | A **organização** (nome e identificador), o **convite imutável** e a **conta de login do primeiro administrador** (o convite a referencia; a remoção da conta é recusada pelo banco). Todo o resto: 0. Organização irmã intacta |
| Exige alteração do banco do ambiente | **Sim**, transitória. Exige ser **dono das tabelas** (ou membro desse papel) para `ALTER TABLE … DISABLE TRIGGER USER`; superusuário não é necessário para isso. No Supabase o dono costuma ser `postgres` (**conferir no ambiente**). Remover contas de login exige ainda a chave de serviço. **Autorização própria** | **Não** (só `delete` comuns na ordem derivada) |
| Dado pessoal remanescente | Nenhum | O e-mail de **uma** conta por organização aposentada (alias do proponente, se D-05/§3 forem seguidos) |
| Risco principal | Erro de escopo apaga trilha de auditoria de **outra** organização (as tabelas de eventos do Q1 estão na ordem); a suspensão de gatilhos trava escritas concorrentes nas tabelas; uso de papel dono e chave de serviço em ambiente compartilhado | "Organização zumbi" misturada às reais: o schema **não tem** sinal de estado, só o nome; identificador e nome ficam ocupados; acúmulo a cada rodada de teste |
| Recuperação se falhar no meio | Transação única: o servidor desfaz tudo, inclusive se a conexão cair; gatilhos voltam ao estado anterior. Falha **fora** de transação deixa gatilhos desligados: por isso a conferência de gatilhos (abaixo) é obrigatória | Transação única: o servidor desfaz tudo. Sem gatilhos a restaurar |
| Reversibilidade | **Nenhuma** (dados apagados; refazer só recriando a massa) | Nenhuma para os dados apagados; a organização e o convite permanecem e podem ser **reutilizados** na rodada seguinte |
| Esforço de prova de limpeza | Maior: conferir todas as tabelas, perfis, contas, gatilhos e irmãs | Menor, com resíduo **esperado e listado** |
| Atende a retenção de 14 dias (D-06) | Totalmente | **Parcialmente**: dados de teste saem, mas organização, convite e uma conta ficam; decidir se isso é aceitável |

### 5.3 Prova de limpeza (só leitura, a repetir no ambiente após a execução autorizada)

| Verificação | A · privilegiada | B · aposentadoria |
| --- | --- | --- |
| Contagem por tabela com `org_id`/`wave_id` | **0** em todas | **0**, exceto `first_admin_invites` (esperado) |
| `profiles` da organização | 0 | 0 |
| Contas de login com os e-mails de teste | 0 | Só a do primeiro administrador (listar e conferir que é alias) |
| Gatilhos de usuário desativados (`tgenabled = 'D'`) nas 21 tabelas | **0** (obrigatória) | n/a (não tocados) |
| Organizações sem o prefixo `TESTE-HML-` | Mesma contagem de antes | Mesma contagem de antes |
| Outras organizações de teste (ex.: Alfa/Beta) | Mesmas contagens | Mesmas contagens |
| `ops_events` da organização | 0 (varredura explícita) | 0 (varredura explícita) |

### 5.4 Recomendação

**B (aposentadoria) como padrão**, com as mesmas 3 organizações **reutilizadas** entre rodadas (evita o acúmulo), porque não suspende nenhuma trilha de auditoria nem exige privilégio elevado. Adotar **A** só se o founder exigir remoção total das contas **e** autorizar, em separado, a suspensão transitória de gatilhos no ambiente (com janela sem outros usuários e a conferência de gatilhos acima). Em qualquer caso: executar primeiro um ensaio com contagem (`select count`) das linhas a apagar, em transação com `rollback`, antes do `commit`.

A organização aposentada pode ser **reutilizada** com um novo primeiro administrador (provado local: marcação por nome, novo convite, aceite; o convite antigo permanece e o histórico cresce um por rodada). Detalhe operacional e resultado observado: `PROPOSTA_APOSENTADORIA_E_IDENTIFICACAO_ORGS_TESTE_2026-12-01.md`.

**Decisão D-08 (remoção):** A, B ou B agora e A depois. **Nada foi executado em homologação.**

## 6. Roteiro, resultado esperado, recuperação e responsável

| # | Passo | Resultado esperado | Se falhar | Responsável |
| --- | --- | --- | --- | --- |
| 1 | Operador emite o primeiro convite (organização Gama) | Link emitido; convite pendente na lista | Revogar e reemitir; não reutilizar link | Executor |
| 2 | Conta errada e RH de outra organização abrem o link | Recusados, sem botão de aceite | Se aceitarem: **parar** (falha de isolamento) | Executor |
| 3 | A convidada aceita | Pousa em `/rh` da própria organização; sem ver outras | Reabrir o convite; não duplicar vínculo | Executor |
| 4 | RH Alfa convida liderança, SST e colaborador; aceitam | Pouso por papel (`/lider`, `/sst`, `/colaborador`) | Revogar e reemitir | Executor |
| 5 | Q1: RH prepara, operador designa o SST, SST revisa e devolve | Devolutiva visível ao RH; SST acha a revisão em `/sst` e volta a `/sst` | Reler preparação; conferir designação | Executor |
| 6 | RH abre a coleta Q2 e emite o link do setor | Link anônimo ativo | Revogar e reemitir | Executor |
| 7 | 5 envios sintéticos na Alfa e 4 na Beta (D-05) | Alfa publicada; Beta **protegida**, sem número | Contagem errada: não completar com dado fictício fora do roteiro | Executor |
| 8 | Estados do link: revogado, expirado, inválido | Avisos claros, sem questionário | — | Executor |
| 9 | Agir: prioridade, responsável, prazo, evidência (liderança) | Evidência na síntese do RH; ausente para colaborador | Reabrir ação | Executor |
| 10 | Devolutiva coletiva ao colaborador | Só o permitido; "o que foi observado" separado de "o que falta avaliar" | **Parar** se aparecer responsável, evidência interna ou contagem protegida | Executor |
| 11 | Beta: tentar ler a Alfa por rota e por API | Recusado; sem nome nem plano da Alfa | **Parar** | Executor |
| 12 | Remoção (D-08) e prova de ausência de resíduos (§5) | Zero resíduos, ou resíduos esperados e identificados | Registrar o que sobrou | Executor + founder |

## 7. Riscos de confundir sintético com real e controles

| Risco | Controle |
| --- | --- |
| Conta de teste com e-mail de pessoa real | Só alias do proponente; lista de contas aprovada antes |
| Organização de teste confundida com a do IFT | Prefixo `TESTE-HML-` obrigatório; contagem de organizações sem prefixo conferida antes e depois |
| Respostas sintéticas lidas como reais | Carimbo no envio e relatório marcado como teste; nunca em organização real (D-05) |
| Apontar o app para produção por engano | `.env` do projeto nunca usado; preflight do ambiente; a opção C é descartada |
| Resíduo depois da remoção | §5: roteiro ordenado, varredura de tabelas sem chave estrangeira e prova de contagem |

## 8. Autorizações a pedir (cada uma separada, nenhuma implícita)

- [ ] Leitura do ambiente escolhido (manifesto de migrations; passo 2.2).
- [ ] Aplicar a migration `20261128120000`, **na versão final (com a correção de D; §11)**, **somente** no ambiente de homologação.
- [ ] Criar as 3 organizações e as 9 contas e removê-las/aposentá-las ao fim (inclui a escolha do §5: privilegiada **ou** aposentadoria).
- [ ] Gravar as 9 respostas sintéticas (D-05), ou autorizar pessoas reais com consentimento.
- [ ] Abrir uma prévia do commit candidato apontando para o ambiente de homologação.

## 9. Fora do escopo e pendências

Aplicação do COPSOQ (externa); publicação formal da devolutiva pelo RH e comparação de leituras; ficha científica do Plano Se–Então; alteração do pouso do operador (D-07); CI remota do candidato (nenhuma: #85, #86 e o primeiro ramo seguinte não disparam o gate; do segundo (B) em diante o disparo é esperado e nunca foi observado; ver `CANDIDATO_INTEGRADO_2026-12-02.md` §2).

## 10. Parar se

A paridade de schema falhar; aparecer dado real no ambiente; um passo exigir produção; qualquer recusa de isolamento (passos 2, 11) não ocorrer; a limpeza não puder ser confirmada por leitura.

## 11. D-08: revisar #86 e D juntos

**O fato (conferido no repositório local):** o #86 cria `20261128120000`; o ramo D (`2998c67`), mais acima na pilha, **edita o mesmo arquivo** para que `accept_member_invite` e `provision_organization_from_invite` recusem a chamada quando não há claims JWT. O candidato leva a versão de D (mesmo blob, `sha256 499161d5…`, 20186 bytes, iguais ao manifesto).

**O risco:** com o #86 fundido antes de D, a versão pode ser registrada como aplicada pelo nome e a edição de D **não ser reaplicada**. Repositório e manifesto diriam que a correção existe; o banco não a teria. Isso descreve o histórico padrão do Supabase; **o comportamento da sincronização do Lovable não foi verificado**.

**Recomendação:** revisar o #86 e o diff da migration em D como uma só mudança de banco, e integrar de uma vez um candidato que já contenha D. A antiga ordem "#84 → #85 → #86" fundidos um a um fica **retirada**. Se a fusão precisar ser por etapas, a mudança de D vira antes uma migration nova (exige autorização para escrevê-la).

**A verificar antes de integrar** (tudo pendente; as leituras remotas precisam de autorização própria):

| # | Verificação | Como | Parar se |
| --- | --- | --- | --- |
| 1 | A versão `20261128120000` já consta no histórico de algum ambiente (produção, staging, prévia)? | Leitura de `supabase_migrations.schema_migrations` | Constar: a edição de D não chegará; escrever migration nova |
| 2 | Como o Lovable decide o que aplicar (versão, nome ou conteúdo) e onde registra | Documentação ou suporte do Lovable; histórico de uma aplicação anterior deste projeto | Sem resposta: não integrar por etapas |
| 3 | Quando o Lovable aplica (no merge, na sincronização ou por ação manual) e em qual banco; se ramo ou prévia também aplica | Idem; configuração do projeto, só leitura | Aplicar fora do momento autorizado |
| 4 | O histórico remoto e o manifesto do commit a integrar coincidem no restante | Passo 2.2 | Qualquer diferença |
| 5 | O arquivo no commit a integrar é a versão final | `git rev-parse <sha>:supabase/migrations/20261128120000_*.sql` igual ao de D; `bun run parity` | Blob diferente |
| 6 | Depois de aplicada (somente no ambiente autorizado), as duas funções vigentes contêm a recusa sem claims | Leitura da definição das funções | Recusa ausente |

A fusão na `main` com migration equivale a **aplicação remota**: autorizar a fusão é autorizar a migration, e as duas decisões continuam separadas e **não tomadas**.
