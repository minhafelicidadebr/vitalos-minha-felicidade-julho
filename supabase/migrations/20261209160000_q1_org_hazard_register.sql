-- ═══════════════════════════════════════════════════════════════════════════
-- Q1 · Onda 2 · REGISTRO REVISÁVEL DE PERIGOS FORA DO CATÁLOGO · 09/12/2026
-- ═══════════════════════════════════════════════════════════════════════════
-- Eventos somente-acréscimo por organização e ciclo. As regras de negócio (quem
-- propõe, quem revisa, estados, versão, recusas) vivem no motor puro do servidor
-- (src/engine/nr1/hazard-register-engine.ts), que reconstrói o registro destes
-- eventos; aqui o banco garante só: organização empresarial, módulo Q1 habilitado,
-- ator vinculado à organização, sequência sem buraco nem corrida (lock por
-- organização + base esperada) e que nada é alterado ou apagado depois.
-- Sem grants para anon/authenticated/service_role na tabela: leitura e escrita só
-- pela RPC, que só service_role executa. A leitura não devolve actor_id.
-- ESCOPO: pilha descartável. Aplicação em ambiente compartilhado exige aceite.
BEGIN;
CREATE TABLE institutional.q1_org_hazard_events (
  org_id uuid NOT NULL REFERENCES public.organizations(id),
  cycle_key text NOT NULL CHECK (cycle_key ~ '^(20[0-9]{2}|2100)-T[1-4]$'),
  sequence integer NOT NULL CHECK (sequence > 0),
  actor_id uuid NOT NULL REFERENCES auth.users(id),
  actor_role text NOT NULL CHECK (actor_role IN ('rh','lideranca','sst_designado')),
  command jsonb NOT NULL CHECK (jsonb_typeof(command) = 'object' AND octet_length(command::text) <= 8192),
  recorded_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (org_id, cycle_key, sequence)
);
ALTER TABLE institutional.q1_org_hazard_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON institutional.q1_org_hazard_events FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION institutional.q1_org_hazard_events_append_only() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  RAISE EXCEPTION 'q1_org_hazard_events é somente-acréscimo';
END $$;
CREATE TRIGGER q1_org_hazard_events_append_only
  BEFORE UPDATE OR DELETE ON institutional.q1_org_hazard_events
  FOR EACH ROW EXECUTE FUNCTION institutional.q1_org_hazard_events_append_only();
REVOKE ALL ON FUNCTION institutional.q1_org_hazard_events_append_only() FROM PUBLIC, anon, authenticated, service_role;

-- p_command NULL = leitura. Escrita exige p_base = última sequência (senão 'stale').
CREATE FUNCTION public.q1_org_hazard_register(
  p_org uuid, p_cycle text, p_actor uuid, p_actor_role text, p_base integer, p_command jsonb
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  last_sequence integer;
  events jsonb;
BEGIN
  IF p_org IS NULL OR p_actor IS NULL OR p_cycle IS NULL OR p_cycle !~ '^(20[0-9]{2}|2100)-T[1-4]$'
    THEN RETURN jsonb_build_object('status','invalid'); END IF;
  PERFORM 1 FROM public.organizations WHERE id = p_org AND pack_id = 'enterprise' FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('status','forbidden'); END IF;
  IF NOT EXISTS (SELECT 1 FROM public.org_module_entitlements WHERE org_id = p_org AND module = 'Q1' AND enabled)
    THEN RETURN jsonb_build_object('status','forbidden'); END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_actor AND org_id = p_org)
    THEN RETURN jsonb_build_object('status','forbidden'); END IF;

  SELECT coalesce(max(sequence), 0) INTO last_sequence FROM institutional.q1_org_hazard_events
    WHERE org_id = p_org AND cycle_key = p_cycle;

  IF p_command IS NOT NULL THEN
    IF p_actor_role IS NULL OR p_actor_role NOT IN ('rh','lideranca','sst_designado')
       OR jsonb_typeof(p_command) <> 'object' OR octet_length(p_command::text) > 8192
      THEN RETURN jsonb_build_object('status','invalid'); END IF;
    IF p_base IS DISTINCT FROM last_sequence THEN RETURN jsonb_build_object('status','stale'); END IF;
    INSERT INTO institutional.q1_org_hazard_events (org_id, cycle_key, sequence, actor_id, actor_role, command)
      VALUES (p_org, p_cycle, last_sequence + 1, p_actor, p_actor_role, p_command);
    last_sequence := last_sequence + 1;
  END IF;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
      'sequence', e.sequence, 'actor', e.actor_role, 'at', e.recorded_at, 'command', e.command)
      ORDER BY e.sequence), '[]'::jsonb)
    INTO events FROM institutional.q1_org_hazard_events e
    WHERE e.org_id = p_org AND e.cycle_key = p_cycle;
  RETURN jsonb_build_object('status','ready','sequence',last_sequence,'events',events);
END $$;
REVOKE ALL ON FUNCTION public.q1_org_hazard_register(uuid,text,uuid,text,integer,jsonb)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.q1_org_hazard_register(uuid,text,uuid,text,integer,jsonb) TO service_role;

-- Conferência dos privilégios (o REVOKE sozinho não é garantia nesta conta).
DO $$
BEGIN
  IF has_table_privilege('anon', 'institutional.q1_org_hazard_events', 'SELECT,INSERT,UPDATE,DELETE')
     OR has_table_privilege('authenticated', 'institutional.q1_org_hazard_events', 'SELECT,INSERT,UPDATE,DELETE')
     OR has_table_privilege('service_role', 'institutional.q1_org_hazard_events', 'SELECT,INSERT,UPDATE,DELETE')
    THEN RAISE EXCEPTION 'q1_org_hazard_events ficou com privilégio direto';
  END IF;
  IF has_function_privilege('anon', 'public.q1_org_hazard_register(uuid,text,uuid,text,integer,jsonb)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.q1_org_hazard_register(uuid,text,uuid,text,integer,jsonb)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.q1_org_hazard_register(uuid,text,uuid,text,integer,jsonb)', 'EXECUTE')
    THEN RAISE EXCEPTION 'q1_org_hazard_register com EXECUTE errado';
  END IF;
END $$;
COMMIT;
