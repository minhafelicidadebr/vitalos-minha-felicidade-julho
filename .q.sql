-- Banco LOCAL descartável (container supabase_db_vitalos-ivo-local): alinha o C8 ao formato da branch da PR
-- (a onda anterior, não publicada, havia deixado as tabelas C8 num formato mais novo). Dados sintéticos.
BEGIN;
DROP TABLE IF EXISTS public.efficacy_verdicts, public.efficacy_observations, public.efficacy_protocols CASCADE;
DROP SCHEMA IF EXISTS ivo_c8 CASCADE;
COMMIT;
SELECT 'c8_dropped=' || (to_regclass('public.efficacy_protocols') IS NULL)::text;
