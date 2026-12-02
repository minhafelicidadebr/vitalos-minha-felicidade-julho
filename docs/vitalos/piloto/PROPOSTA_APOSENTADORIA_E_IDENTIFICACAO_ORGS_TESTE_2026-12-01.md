# Proposta operacional · aposentar e identificar organizações de teste (01/12/2026)

**Estado: proposta para decisão. Nada foi executado fora da pilha local descartável.** As decisões D-04 (ambiente), D-05 (dados sintéticos), D-06 (retenção), D-07 (pouso do operador) e D-08 (ordem de fusão e procedimento de remoção) **continuam pendentes** até aprovação. Esta proposta detalha a opção B (aposentadoria) do pacote `PACOTE_DE_DECISAO_HOMOLOGACAO_2026-12-01.md` §5 e só vale se B for escolhida.

## 1. O que a prova local estabeleceu (pilha descartável; `removal-journey`, 19 verificações)

| Fato observado | Consequência |
| --- | --- |
| Não existe coluna de estado em `organizations` (só id, nome, slug, pacote, plano, dados cadastrais e data de criação) | A identificação de teste e de aposentadoria **só pode** ser por convenção (nome, slug) e por registro externo, **sem mudar o schema** |
| O nome pode ser alterado e nenhum gatilho o impede (A7) | A marcação "aposentada" por nome é viável |
| O convite do primeiro administrador é imutável e fica ligado à organização (A3, A7) | A organização **não** é apagada; o convite permanece com o e-mail convidado |
| 29 chaves sem cascata apontam para as contas de login; o convite imutável referencia quem emitiu e quem aceitou (A2) | A conta de login do primeiro administrador **permanece**; a conta do operador que emitiu também (é conta da plataforma) |
| Tudo o mais é removível sem privilégio, em uma transação, na ordem derivada do catálogo (A1) | Respostas, ondas, setores, links, planos, perfis, módulos e eventos saem |
| A organização aposentada pode receber um **novo** primeiro administrador e voltar a operar (A8, A9) | **Reutilização** é possível: não é preciso criar organizações novas a cada rodada |
| O convite antigo permanece e o novo se soma a ele (A10) | O histórico de convites cresce um por rodada de reutilização |

## 2. Identificação (sem alterar o schema)

| Camada | Regra | Para que serve |
| --- | --- | --- |
| Nome | Ativa: `TESTE-HML-<finalidade>-<nn>` (ex.: `TESTE-HML-ALFA-01`). Aposentada: `TESTE-HML-APOSENTADA-<aaaa-mm-dd>-<nn>` | Distingue de organização real a olho e por consulta; marca o estado |
| Slug | `teste-hml-<finalidade>-<nn>`; **não muda** ao aposentar (é único e referenciado) | Consulta por padrão; evita colisão com organização real |
| E-mails | Um único padrão de alias do proponente: `proponente+hml-<papel>-<org>`; nenhum e-mail de pessoa real | O resíduo de e-mail (convite e conta do primeiro administrador) é um alias conhecido |
| Registro versionado | Uma tabela mantida fora do banco, com: id e slug da organização, finalidade, criada em, **vence em** (≤ 14 dias após o último teste, D-06), estado (`ativa`, `aposentada`, `reutilizada`), contas e aliases, nº de convites emitidos, quem executou e quando | Fonte da verdade da lista; permite reconciliar com o banco |
| Consulta de guarda (só leitura) | Antes e depois de cada rodada: (a) contagem de organizações **sem** o prefixo = valor registrado antes; (b) todas as organizações **com** o prefixo estão no registro; (c) nenhuma organização com o prefixo tem perfil com e-mail fora do padrão de alias; (d) nenhuma organização com o prefixo está vencida e ainda `ativa` | Detecta organização esquecida, mistura com real e dado fora do padrão |

**Opção futura, fora desta proposta e sem prazo:** uma coluna de estado e de marcação de teste em `organizations` (por exemplo `is_test`, `retired_at`). Exigiria **migration**, portanto decisão e autorização próprias e revisão de segurança; **não propor aplicar** agora. A convenção acima funciona sem ela.

## 3. Ciclo de vida

`planejada` → `ativa` (organização criada com prefixo; primeiro convite emitido e aceito) → `em teste` → `encerrada` (roteiro concluído) → `aposentada` (até 14 dias depois do último teste) → `reutilizada` (novo primeiro administrador) **ou** `descartada` (só com a opção A autorizada).

## 4. Procedimento de aposentadoria (para quando a decisão for B; cada passo em homologação exige a autorização correspondente)

| # | Passo | Verificação | Se falhar |
| --- | --- | --- | --- |
| 0 | Congelar: nenhum teste em curso; registrar as contagens por tabela (`org_id` e `wave_id`) da organização e das organizações irmãs | Contagens anotadas | Aguardar; não prosseguir com teste em curso |
| 1 | **Ensaio**: executar os mesmos `delete` em uma transação e terminar com `rollback`; comparar as contagens do que seria apagado com a lista esperada | Só linhas da organização e de suas ondas; nada de outra organização | Corrigir o escopo (`where`) e repetir; não executar de verdade |
| 2 | Executar a ordem derivada do catálogo (21 tabelas, dos dependentes para a organização, **excluindo** os convites do primeiro administrador e a própria organização), mais a varredura das tabelas com `org_id`/`wave_id` sem chave estrangeira (hoje `ops_events`), em **uma transação** | Transação aceita | O servidor desfaz tudo; reler as contagens do passo 0 e repetir |
| 3 | Remover as contas de login da organização pelo serviço de autenticação **depois** dos perfis. A do primeiro administrador será recusada pelo banco (esperado, A2) | Falhas apenas na conta ligada ao convite imutável; as demais saem | Remover individualmente as demais; não forçar a conta bloqueada |
| 4 | Renomear para `TESTE-HML-APOSENTADA-<aaaa-mm-dd>-<nn>` e atualizar o registro (estado `aposentada`, data, executor) | Nome conforme; registro atualizado | Repetir o `update`; conferir pelo registro |
| 5 | **Prova de limpeza (só leitura):** contagens 0 em todas as tabelas, exceto `first_admin_invites` (esperado); `profiles` = 0; contas de login residuais = só a do primeiro administrador, com e-mail no padrão de alias; contagem de organizações sem o prefixo igual à anterior; organizações irmãs com as contagens do passo 0 | Todas as condições | Listar o resíduo, não declarar limpeza; decidir caso a caso |
| 6 | **Reutilização** (rodada seguinte): o operador emite novo convite ao novo alias; o novo administrador aceita; renomear para `TESTE-HML-<finalidade>-<nn>`; registrar `reutilizada` | Novo `RH_ADMIN` só nessa organização | Revogar o convite pendente e reemitir |

## 5. Riscos, controles e recuperação

| Risco | Controle | Recuperação |
| --- | --- | --- |
| Apagar linha de outra organização por erro de escopo | Ensaio com `rollback` (passo 1); `where` por identificador literal; comparar organizações irmãs antes e depois | Transação única: o servidor desfaz tudo antes do `commit`; depois do `commit`, só recriando a massa de teste |
| Resíduo de dado pessoal (e-mail do primeiro administrador no convite e na conta) | Somente alias do proponente (regra de §2); proibido e-mail de pessoa real | Se aparecer e-mail real: **parar** e levar à decisão da opção A, que exige autorização própria |
| Organização de teste confundida com real | Prefixo no nome e no slug; consulta de guarda (a) e (c); registro versionado | Renomear e registrar; se houver dado real dentro, parar e escalar |
| Organização esquecida ativa depois do prazo | Consulta de guarda (d); data de vencimento no registro | Aposentar na rodada seguinte; registrar o atraso |
| Acúmulo de organizações e de convites | **Reutilizar** as mesmas 3 organizações (A8, A9); o histórico de convites cresce 1 por rodada (aceito) | Revisar a cada 5 rodadas; se o acúmulo incomodar, levar a opção A ou a coluna de estado à decisão |
| Retenção declarada (14 dias) não atendida totalmente | Declarar no pacote: B atende às respostas, ondas, perfis e planos; **não** ao convite imutável, à organização e a uma conta por organização | Decidir se esse resíduo é aceitável (D-06) ou se adota A |
| Executar a remoção no ambiente errado | Preflight do ambiente; conferência do identificador da organização contra o registro antes do passo 2 | Parar; nenhum passo é irreversível antes do `commit` |

## 6. O que fica para decisão (nada aprovado)

1. D-04: ambiente de homologação (recomendação A, staging, sujeita à paridade de schema).
2. D-05: origem das respostas ao Q2 (recomendação: script sintético só no ambiente de homologação).
3. D-06: retenção (proposta: 14 dias) e **aceitação do resíduo da opção B** (organização, convite imutável e uma conta por organização).
4. D-07: pouso do operador (sem alteração nesta onda).
5. D-08: ordem de fusão, migration `20261128120000` e **procedimento de remoção** (B padrão; A só com autorização para suspender gatilhos).
6. Se B for aprovada: aprovar o padrão de nomes (§2), o registro versionado e a consulta de guarda.

Nenhuma conta, organização, dado ou configuração foi criado em ambiente remoto.

## 7. Resultado observado em 01/12/2026 (pilha local descartável; scripts em `b04cad9`)

Registros separados, como pedido. Nada disto é prova de CI remota nem de homologação.

**7.1 Causa da falha anterior da jornada do navegador.** A jornada `browser` chegou a terminar com saída 1 **mesmo com as 64 verificações passando**, e, em execuções seguintes, falhou no meio (esperas esgotadas na Academia). A causa foi do harness, não do produto: cada jornada deixava ~8 processos do Edge sem interface vivos (o processo que o Bun guarda é só um lançador que sai; o navegador real continua). Eles seguravam o perfil temporário, e a limpeza final (`rmSync`, fora de `try`) lançava `EBUSY`, derrubando a jornada; o acúmulo (72 processos numa rodada) também degradava as execuções seguintes. Um `taskkill /T` por PID **não resolveu** (24 processos sobraram em 3 perfis), o que confirmou o lançador descartável.

**7.2 Resultado depois da correção.** O encerramento agora é por **perfil temporário desta execução**: só processos do Edge cuja linha de comando traz exatamente `--user-data-dir=<temp>italos-*` desta jornada; o caminho é validado (precisa estar na pasta temporária do usuário e ter o nome `vitalos-…`; recusados e testados: pasta de documentos, travessia `..`, subpasta, nome com espaço e o perfil padrão do Edge) e cada PID alvo é impresso antes de encerrar. A limpeza do perfil tolera falha. Depois disso: **0 processos do Edge restantes** (geral e com `vitalos-*`) ao fim do orquestrador, e a jornada `browser` passou com saída 0. Outra falha de preparação (não do produto) apareceu duas vezes: o `reset.sh` definia as senhas no instante em que o Postgres reinicia ("the database system is shutting down"); a definição agora é repetida por até ~1 minuto. Orquestrador completo em `b04cad9` (precedido por `63b5803`, também verde): saída 0, **219 verificações** (onboarding 18, mo2 54, q1-review 16, invite-revoke 12, ondas-authz 13, respondente 14, primeiro RH 9, navegador 64, remoção 19). Restam pastas temporárias `vitalos-*` de execuções antigas (anteriores à correção) em `%TEMP%`, só arquivos, sem processos; a remoção é decisão sua.

**7.2b Uma falha de verdade depois da correção do Edge (preservada e investigada).** No SHA `57d1407` a jornada `browser` terminou com **63 PASS e 1 FAIL**: `S0b · SST · "Voltar" da preparação leva de volta a /sst · /painel`. Não era a limpeza. Causa: o roteiro esperava o título fixo "Preparar avaliação Q1", que aparece **antes** de o vínculo do SST carregar; nesse instante o papel é desconhecido e o link "Voltar" aponta para `/painel`, e a leitura imediata pegou esse instante (corrida do roteiro, intermitente: passou em 8 execuções anteriores). Correção (só no roteiro, sem tocar na limpeza): esperar o painel "Revisão técnica do ciclo", que só existe com o vínculo resolvido. Resultado no SHA `b04cad9`: navegador 64 PASS, saída 0. **Uma execução verde não prova ausência de intermitência**; o ponto de produto que sobra é pequeno: enquanto o papel é desconhecido o "Voltar" aponta para o `/painel` legado em vez de esperar o vínculo.

**7.3 Reuso da organização aposentada (A7 a A10).** Depois de aposentar a organização (A1 a A6), ela foi renomeada para `TESTE-HML-APOSENTADA-<data>-01` (A7); o operador emitiu um **novo** convite de primeiro administrador a um novo alias, pelas funções reais do app (A8); o novo administrador aceitou e passou a `RH_ADMIN` somente nessa organização (A9). O convite antigo permaneceu imutável e o novo se somou: 2 convites ligados à organização (A10). Conclusão: **a reutilização funciona**; o custo é um convite a mais por rodada.

**7.4 Isolamento das demais organizações.** Em cada cenário destrutivo as organizações irmãs foram contadas antes e depois e ficaram idênticas: **Alfa intacta** depois de remover a Beta (R8, 55 registros) e depois de aposentar a Gama (A6); no reuso, o novo administrador é `RH_ADMIN` em **uma** organização (A9). Fora do cenário destrutivo, a jornada do primeiro RH (F7, F8) mostra que o novo RH não vê nome nem dado da Alfa ou da Beta, e o vínculo existe só na organização nova.

**7.5 Ainda não provado (depende de ambiente ou decisão).** Tudo em ambiente remoto; que o resíduo da aposentadoria (organização, convite imutável e uma conta por organização) seja aceitável (D-06); a escolha entre A e B (D-08); a repetição da prova de limpeza em leitura no ambiente de homologação.
