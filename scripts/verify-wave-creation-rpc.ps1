# Prova a criação atômica e idempotente de ondas em PostgreSQL descartável, sem rede.
# Cobre: falha na emissão dos convites (nada fica gravado), repetição do mesmo
# pedido depois de resposta perdida (mesma onda, mesmos links), payload
# divergente com a mesma chave, cota mensal, plano alterado, privilégios e dois
# pedidos simultâneos (mesmo pedido e pedidos diferentes disputando a cota).
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$migration = Get-Content -LiteralPath (Join-Path $repo 'supabase/migrations/20261209120000_wave_creation_atomic_idempotent.sql') -Raw -Encoding utf8

$fixture = @'
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE TABLE organizations (id uuid PRIMARY KEY, plan text);
CREATE TABLE waves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations, instrument text NOT NULL,
  instrument_version text, label text, status text NOT NULL,
  invited_count integer, closes_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE wave_invites (
  token text PRIMARY KEY DEFAULT encode(gen_random_bytes(24), 'base64'),
  wave_id uuid NOT NULL REFERENCES waves, email text CHECK (email IS DISTINCT FROM 'force-failure@invalid'),
  emailed_at timestamptz, used_at timestamptz, created_at timestamptz DEFAULT now()
);
INSERT INTO organizations VALUES
  ('11111111-1111-4111-8111-111111111111', 'pilot'),
  ('22222222-2222-4222-8222-222222222222', 'pilot'),
  ('33333333-3333-4333-8333-333333333333', 'growth');
'@

$sequential = @'
DO $test$
DECLARE
  alfa uuid := '11111111-1111-4111-8111-111111111111';
  gama uuid := '33333333-3333-4333-8333-333333333333';
  req1 uuid := 'aaaaaaaa-0000-4000-8000-000000000001';
  req2 uuid := 'aaaaaaaa-0000-4000-8000-000000000002';
  month timestamptz := date_trunc('month', now());
  r jsonb; again jsonb;
BEGIN
  -- 1. Falha na emissão dos convites desfaz a onda inteira.
  BEGIN
    r := create_wave_with_invites(gama, req1, 'PERMA', 'synthetic', 'Q3', NULL, 2, 2,
           ARRAY['ok@example.test', 'force-failure@invalid'], month, 4, 'growth');
    RAISE EXCEPTION 'falha de convite não interrompeu a criação';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  IF EXISTS (SELECT 1 FROM waves WHERE create_request_id = req1) THEN
    RAISE EXCEPTION 'onda ficou gravada sem convites';
  END IF;

  -- 2. A nova tentativa do mesmo pedido, já sem a falha, cria tudo junto.
  r := create_wave_with_invites(gama, req1, 'PERMA', 'synthetic', 'Q3', NULL, 2, 2,
         ARRAY['a@example.test', NULL], month, 4, 'growth');
  IF (r->>'ok')::boolean IS NOT TRUE OR (r->>'replayed')::boolean OR jsonb_array_length(r->'invites') <> 2 THEN
    RAISE EXCEPTION 'criação após falha incorreta: %', r;
  END IF;

  -- 3. Resposta perdida: repetir devolve a mesma onda e os mesmos links.
  again := create_wave_with_invites(gama, req1, 'PERMA', 'synthetic', 'Q3 outro dia', NULL, 2, 2,
             ARRAY['a@example.test', NULL], month, 4, 'growth');
  IF (again->>'replayed')::boolean IS NOT TRUE OR again->>'wave_id' <> r->>'wave_id'
     OR again->'invites' <> r->'invites' THEN
    RAISE EXCEPTION 'repetição não devolveu a mesma onda: %', again;
  END IF;
  IF (SELECT count(*) FROM wave_invites WHERE wave_id = (r->>'wave_id')::uuid) <> 2 THEN
    RAISE EXCEPTION 'repetição duplicou convites';
  END IF;

  -- 4. Mesma chave com outro instrumento ou quantidade é recusada.
  again := create_wave_with_invites(gama, req1, 'VIA_T', 'synthetic', 'Q4', NULL, 2, 2, NULL, month, 4, 'growth');
  IF again->>'reason' IS DISTINCT FROM 'request_conflict' THEN RAISE EXCEPTION 'conflito aceito: %', again; END IF;

  -- 5. Plano alterado entre a leitura do servidor e a gravação: recusa.
  again := create_wave_with_invites(gama, req2, 'VIA_T', 'synthetic', 'Q4', NULL, 3, 3, NULL, month, 1, 'pilot');
  IF again->>'reason' IS DISTINCT FROM 'plan_changed' THEN RAISE EXCEPTION 'plano divergente aceito: %', again; END IF;

  -- 6. Onda setorial: conta convidados sem gerar links individuais.
  again := create_wave_with_invites(gama, req2, 'VIA_T', 'synthetic', 'Q4', NULL, 30, 0, NULL, month, 4, 'growth');
  IF (again->>'ok')::boolean IS NOT TRUE OR jsonb_array_length(again->'invites') <> 0 THEN
    RAISE EXCEPTION 'onda setorial incorreta: %', again;
  END IF;

  -- 7. Cota mensal: pedido novo além do teto é recusado; a repetição de um pedido já criado não.
  again := create_wave_with_invites(gama, gen_random_uuid(), 'PERMA', NULL, 'extra', NULL, 2, 2, NULL, month, 2, 'growth');
  IF again->>'reason' IS DISTINCT FROM 'wave_quota_exceeded' THEN RAISE EXCEPTION 'cota ignorada: %', again; END IF;
  again := create_wave_with_invites(gama, req1, 'PERMA', 'synthetic', 'Q3', NULL, 2, 2, NULL, month, 2, 'growth');
  IF (again->>'replayed')::boolean IS NOT TRUE THEN RAISE EXCEPTION 'repetição bloqueada pela cota: %', again; END IF;

  -- 8. Entrada inválida não grava nada.
  again := create_wave_with_invites(alfa, gen_random_uuid(), 'PERMA', NULL, NULL, NULL, 2, 3, NULL, month, 1, 'pilot');
  IF again->>'reason' IS DISTINCT FROM 'invalid_input' THEN RAISE EXCEPTION 'entrada inválida aceita: %', again; END IF;
END;
$test$;

DO $priv$
BEGIN
  SET LOCAL ROLE anon;
  BEGIN
    PERFORM create_wave_with_invites(NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
    RAISE EXCEPTION 'anon executou a criação de ondas';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  RESET ROLE;
END;
$priv$;
'@

$sessionSlow = @'
BEGIN;
SELECT create_wave_with_invites('11111111-1111-4111-8111-111111111111', 'bbbbbbbb-0000-4000-8000-000000000001',
  'PERMA', NULL, 'concorrente', NULL, 5, 5, NULL, date_trunc('month', now()), 1, 'pilot')->>'wave_id';
SELECT pg_sleep(3);
COMMIT;
BEGIN;
SELECT create_wave_with_invites('22222222-2222-4222-8222-222222222222', 'cccccccc-0000-4000-8000-000000000001',
  'VIA_T', NULL, 'cota A', NULL, 5, 5, NULL, date_trunc('month', now()), 1, 'pilot')->>'ok';
SELECT pg_sleep(3);
COMMIT;
'@

$sessionSameRequest = @'
SELECT pg_sleep(1);
SELECT create_wave_with_invites('11111111-1111-4111-8111-111111111111', 'bbbbbbbb-0000-4000-8000-000000000001',
  'PERMA', NULL, 'concorrente', NULL, 5, 5, NULL, date_trunc('month', now()), 1, 'pilot') AS r \gset
SELECT :'r'::jsonb->>'replayed' AS replayed;
SELECT pg_sleep(1);
SELECT create_wave_with_invites('22222222-2222-4222-8222-222222222222', 'cccccccc-0000-4000-8000-000000000002',
  'VIA_T', NULL, 'cota B', NULL, 5, 5, NULL, date_trunc('month', now()), 1, 'pilot')->>'reason' AS reason;
'@

$concurrencyChecks = @'
DO $c$
BEGIN
  IF (SELECT count(*) FROM waves WHERE create_request_id = 'bbbbbbbb-0000-4000-8000-000000000001') <> 1 THEN
    RAISE EXCEPTION 'pedidos simultâneos iguais criaram mais de uma onda';
  END IF;
  IF (SELECT count(*) FROM wave_invites i JOIN waves w ON w.id = i.wave_id
      WHERE w.create_request_id = 'bbbbbbbb-0000-4000-8000-000000000001') <> 5 THEN
    RAISE EXCEPTION 'pedidos simultâneos iguais duplicaram convites';
  END IF;
  IF (SELECT count(*) FROM waves WHERE org_id = '22222222-2222-4222-8222-222222222222') <> 1 THEN
    RAISE EXCEPTION 'pedidos simultâneos diferentes ultrapassaram a cota';
  END IF;
END;
$c$;
'@

$container = 'vitalos-wave-create-' + [guid]::NewGuid().ToString('N').Substring(0, 12)
$containerId = docker run --detach --rm --pull=never --network none --name $container --env POSTGRES_HOST_AUTH_METHOD=trust postgres:17-alpine
if ($LASTEXITCODE -ne 0 -or -not $containerId) { throw 'PostgreSQL descartável não foi iniciado.' }
$tmp = Join-Path ([IO.Path]::GetTempPath()) $container
New-Item -ItemType Directory -Path $tmp | Out-Null
try {
  $deadline = (Get-Date).AddSeconds(30)
  do {
    $ready = docker exec $containerId pg_isready -h 127.0.0.1 -U postgres 2>$null
    if ($LASTEXITCODE -eq 0) { break }
    Start-Sleep -Milliseconds 500
  } while ((Get-Date) -lt $deadline)
  if ($LASTEXITCODE -ne 0) { throw "PostgreSQL descartável indisponível: $ready" }

  ($fixture, $migration, $sequential -join [Environment]::NewLine) | docker exec -i $containerId psql -U postgres -d postgres -v ON_ERROR_STOP=1 --quiet
  if ($LASTEXITCODE -ne 0) { throw 'A prova sequencial falhou.' }

  $slowIn = Join-Path $tmp 'slow.sql'; $sameIn = Join-Path $tmp 'same.sql'
  [IO.File]::WriteAllText($slowIn, $sessionSlow); [IO.File]::WriteAllText($sameIn, $sessionSameRequest)
  $slow = Start-Process docker -ArgumentList @('exec', '-i', $containerId, 'psql', '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-At') `
    -RedirectStandardInput $slowIn -RedirectStandardOutput (Join-Path $tmp 'slow.out') -RedirectStandardError (Join-Path $tmp 'slow.err') -NoNewWindow -PassThru
  $same = Start-Process docker -ArgumentList @('exec', '-i', $containerId, 'psql', '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-At') `
    -RedirectStandardInput $sameIn -RedirectStandardOutput (Join-Path $tmp 'same.out') -RedirectStandardError (Join-Path $tmp 'same.err') -NoNewWindow -PassThru
  $null = $slow.Handle; $null = $same.Handle  # sem isso ExitCode volta nulo no Windows PowerShell
  $slow.WaitForExit(); $same.WaitForExit()
  if ($slow.ExitCode -ne 0 -or $same.ExitCode -ne 0) {
    throw ('Sessões concorrentes falharam: ' + (Get-Content (Join-Path $tmp 'slow.err') -Raw) + (Get-Content (Join-Path $tmp 'same.err') -Raw))
  }
  $sameOut = (Get-Content (Join-Path $tmp 'same.out')) | Where-Object { $_ -match '^(true|false|wave_quota_exceeded)$' }
  if (($sameOut -join ',') -ne 'true,wave_quota_exceeded') { throw "Concorrência: esperado replay e cota, obtido '$($sameOut -join ',')'." }

  $concurrencyChecks | docker exec -i $containerId psql -U postgres -d postgres -v ON_ERROR_STOP=1 --quiet
  if ($LASTEXITCODE -ne 0) { throw 'A prova de concorrência falhou.' }
  Write-Output 'Criação de onda: atomicidade, repetição, conflito, plano, cota, privilégio e concorrência passaram.'
} finally {
  docker stop $containerId | Out-Null
  Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
}
