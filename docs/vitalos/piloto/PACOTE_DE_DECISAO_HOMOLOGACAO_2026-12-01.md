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
| D-08 | Ordem de fusão da pilha, migration `20261128120000` e **procedimento de remoção** (ver §5, achados R-A e R-B) | Decidir **depois** da homologação; o procedimento de remoção precisa de decisão própria | Nada é fundido; remoção só parcial |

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
| Convites (primeiro RH e de membros) | cerca de 8 | Percurso de convite e recusas | idem; **ver R-A (linhas imutáveis)** |
| Ondas, setores, links anônimos | 2 ondas (uma por organização com coleta) | Coleta e publicação | idem |
| Respostas anônimas do Q2 | 9 envios (5 Alfa, 4 Beta), 32 itens cada | Limiar de publicação e proteção | idem; sintéticas (D-05) |
| Preparação e revisão do Q1, plano, ações, evidências | dezenas de registros | Ciclo de ponta a ponta | idem |
| Registro operacional (`ops_events`) | dezenas | Rastro de recusas | idem; **ver R-B** |

Só no navegador de quem testa (não vai ao banco): progresso da Academia e o diário.

## 5. Remoção: o que a prova local mostrou (pilha descartável; `removal-journey`, 11 verificações)

A remoção **não** é um único comando. Achados observados:

- **R-A · A exclusão direta da organização é recusada.** 15 chaves estrangeiras apontam para ela sem cascata (perfis, convites, ondas, setores, módulos, tabelas do Q1). O banco recusa e não apaga nada pela metade.
- **R-A · Convites do primeiro administrador são imutáveis por desenho** (gatilho de auditoria `first_admin_immutable`). Na ordem correta de remoção, **sem privilégio**, a transação é recusada e desfeita. Com o **procedimento privilegiado** (suspender os gatilhos de usuário só nas tabelas da ordem, dentro da mesma transação, reativando antes do commit; as chaves estrangeiras continuam valendo) a remoção completa foi aceita e, depois, **nenhuma tabela manteve linha** da organização, nenhum perfil e nenhuma conta de login restaram, nenhum gatilho ficou desativado e a organização irmã (Alfa) ficou intacta.
- **R-B · `ops_events` não tem chave estrangeira** e mantém linhas da organização após a exclusão. A prova local só zerou os resíduos com uma **varredura explícita** das tabelas com `org_id`/`wave_id` sem chave estrangeira.
- **Ordem:** a jornada deriva do catálogo 21 tabelas, dos dependentes para a organização (perfis, respostas, planos, ondas, setores, convites, módulos, eventos do Q1…). Contas de login só saem **depois** dos perfis.

**Consequência para a decisão D-08:** em homologação a remoção exige (a) o roteiro ordenado acima, (b) a decisão sobre o procedimento privilegiado, que é uma alteração de banco do ambiente (**exige autorização própria**) ou, alternativamente, (c) **aposentar** a organização de teste sem excluí-la: apagar respostas, ondas, perfis e contas e manter só a organização e os convites imutáveis, identificados pelo prefixo `TESTE-HML-`. A opção (c) deixa resíduos **por escolha**, não por falha. **Não aplicar nada disso sem decisão.**

Prova de ausência de resíduos (a repetir em homologação, só leitura): contagem por tabela com `org_id` e `wave_id` = 0; `profiles` = 0; consulta ao serviço de autenticação sem os e-mails de teste; organizações sem o prefixo = contagem de antes; Alfa/Beta (outra organização de teste) com as mesmas contagens.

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
- [ ] Aplicar a migration `20261128120000` **somente** no ambiente de homologação.
- [ ] Criar as 3 organizações e as 9 contas e removê-las/aposentá-las ao fim (inclui a decisão R-A: procedimento privilegiado **ou** aposentadoria).
- [ ] Gravar as 9 respostas sintéticas (D-05), ou autorizar pessoas reais com consentimento.
- [ ] Abrir uma prévia do commit candidato apontando para o ambiente de homologação.

## 9. Fora do escopo e pendências

Aplicação do COPSOQ (externa); publicação formal da devolutiva pelo RH e comparação de leituras; ficha científica do Plano Se–Então; alteração do pouso do operador (D-07); CI remota verde (os PRs empilhados sobre bases diferentes da `main` não disparam o gate: ver matriz §2).

## 10. Parar se

A paridade de schema falhar; aparecer dado real no ambiente; um passo exigir produção; qualquer recusa de isolamento (passos 2, 11) não ocorrer; a limpeza não puder ser confirmada por leitura.
