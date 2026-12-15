# Pilha descartável Q1+Q2 (`vitalos-q1q2-integ`)

Por que existe: a Supabase CLI 2.119.0 não oferece opção de host/binding e publica as portas em `0.0.0.0`; o guard do Q1 (`requireQ1BrowserProofLocalTarget`) exige loopback e recusa — corretamente. Este Compose usa as mesmas imagens da CLI (já presentes localmente) com bindings explícitos em `127.0.0.1`.

| Serviço | Imagem | Binding |
| --- | --- | --- |
| db | `public.ecr.aws/supabase/postgres:17.11.0.002` | `127.0.0.1:57922` |
| kong (API) | `public.ecr.aws/supabase/kong:2.8.1` | `127.0.0.1:57921` |
| mailpit | `public.ecr.aws/supabase/mailpit:v1.31.3` | `127.0.0.1:57924` |
| auth (GoTrue) | `public.ecr.aws/supabase/gotrue:v2.197.0` | não publicado |
| rest (PostgREST) | `public.ecr.aws/supabase/postgrest:v16.4` | não publicado |

Sem volume nomeado: `down` descarta os dados. Não toca o stack institucional nem a fixture do Q1.

## Uso

```powershell
bun scripts/integ-local/keygen.ts
```

```powershell
docker compose -f scripts/integ-local/compose.yml --env-file scripts/integ-local/.env.integ up -d db
```

Depois de `db` saudável, rode `sh scripts/integ-local/guard.sh` (projeto, containers e bindings), defina as senhas de `authenticator`, `supabase_auth_admin` e `postgres` com o valor de `POSTGRES_PASSWORD` (sem imprimir), suba os demais serviços com `up -d` e aplique a cadeia:

```powershell
sh scripts/integ-local/apply-chain.sh
```

`apply-chain.sh` reaplica os mesmos critérios de `scripts/institutional-local.ts`: compensações de `supabase/local/lineage/` e exclusão de `20260730160000` (staging) e `20260806210000` (não executável). Recusa banco não vazio.

Encerrar e descartar:

```powershell
docker compose -f scripts/integ-local/compose.yml --env-file scripts/integ-local/.env.integ down
```

## Jornadas de navegador (regressão repetível)

Com a pilha no ar, o app em `bun --no-env-file scripts/integ-local/app.ts` (porta 8094) e as jornadas de dados executadas (`mo2-journey.ts` cria contas e plano; `q1-review-journey.ts`, a conta SST):

```powershell
bun run e2e:integ
```

Dirige um Edge headless por CDP (sem dependência nova), só em loopback, e cobre: recusa da síntese por papel, painel da liderança sem dados de demonstração, Radar de Atenção (devolutiva só após a resposta, retomada após recarregar, diálogo com Escape e foco, bloqueio de ação fora do papel), isolamento do progresso entre contas, registro corrompido, elos dos estudos com o Q1 e o Q2 por papel, cartão Meu aprendizado na visão do colaborador, menu mobile, rolagem horizontal em 320, 375, 768 e 1440 px e acessibilidade (teclado com indicador de foco, tema claro e escuro, movimento reduzido e contraste AA calculado na página, só dentro dos blocos de Ciência em prática). Sai com código 1 se qualquer verificação falhar; mutação de UI (renomear "Próximo passo") a derruba. Não roda no CI do GitHub: precisa de Docker com as imagens da pilha e do Edge.

## Tudo em um comando

```powershell
bun run e2e:integ:full
```

`run-all.ts` recria a pilha (`reset.sh`), inicia o app sem `.env` em 127.0.0.1:8094, roda as jornadas na ordem `onboarding`, `mo2`, `q1-review`, `invite-revoke`, `ondas-authz`, `respondent` (colaborador responde ao Q2 pelo link anônimo, no navegador) e `browser`, e **sempre** derruba a pilha e remove `.env.integ` ao final, mesmo com falha. Primeira execução completa (01/12/2026): 155 verificações, cerca de 5 minutos, saída 0 (antes do `respondent` e das verificações de SST, Beta e operador no `browser`). A jornada `respondent` abre uma onda própria (rótulo `RESP-…`), pois o plano Piloto limita as ondas por mês; repetida na mesma pilha, reaproveita a onda e revoga o link anterior. Com falha, a saída é 1 e a limpeza continua total.

Opções: `--keep` (mantém pilha e app para depurar; derrube depois) e `--only=mo2,browser` (só algumas jornadas; as que dependem do `mo2` falham sem ele). Exige Docker em execução e `sh` no PATH.

## Central e METE no Chromium

Use um checkout local isolado com Bun, Docker Compose, Chromium e Playwright
resolúvel pelo Bun (ensaio com Playwright 1.62.1). O Playwright é opcional e só
é importado com `VITALOS_CENTRAL_BROWSER=1`. Confira que não há outra jornada
usando o projeto `vitalos-q1q2-integ`. O reset destrói a massa desse projeto.
Use apenas a pilha descartável local, com as portas e nomes do Compose original.

Em Linux, a alternativa `dockerhub` usa as versões do Compose fixadas por digest
em `compose.hub.yml`. O padrão continua ECR. O usuário interno do Kong precisa
ler o arquivo público `kong.yml`. Preserve o modo privado de `.env.integ`.

```sh
bun --no-env-file scripts/integ-local/keygen.ts
chmod 644 scripts/integ-local/kong.yml
TEMP="$(mktemp -d)" VITALOS_INTEG_IMAGES=dockerhub sh scripts/integ-local/reset.sh
bun --no-env-file scripts/integ-local/app.ts
```

Em outro terminal, após o preflight e a inicialização da aplicação em 8094,
rode uma vez por base limpa. Ajuste o caminho do Chromium se necessário.

```sh
export CHROMIUM_PATH=/usr/bin/chromium VITALOS_CENTRAL_BROWSER=1
bun --no-env-file scripts/integ-local/mo2-journey.ts &&
bun --no-env-file scripts/integ-local/q1-review-journey.ts &&
bun --no-env-file scripts/integ-local/team-browser.ts
```

O ensaio estendido termina com a medida interrompida. Durante a injeção de
falha ele renomeia temporariamente a tabela local de campanhas e restaura o
nome em `finally`. Se o processo for interrompido à força, recrie a pilha.
A prova do SST usa o trimestre corrente, igual ao painel. Não arquive logs
brutos de autenticação. Encerre a aplicação e descarte a pilha ao concluir.

```sh
docker compose -f scripts/integ-local/compose.yml -f scripts/integ-local/compose.hub.yml --env-file scripts/integ-local/.env.integ down
```
