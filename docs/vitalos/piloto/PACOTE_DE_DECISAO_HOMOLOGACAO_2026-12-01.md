# Pacote de decisão · iniciar a homologação do MVP Empresarial (01/12/2026)

**Estado:** nada foi executado. Este pacote só pede decisões e autorizações. Complementa `RUNBOOK_HOMOLOGACAO_D04.md` (onde homologar e quais autorizações pedir) e `MATRIZ_PRONTIDAO_HOMOLOGACAO_2026-12-01.md` (o que já foi provado e onde). Nenhuma pessoa nem dado real é usada sem autorização explícita; nenhuma resposta fictícia entra em organização real.

## 1. Decisões que precisam de resposta

| # | Decisão | Recomendação | Se não decidir |
| --- | --- | --- | --- |
| D-04 | Ambiente: A (staging existente, depois de conferir paridade de schema), B (projeto novo só para homologação) ou C (produção) | **A**, condicionada à paridade; **B** se a paridade falhar; **C descartada** | Nada é homologado |
| D-05 | Quem responde o Q2 nas organizações de teste | **Script sintético** contra o ambiente de homologação, com carimbo de dado sintético; pessoas reais só com consentimento por escrito e autorização explícita | Não há como chegar a 5 respostas |
| D-06 | Por quanto tempo guardar os dados de teste | **No máximo 14 dias** depois do último teste, ou antes se o roteiro terminar | Dados de teste sem prazo |
| D-07 | Pouso do operador depois do login | Manter `/onboarding` (sem custo) **ou** consulta de servidor no callback para ir a `/plataforma` (toca a autenticação; revisão própria) | Permanece `/onboarding` |
| D-08 | Ordem e fusão da pilha #84 → #85 → #86 e dos demais; migration `20261128120000` | Decidir **depois** da homologação; merge na `main` aplica a migration no projeto sincronizado | Nada é fundido |

## 2. Contas necessárias (todas sintéticas, em e-mails de caixa controlada pelo proponente, nunca de pessoas da equipe)

| Quantidade | Conta | Para quê |
| --- | --- | --- |
| 1 | Operador da plataforma | Ativar organizações, emitir o primeiro convite de RH, designar o SST revisor |
| 2 | RH (Alfa e Beta) | Preparar o Q1, abrir e selar a coleta, priorizar e acompanhar ações |
| 2 | Liderança (Alfa e Beta) | Registrar a evidência da execução |
| 1 | SST (só Alfa, designado como revisor) | Revisar o Q1; a Beta fica **sem** SST |
| 2 | Colaborador (Alfa e Beta) | Ver a devolutiva coletiva sem dados internos |
| 1 | RH de uma terceira organização nova | Provar o percurso do primeiro convite de RH |
| **9** | **Total de contas autenticadas** | |

Quem responde o Q2 **não precisa de conta**: o link do setor é anônimo. São 5 respostas na Alfa (publica) e 4 na Beta (fica protegida).

## 3. Ambiente e organizações

- 3 organizações fictícias marcadas como teste: Alfa (leitura publicada), Beta (protegida, sem SST) e uma terceira para o primeiro convite. Nunca a organização do IFT.
- Plano Piloto (o do Instituto), com o limite mensal de ondas: **1 onda por organização**. Se o roteiro precisar de mais, é uma nova decisão, não um desvio.
- App em modo de homologação apontando para o ambiente decidido; nunca o `.env` do projeto de produção.

## 4. Dados persistidos (proposta)

| O quê | Volume estimado | Contém pessoa real? |
| --- | --- | --- |
| Organizações de teste | 3 | Não |
| Contas e vínculos (perfis) | 9 | Só o e-mail de alias do proponente |
| Convites (primeiro RH e de membros) | cerca de 8 | E-mails de alias |
| Onda, setor, link anônimo | 2 ondas | Não |
| Respostas anônimas do Q2 | 9 envios de 32 itens (5 Alfa, 4 Beta) | **Não**, se sintéticas (D-05) |
| Preparação e revisão do Q1, plano, ações e evidências | poucas dezenas de registros | Não |

Fica **só no navegador** de quem testa (não vai ao banco): progresso da Academia e o diário. Sai com a limpeza do navegador.

## 5. Remoção (a executar só com autorização, ao fim do roteiro ou no prazo de D-06)

1. Conferir, por leitura, quais tabelas dependem de cada organização e se a exclusão em cascata cobre onda, respostas, planos e preparação do Q1 (**ainda não verificado**; nomes exatos das tabelas de preparação, revisão e plano a conferir no schema antes).
2. Excluir as 3 organizações de teste pelo procedimento autorizado e as 9 contas pelo painel administrativo do Auth.
3. Confirmar por leitura: 0 organizações, 0 perfis, 0 ondas, 0 respostas com o marcador de teste.
4. Registrar o resultado na matriz (§1 e §6.3 do runbook).

## 6. Autorizações a pedir (cada uma separada, nenhuma implícita)

- [ ] Acesso de leitura ao ambiente escolhido (manifesto de migrations e paridade de schema).
- [ ] Aplicar a migration `20261128120000` **somente** no ambiente de homologação.
- [ ] Criar as 3 organizações e as 9 contas e removê-las ao fim.
- [ ] Gravar as 9 respostas sintéticas (D-05), ou autorizar pessoas reais com consentimento.
- [ ] Abrir uma prévia do commit candidato apontando para o ambiente de homologação.

## 7. O que continua fora (pendências explícitas)

Aplicação do COPSOQ (externa); publicação formal da devolutiva pelo RH e comparação de leituras; ficha científica do Plano Se–Então; CI remota verde para qualquer versão da pilha.

## 8. Critério para parar

Parar e registrar se: a paridade de schema falhar; aparecer dado real no ambiente; qualquer passo exigir produção; a limpeza não puder ser confirmada por leitura.
