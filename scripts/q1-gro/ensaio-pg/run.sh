#!/bin/sh
# Ensaio dos registros do GRO (Q1 · Onda 1B) num Postgres descartável.
#   1. `bun run db:replay -- --keep`: container local sem credencial nenhuma, cadeia inteira de
#      migrations e todas as suítes de supabase/tests (inclusive 11_q1_gro_records.sql).
#      O replay tem falhas ANTERIORES a esta onda (ver relatório); aqui conta a suíte 11.
#   2. Massa sintética + bateria da camada servidor real contra as RPCs reais.
# Nunca toca banco compartilhado. Rodar da raiz do repo: sh scripts/q1-gro/ensaio-pg/run.sh
C=vitalos-fibt-replay
DB=fibt_replay
bun run db:replay -- --keep 2>&1 | tee /tmp/gro-replay.txt | grep -E "11_q1_gro|passos="
grep -q " ok   prova 11_q1_gro_records.sql" /tmp/gro-replay.txt || { echo "suíte 11 falhou"; docker rm -f $C >/dev/null; exit 1; }
docker exec -i $C psql -U postgres -d $DB -v ON_ERROR_STOP=1 -q -X < scripts/q1-gro/ensaio-pg/seed.sql || { docker rm -f $C >/dev/null; exit 1; }
GRO_ENSAIO_CONTAINER=$C GRO_ENSAIO_DB=$DB bun test scripts/q1-gro/ensaio-pg/gro-records.pg.ensaio.test.ts
s=$?
docker rm -f $C >/dev/null
exit $s
