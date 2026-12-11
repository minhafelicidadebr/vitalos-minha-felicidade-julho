# Prova a função do repositório em PostgreSQL descartável, sem rede.
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$source = Join-Path $repo 'supabase/migrations/20260730150000_generic_anonymous_submissions_expand.sql'
$rpc = [regex]::Match((Get-Content -LiteralPath $source -Raw), '(?s)CREATE OR REPLACE FUNCTION public\.submit_wave_response\(.*?\$\$;').Value
if (-not $rpc) { throw 'Definição da RPC não encontrada.' }

$fixture = @'
CREATE TABLE waves (
  id uuid PRIMARY KEY, org_id uuid NOT NULL, instrument text NOT NULL,
  instrument_version text, status text NOT NULL
);
CREATE TABLE wave_invites (
  token text PRIMARY KEY, wave_id uuid NOT NULL REFERENCES waves,
  cohort_id uuid, expires_at timestamptz, used_at timestamptz
);
CREATE TABLE wave_responses (
  wave_id uuid NOT NULL REFERENCES waves, cohort_id uuid,
  instrument text NOT NULL, instrument_version text,
  answers jsonb NOT NULL CHECK (NOT (answers ? 'force-write-failure'))
);
'@

$checks = @'
CREATE ROLE synthetic_respondent;
REVOKE EXECUTE ON FUNCTION submit_wave_response(uuid, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION submit_wave_response(uuid, text, jsonb) TO synthetic_respondent;
DO $test$
DECLARE
  q3 uuid := '33333333-3333-4333-8333-333333333333';
  q4 uuid := '44444444-4444-4444-8444-444444444444';
  sample jsonb := '{"synthetic-item":3}';
  result record;
BEGIN
  INSERT INTO waves VALUES
    (q3, '11111111-1111-4111-8111-111111111111', 'PERMA', 'synthetic-q3', 'collecting'),
    (q4, '22222222-2222-4222-8222-222222222222', 'VIA_T', 'synthetic-q4', 'collecting');
  INSERT INTO wave_invites (token, wave_id, expires_at) VALUES
    ('q3-valid', q3, now() + interval '1 day'),
    ('q4-valid', q4, now() + interval '1 day'),
    ('q3-expired', q3, now() - interval '1 day'),
    ('q4-after-close', q4, now() + interval '1 day');

  SET LOCAL ROLE synthetic_respondent;
  BEGIN
    PERFORM 1 FROM wave_responses;
    RAISE EXCEPTION 'respondente conseguiu consultar respostas';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  SELECT * INTO STRICT result FROM submit_wave_response(q4, 'q3-valid', sample);
  IF (result.accepted, result.reason) IS DISTINCT FROM (false, 'invalid_token'::text) THEN
    RAISE EXCEPTION 'convite de outra organização foi aceito para a onda';
  END IF;
  SELECT * INTO STRICT result FROM submit_wave_response(q3, 'q3-expired', sample);
  IF (result.accepted, result.reason) IS DISTINCT FROM (false, 'expired_token'::text) THEN
    RAISE EXCEPTION 'convite expirado foi aceito';
  END IF;
  BEGIN
    PERFORM * FROM submit_wave_response(q3, 'q3-valid', '{"force-write-failure":true}');
    RAISE EXCEPTION 'o erro de gravação esperado não ocorreu';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  SELECT * INTO STRICT result FROM submit_wave_response(q3, 'q3-valid', sample);
  IF (result.accepted, result.response_count) IS DISTINCT FROM (true, 1) THEN
    RAISE EXCEPTION 'nova tentativa falhou após erro de gravação';
  END IF;
  SELECT * INTO STRICT result FROM submit_wave_response(q3, 'q3-valid', sample);
  IF (result.accepted, result.reason) IS DISTINCT FROM (false, 'already_used'::text) THEN
    RAISE EXCEPTION 'mesmo convite foi aceito novamente';
  END IF;
  SELECT * INTO STRICT result FROM submit_wave_response(q4, 'q4-valid', sample);
  IF (result.accepted, result.response_count) IS DISTINCT FROM (true, 1) THEN
    RAISE EXCEPTION 'resposta Q4 não foi gravada';
  END IF;

  RESET ROLE;
  UPDATE waves SET status = 'sealed' WHERE id = q4;
  SET LOCAL ROLE synthetic_respondent;
  SELECT * INTO STRICT result FROM submit_wave_response(q4, 'q4-after-close', sample);
  IF (result.accepted, result.reason) IS DISTINCT FROM (false, 'wave_not_open'::text) THEN
    RAISE EXCEPTION 'onda encerrada aceitou resposta';
  END IF;

  RESET ROLE;
  IF (SELECT count(*) FROM wave_responses) <> 2 OR EXISTS (
    SELECT 1 FROM wave_responses r JOIN waves w ON w.id = r.wave_id
    WHERE (r.instrument, r.instrument_version) IS DISTINCT FROM (w.instrument, w.instrument_version)
  ) THEN
    RAISE EXCEPTION 'persistência duplicada ou instrumento/versão incorretos';
  END IF;
  IF (SELECT count(*) FROM wave_invites WHERE used_at IS NOT NULL) <> 2 THEN
    RAISE EXCEPTION 'consumo de convites incorreto';
  END IF;
END;
$test$;
'@

$container = 'vitalos-q3q4-rpc-' + [guid]::NewGuid().ToString('N').Substring(0, 12)
$containerId = docker run --detach --rm --pull=never --network none --name $container --env POSTGRES_HOST_AUTH_METHOD=trust postgres:17-alpine
if ($LASTEXITCODE -ne 0 -or -not $containerId) { throw 'PostgreSQL descartável não foi iniciado.' }
try {
  $deadline = (Get-Date).AddSeconds(30)
  do {
    $ready = docker exec $containerId pg_isready -h 127.0.0.1 -U postgres 2>$null
    if ($LASTEXITCODE -eq 0) { break }
    Start-Sleep -Milliseconds 500
  } while ((Get-Date) -lt $deadline)
  if ($LASTEXITCODE -ne 0) { throw "PostgreSQL descartável indisponível: $ready" }
  ($fixture, $rpc, $checks -join [Environment]::NewLine) | docker exec -i $containerId psql -U postgres -d postgres -v ON_ERROR_STOP=1 --quiet
  if ($LASTEXITCODE -ne 0) { throw 'A prova da RPC falhou.' }
  Write-Output 'Q3/Q4: acesso, vínculo, expiração, reenvio, fechamento e persistência passaram.'
} finally {
  docker stop $containerId | Out-Null
}
