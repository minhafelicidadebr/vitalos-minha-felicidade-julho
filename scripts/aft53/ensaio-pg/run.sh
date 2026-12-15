#!/bin/sh
# Ensaio da migration AFT num Postgres descartável: container sem rede, cadeia inteira de migrations,
# bateria do armazenamento contra as RPCs reais. Usa a imagem local public.ecr.aws/supabase/postgres:17.11.0.002.
# Rodar da raiz do repo: sh scripts/aft53/ensaio-pg/run.sh
docker rm -f vitalos-aft-ensaio >/dev/null 2>&1
PW=$(python -c "import secrets;print(secrets.token_hex(16))")
docker run -d --rm --name vitalos-aft-ensaio --network none -e POSTGRES_PASSWORD=$PW public.ecr.aws/supabase/postgres:17.11.0.002 >/dev/null
for i in $(seq 1 60); do docker exec vitalos-aft-ensaio pg_isready -U postgres -h localhost >/dev/null 2>&1 && break; sleep 2; done; sleep 6
sql() { docker exec -i vitalos-aft-ensaio psql -U postgres -d postgres -v ON_ERROR_STOP=1 -q -X -tA "$@"; }
n=0; for f in $(ls supabase/migrations/*.sql | sort); do b=$(basename "$f"); case "$b" in 20260730160000_drop_response_invite_link_contract.sql|20260806210000_drop_response_invite_link_contract_production.sql) continue;; esac; [ -f "supabase/local/lineage/$b" ] && { sql < "supabase/local/lineage/$b" >/dev/null 2>/tmp/e.txt || { echo "FAIL comp $b"; { docker rm -f vitalos-aft-ensaio >/dev/null; exit 1; }; }; }; if grep -qiE '^\s*BEGIN\s*;' "$f"; then sql < "$f" >/dev/null 2>/tmp/e.txt; else sql --single-transaction < "$f" >/dev/null 2>/tmp/e.txt; fi || { echo "FAIL $b"; grep -m3 -E "ERROR|LINE" /tmp/e.txt; { docker rm -f vitalos-aft-ensaio >/dev/null; exit 1; }; }; n=$((n+1)); done; echo "aplicadas $n"
sql < scripts/aft53/ensaio-pg/seed.sql >/dev/null && echo seeded
AFT_PG_ENSAIO=1 bun test scripts/aft53/ensaio-pg/aft-store.pg.ensaio.test.ts
docker rm -f vitalos-aft-ensaio >/dev/null
