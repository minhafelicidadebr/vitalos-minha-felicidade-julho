# Central e METE · verificação complementar de 12/12/2026

A implementação bb9c5fd e a revisão 98fdedf estão publicadas na branch
`codex/revisao-acao-central-mete`. Comparação de referência com 4f95b56.
Esta rodada acrescenta somente provas e documentação.

## Resultado observado

PostgreSQL 17.11 descartável, socket Unix privado, sem conexão TCP.
O shim versionado em `supabase/local/00_platform_shim.sql` fornece identidades
e papéis simulados. Apliquei 74 migrations pela ordem e compensações de
`scripts/integ-local/apply-chain.sh`, com as duas exclusões históricas.
A aplicação ficou restrita ao banco vazio do ensaio.

- Q1 passou. A RPC de preparação gravou uma revisão. Após designação
  e envio, o SST recebeu a cópia. Após retirada da designação, as RPCs
  recusaram a leitura e a resposta do antigo revisor. O ensaio invoca o
  papel de servidor com atores sintéticos e termina com rollback.
- Q2 passou nos oito blocos da cópia adaptada de 06. A função
  `aggregate_cohort_responses` executou no PostgreSQL. Os testes conferem
  limiar inicial, atualização em lotes, proteção por item, persistência,
  isolamento entre empresas e composição temporal.
- O teste original 06 encontra `module_disabled` na cadeia atual. Ele antecede
  a exigência de Q2. A cópia ativa Q2 nas organizações sintéticas e usa o RH
  de A na leitura de B. Para identidade de outra empresa e serviço sem vínculo
  a nova camada lança `module_forbidden` antes do antigo retorno
  `not_authorized`. O teste exige essa exceção exata. Nenhuma regra do
  produto foi alterada. O patch fica à parte para preservar o replay histórico.
- A suíte 10 original passou. Ela testa escopo de atores no plano de ação,
  com preparação isolada das fixtures conforme indicado no próprio arquivo.
- 106 testes Bun focados passaram em nove arquivos, abrangendo convites,
  ondas, plano, habilitação FIB-T, staging e decisão compartilhada.

## Reprodução em banco descartável

Depois da preparação acima, usar os auxiliares de `supabase/tests/01_profile_authority_boundary.sql`
(linhas 35 a 57 nesta revisão). A partir da raiz do projeto, gerar uma cópia temporária.

```sh
tmpdir=$(mktemp -d)
patch -s -o "$tmpdir/06.sql" supabase/tests/06_cohort_temporal_release.sql < scripts/integ-local/revisao-central/06-modulos.patch
```

Executar os auxiliares, `scripts/integ-local/revisao-central/revogacao-sst.sql`,
a cópia temporária de 06 e `supabase/tests/10_q2_ledger_actor_scope.sql`
com parada no primeiro erro. Nesta rodada usei o cliente Node pg com
o PostgreSQL local do pacote @embedded-postgres/linux-x64 17.11.0-beta.19,
sem instalar dependências no produto. O cliente removeu apenas a diretiva
de psql de parada por erro e reportou as exceções.

## O que falta para janeiro

O registro ECR recusou PostgREST. A prova SQL e o ensaio anterior dos cartões
são separados. Falta uma só jornada com login, PostgREST, publicação,
reabertura dos dois painéis e revogação na rota. Staging ainda exige projeto
autorizado e evidência de liberação dos destinos. Não houve homologação externa.

O proxy recusou a conexão antes do HTTPS em vitalos.com.br e app.vitalos.com.br.
Isso deixa a disponibilidade pública indeterminada. Conferir a origem
VITE_APP_URL do artefato de destino e testar /ativar/, /aceitar-convite/ e
/convite/ com convites sintéticos. O padrão no código é https://app.vitalos.com.br.
Não houve envio de convites nem mudança de domínio.

O plano pilot bloqueia FIB_T. Growth é o menor plano compatível no catálogo.
Confirmar limites, Q2, habilitação de build e oferta assinada antes da liberação.
