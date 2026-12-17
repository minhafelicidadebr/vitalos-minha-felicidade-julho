-- ═══════════════════════════════════════════════════════════════════════════
-- Q1 · Painel do Ciclo GRO · AÇÕES LIGADAS AO RISCO DO INVENTÁRIO (P4) · 17/12/2026
-- ═══════════════════════════════════════════════════════════════════════════
-- "Criar ação" do painel grava medidas de controle ligadas à VERSÃO do inventário de onde veio o
-- risco (dimensão, driver, nível, critério e versão da matriz). Por que tabela PRÓPRIA e não
-- colunas novas em public.action_items: o Plano Vivo é do Domínio A (alavancas, semanas, IVO);
-- a ação de risco é do Domínio B (NR-1/GRO). Misturar os dois violaria a separação A/B. A ligação
-- com o plano de ação do PGR é a versão do inventário (FK), que o plano emitido já referencia.
--
-- O banco garante (o servidor repete as regras; o banco é a última barreira):
--   • ator RH_ADMIN ou SST_PROFISSIONAL da organização, com módulo Q1 (gro_actor_role); o
--     servidor exige ainda a designação do SST no ciclo. CHRO, C_LEVEL e demais: recusa;
--   • a versão é um INVENTÁRIO da mesma organização, ASSINADO PELO RT;
--   • a dimensão existe numa linha VISÍVEL desse inventário (recorte protegido = recusa), com o
--     driver da classificação daquela linha; desfechos (burnout, comportamentos ofensivos) nunca
--     viram ação de driver;
--   • medidas: 1 a 12, hierarquia NR-01 válida, texto e responsável limitados;
--   • somente-acréscimo (mesmo trigger das tabelas do GRO); repetir a mesma medida não duplica.
-- Sem grants em tabela; só service_role executa a RPC (padrão Q1).
-- ESCOPO: pilha descartável. Aplicação em ambiente compartilhado exige aceite da fundadora.
-- REVERSÃO (antes de haver linhas): DROP FUNCTION public.gro_create_risk_actions(uuid,uuid,uuid,text,text,text,text,text,integer,text,jsonb);
--   DROP TABLE institutional.gro_risk_actions;  — depois de haver linhas, NÃO reverter (retenção NR-1).
BEGIN;

CREATE TABLE IF NOT EXISTS institutional.gro_risk_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.organizations(id),
  inventory_version_id uuid NOT NULL REFERENCES institutional.gro_document_versions(id),
  dimension_id text NOT NULL CHECK (dimension_id ~ '^[a-z][a-z0-9_]{0,63}$'),
  driver_id text NOT NULL CHECK (driver_id ~ '^[a-z][a-z0-9_]{0,63}$'),
  risk_level text NOT NULL CHECK (risk_level IN ('baixo','moderado','alto','critico')),
  criteria_id text NOT NULL CHECK (criteria_id ~ '^[a-z0-9][a-z0-9.-]{0,63}$'),
  matrix_version text NOT NULL CHECK (matrix_version ~ '^[0-9A-Za-z][0-9A-Za-z.-]{0,31}$'),
  deadline_kind text NOT NULL CHECK (deadline_kind IN ('imediato','teto_meses','continuo')),
  deadline_months integer CHECK (deadline_months IS NULL OR deadline_months BETWEEN 1 AND 24),
  control_tier text NOT NULL CHECK (control_tier IN ('eliminacao','organizacao','administrativa','monitoramento')),
  action_text text NOT NULL CHECK (length(btrim(action_text)) BETWEEN 3 AND 500),
  responsible_label text NOT NULL CHECK (length(btrim(responsible_label)) BETWEEN 2 AND 80),
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((deadline_kind = 'teto_meses') = (deadline_months IS NOT NULL)),
  UNIQUE (inventory_version_id, dimension_id, control_tier, action_text)
);
COMMENT ON TABLE institutional.gro_risk_actions IS
  'Medidas de controle ligadas à versão do inventário (Domínio B, somente-acréscimo). Retenção mínima de 20 anos (NR-1 1.5.7.3.3.1).';
CREATE INDEX IF NOT EXISTS gro_risk_actions_org_version_idx ON institutional.gro_risk_actions (org_id, inventory_version_id);

ALTER TABLE institutional.gro_risk_actions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON institutional.gro_risk_actions FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS gro_risk_actions_append_only ON institutional.gro_risk_actions;
CREATE TRIGGER gro_risk_actions_append_only BEFORE UPDATE OR DELETE ON institutional.gro_risk_actions
  FOR EACH ROW EXECUTE FUNCTION institutional.gro_append_only();

-- ─── RPC: gravar as medidas de uma frente ───────────────────────────────────
CREATE OR REPLACE FUNCTION public.gro_create_risk_actions(
  p_org uuid, p_actor uuid, p_version uuid, p_dimension text, p_driver text, p_risk_level text,
  p_matrix_version text, p_deadline_kind text, p_deadline_months integer, p_criteria_id text, p_measures jsonb
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  actor_role text;
  inv institutional.gro_document_versions%ROWTYPE;
  m jsonb;
  created integer := 0;
  n integer;
BEGIN
  IF p_org IS NULL OR p_actor IS NULL OR p_version IS NULL OR p_dimension IS NULL OR p_driver IS NULL
     OR p_risk_level IS NULL OR p_matrix_version IS NULL OR p_deadline_kind IS NULL OR p_criteria_id IS NULL
     OR p_measures IS NULL OR jsonb_typeof(p_measures) <> 'array'
     OR jsonb_array_length(p_measures) NOT BETWEEN 1 AND 12
    THEN RETURN jsonb_build_object('status','invalid'); END IF;
  actor_role := institutional.gro_actor_role(p_org, p_actor);
  IF actor_role IS NULL OR actor_role NOT IN ('RH_ADMIN','SST_PROFISSIONAL')
    THEN RETURN jsonb_build_object('status','forbidden'); END IF;

  SELECT * INTO inv FROM institutional.gro_document_versions
    WHERE id = p_version AND org_id = p_org AND kind = 'inventario';
  IF NOT FOUND THEN RETURN jsonb_build_object('status','not_found'); END IF;
  IF NOT EXISTS (SELECT 1 FROM institutional.gro_document_signatures s WHERE s.version_id = inv.id AND s.role = 'rt')
    THEN RETURN jsonb_build_object('status','invalid'); END IF;
  IF inv.criteria_id <> p_criteria_id THEN RETURN jsonb_build_object('status','invalid'); END IF;
  -- Desfechos do Domínio B são efeito, nunca alvo de driver (mesmo corte do crosswalk 2026.1).
  IF p_dimension IN ('burnout','offensive_behaviors') THEN RETURN jsonb_build_object('status','invalid'); END IF;
  -- A dimensão precisa estar numa linha VISÍVEL do inventário, classificada para o mesmo driver.
  IF NOT EXISTS (
    SELECT 1 FROM jsonb_array_elements(coalesce(inv.content->'inventario'->'linhas', '[]'::jsonb)) l
    WHERE l->>'dimensionId' = p_dimension
      AND coalesce(l->'celulas'->'nivel'->>'estado', '') <> 'protegido'
      AND l->'origemClassificacao'->>'driverId' = p_driver)
    THEN RETURN jsonb_build_object('status','invalid'); END IF;

  BEGIN
    FOR m IN SELECT * FROM jsonb_array_elements(p_measures) LOOP
      IF jsonb_typeof(m) <> 'object' THEN RAISE check_violation; END IF;
      INSERT INTO institutional.gro_risk_actions (org_id, inventory_version_id, dimension_id, driver_id, risk_level,
          criteria_id, matrix_version, deadline_kind, deadline_months, control_tier, action_text, responsible_label, created_by)
        VALUES (p_org, inv.id, p_dimension, p_driver, p_risk_level, p_criteria_id, p_matrix_version, p_deadline_kind,
          p_deadline_months, m->>'tier', btrim(m->>'action'), btrim(m->>'responsible'), p_actor)
        ON CONFLICT (inventory_version_id, dimension_id, control_tier, action_text) DO NOTHING;
      GET DIAGNOSTICS n = ROW_COUNT;
      created := created + n;
    END LOOP;
  EXCEPTION WHEN check_violation OR not_null_violation THEN RETURN jsonb_build_object('status','invalid');
  END;
  RETURN jsonb_build_object('status','ready','created',created,
    'total',(SELECT count(*) FROM institutional.gro_risk_actions a WHERE a.inventory_version_id = inv.id AND a.dimension_id = p_dimension));
END $$;

REVOKE ALL ON FUNCTION public.gro_create_risk_actions(uuid,uuid,uuid,text,text,text,text,text,integer,text,jsonb) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.gro_create_risk_actions(uuid,uuid,uuid,text,text,text,text,text,integer,text,jsonb) TO service_role;

-- Conferência dos privilégios (o REVOKE sozinho não é garantia nesta conta).
DO $$
BEGIN
  IF has_table_privilege('anon', 'institutional.gro_risk_actions', 'SELECT,INSERT,UPDATE,DELETE')
     OR has_table_privilege('authenticated', 'institutional.gro_risk_actions', 'SELECT,INSERT,UPDATE,DELETE')
     OR has_table_privilege('service_role', 'institutional.gro_risk_actions', 'SELECT,INSERT,UPDATE,DELETE')
    THEN RAISE EXCEPTION 'institutional.gro_risk_actions ficou com privilégio direto'; END IF;
  IF has_function_privilege('anon', 'public.gro_create_risk_actions(uuid,uuid,uuid,text,text,text,text,text,integer,text,jsonb)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.gro_create_risk_actions(uuid,uuid,uuid,text,text,text,text,text,integer,text,jsonb)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.gro_create_risk_actions(uuid,uuid,uuid,text,text,text,text,text,integer,text,jsonb)', 'EXECUTE')
    THEN RAISE EXCEPTION 'public.gro_create_risk_actions com EXECUTE errado'; END IF;
END $$;
COMMIT;

-- Verificação manual depois de aplicar (esperado: f, f, t):
-- SELECT has_function_privilege('anon', 'public.gro_create_risk_actions(uuid,uuid,uuid,text,text,text,text,text,integer,text,jsonb)', 'EXECUTE') AS anon,
--        has_function_privilege('authenticated', 'public.gro_create_risk_actions(uuid,uuid,uuid,text,text,text,text,text,integer,text,jsonb)', 'EXECUTE') AS authenticated,
--        has_function_privilege('service_role', 'public.gro_create_risk_actions(uuid,uuid,uuid,text,text,text,text,text,integer,text,jsonb)', 'EXECUTE') AS service_role;
-- NOTIFY pgrst, 'reload schema';
