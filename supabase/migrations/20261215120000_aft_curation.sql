-- AFT · curadoria e distribuição da Academia Felicidade para Todos.
-- Autorizada pela fundadora em 14/12/2026 apenas para ENTRAR NA BRANCH codex/aft-onda53.
-- ATENÇÃO: o Lovable aplica migrations ao sincronizar a main. Merge desta branch = aplicação remota,
-- e isso depende de autorização específica da fundadora. A capacidade ACADEMIA_DISTRIBUTION segue
-- desligada no código: mesmo aplicada, nada aparece até a habilitação deliberada.
--
-- Contrato: src/lib/academia/aft-store.server.ts (codec das RPCs) e
-- src/lib/academia/aft-store.server.test.ts (mesma bateria para memória e formato das RPCs).
-- Padrão do repo (q1_technical_review): tabelas em `institutional` sem privilégio para clientes nem
-- para service_role; acesso só por RPCs SECURITY DEFINER em `public`, executáveis por service_role.
-- Aprovação editorial (eventos) e distribuição (RH) ficam em tabelas separadas.
BEGIN;

-- 1. Licença AFT por organização (decisão B). Ausência = sem licença; sem backfill.
--    Remove o CHECK de módulo pelo conteúdo (não pelo nome presumido) e recria com 'AFT'.
DO $$
DECLARE t text; c text;
BEGIN
  FOREACH t IN ARRAY ARRAY['org_module_entitlements','org_module_changes'] LOOP
    FOR c IN
      SELECT con.conname FROM pg_constraint con
      WHERE con.conrelid = format('public.%I', t)::regclass AND con.contype = 'c'
        AND pg_get_constraintdef(con.oid) LIKE '%module%Q1%Q2%'
    LOOP
      EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT %I', t, c);
    END LOOP;
    EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I CHECK (module IN (''Q1'',''Q2'',''AFT''))',
      t, t || '_module_check');
  END LOOP;
END $$;

-- 2. Tabelas. Edições e eventos são imutáveis; retirada marca, não apaga.
CREATE TABLE institutional.aft_editions (
  id text PRIMARY KEY,
  activity_ref text NOT NULL,
  version integer NOT NULL CHECK (version > 0),
  digest text NOT NULL,
  origin_org_id uuid REFERENCES public.organizations(id),   -- NULL = catálogo AFT
  format text NOT NULL CHECK (format IN ('text')),           -- vídeo/artigo vivo: nova migration
  title text NOT NULL,
  summary text NOT NULL,
  assets text[] NOT NULL DEFAULT '{}',
  author_id uuid NOT NULL REFERENCES auth.users(id),
  editorial jsonb NOT NULL DEFAULT '{}'::jsonb,              -- nunca projetado ao participante
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE NULLS NOT DISTINCT (activity_ref, origin_org_id, version)
);
CREATE TABLE institutional.aft_edition_events (
  seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  edition_id text NOT NULL REFERENCES institutional.aft_editions(id),
  kind text NOT NULL CHECK (kind IN ('approve','suspend')),
  digest text,
  actor_id uuid NOT NULL REFERENCES auth.users(id),
  through timestamptz,
  reason text,
  at timestamptz NOT NULL,
  CHECK ((kind='approve' AND digest IS NOT NULL AND through IS NOT NULL)
      OR (kind='suspend' AND reason IS NOT NULL AND length(trim(reason)) > 0))
);
CREATE TABLE institutional.aft_selections (
  org_id uuid NOT NULL REFERENCES public.organizations(id),
  edition_id text NOT NULL REFERENCES institutional.aft_editions(id),
  selected_by uuid NOT NULL REFERENCES auth.users(id),
  selected_at timestamptz NOT NULL,
  PRIMARY KEY (org_id, edition_id)
);
CREATE TABLE institutional.aft_distributions (
  id text PRIMARY KEY,
  org_id uuid NOT NULL,
  edition_id text NOT NULL,
  digest text NOT NULL,
  roles text[] NOT NULL CHECK (cardinality(roles) BETWEEN 1 AND 12),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL CHECK (ends_at > starts_at),
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL,
  withdrawn_at timestamptz,
  withdrawn_by uuid REFERENCES auth.users(id),
  FOREIGN KEY (org_id, edition_id) REFERENCES institutional.aft_selections(org_id, edition_id)
);
CREATE TABLE institutional.aft_scope_revisions (
  scope text PRIMARY KEY CHECK (scope = 'catalog' OR scope LIKE 'org:%'),
  revision integer NOT NULL CHECK (revision >= 0)
);
CREATE TABLE institutional.aft_requests (
  actor_key text NOT NULL,
  request_id uuid NOT NULL,
  fingerprint text NOT NULL,
  result jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (actor_key, request_id)
);
CREATE FUNCTION institutional.aft_immutable() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN RAISE EXCEPTION 'aft_immutable'; END $$;
CREATE TRIGGER aft_editions_immutable BEFORE UPDATE OR DELETE ON institutional.aft_editions
  FOR EACH ROW EXECUTE FUNCTION institutional.aft_immutable();
CREATE TRIGGER aft_events_immutable BEFORE UPDATE OR DELETE ON institutional.aft_edition_events
  FOR EACH ROW EXECUTE FUNCTION institutional.aft_immutable();

-- 3. Leitura por organização: catálogo AFT + material, seleção e distribuição da própria org.
--    p_org NULL (origem IFT) = só o catálogo. Formato = AftSnapshotRow.
CREATE FUNCTION public.aft_read(p_org uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog AS $$
  WITH ed AS (
    SELECT * FROM institutional.aft_editions
    WHERE origin_org_id IS NULL OR (p_org IS NOT NULL AND origin_org_id = p_org)
  )
  SELECT jsonb_build_object(
    'revisions', coalesce((SELECT jsonb_agg(jsonb_build_object('scope',scope,'revision',revision))
       FROM institutional.aft_scope_revisions
       WHERE scope = 'catalog' OR (p_org IS NOT NULL AND scope = 'org:' || p_org::text)), '[]'),
    'editions', coalesce((SELECT jsonb_agg(jsonb_build_object('id',id,'activity_ref',activity_ref,
       'version',version,'digest',digest,'origin_org_id',origin_org_id,'format',format,'title',title,
       'summary',summary,'assets',to_jsonb(assets),'author_id',author_id,'editorial',editorial)) FROM ed), '[]'),
    'events', coalesce((SELECT jsonb_agg(jsonb_build_object('edition_id',e.edition_id,'kind',e.kind,
       'digest',e.digest,'actor_id',e.actor_id,'through',e.through,'reason',e.reason,'at',e.at) ORDER BY e.seq)
       FROM institutional.aft_edition_events e JOIN ed ON ed.id = e.edition_id), '[]'),
    'selections', coalesce((SELECT jsonb_agg(jsonb_build_object('org_id',org_id,'edition_id',edition_id))
       FROM institutional.aft_selections WHERE org_id = p_org), '[]'),
    'distributions', coalesce((SELECT jsonb_agg(jsonb_build_object('id',id,'org_id',org_id,
       'edition_id',edition_id,'digest',digest,'roles',to_jsonb(roles),'starts_at',starts_at,
       'ends_at',ends_at,'created_by',created_by,'created_at',created_at,'withdrawn_at',withdrawn_at,
       'withdrawn_by',withdrawn_by)) FROM institutional.aft_distributions WHERE org_id = p_org), '[]')
  );
$$;

CREATE FUNCTION public.aft_find_request(p_actor_key text, p_request_id uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog AS $$
  SELECT jsonb_build_object('fingerprint', fingerprint, 'result', result)
  FROM institutional.aft_requests WHERE actor_key = p_actor_key AND request_id = p_request_id;
$$;

-- 4. Commit atômico: idempotência → CAS do escopo (FOR UPDATE) → guardas (FOR SHARE) → mutação →
--    revisão+1 → registro do pedido. Mesma semântica de applyCommit (motor). A organização da
--    mutação precisa coincidir com o escopo 'org:<id>' (defesa em profundidade contra p_mutation forjado).
CREATE FUNCTION public.aft_commit(
  p_scope text, p_expected integer, p_guards jsonb, p_actor_key text, p_request_id uuid,
  p_fingerprint text, p_id text, p_mutation jsonb
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  prior record; current_rev integer; g jsonb; g_rev integer; v_result jsonb;
  r jsonb := p_mutation->'row';
  conflict jsonb := jsonb_build_object('ok',false,'code','conflict',
    'error','A curadoria mudou desde a sua última leitura. Recarregue.');
BEGIN
  SELECT q.fingerprint, q.result INTO prior FROM institutional.aft_requests q
    WHERE q.actor_key = p_actor_key AND q.request_id = p_request_id;
  IF FOUND THEN
    IF prior.fingerprint = p_fingerprint THEN RETURN prior.result; END IF;
    RETURN conflict;
  END IF;
  IF p_scope LIKE 'org:%' AND coalesce(r->>'org_id', r->>'origin_org_id') IS DISTINCT FROM substr(p_scope, 5)
     AND p_mutation->>'table' <> 'aft_edition_events' THEN
    RAISE EXCEPTION 'aft_scope_mismatch';
  END IF;
  INSERT INTO institutional.aft_scope_revisions(scope, revision) VALUES (p_scope, 0) ON CONFLICT DO NOTHING;
  SELECT revision INTO current_rev FROM institutional.aft_scope_revisions WHERE scope = p_scope FOR UPDATE;
  IF current_rev <> p_expected THEN RETURN conflict; END IF;
  FOR g IN SELECT * FROM jsonb_array_elements(coalesce(p_guards, '[]'::jsonb)) LOOP
    SELECT revision INTO g_rev FROM institutional.aft_scope_revisions WHERE scope = g->>'scope' FOR SHARE;
    IF coalesce(g_rev, 0) <> (g->>'revision')::integer THEN RETURN conflict; END IF;
  END LOOP;
  CASE p_mutation->>'table'
    WHEN 'aft_editions' THEN
      INSERT INTO institutional.aft_editions(id,activity_ref,version,digest,origin_org_id,format,title,summary,assets,author_id,editorial)
      VALUES (r->>'id', r->>'activity_ref', (r->>'version')::int, r->>'digest', (r->>'origin_org_id')::uuid,
              r->>'format', r->>'title', r->>'summary', ARRAY(SELECT jsonb_array_elements_text(r->'assets')),
              (r->>'author_id')::uuid, r->'editorial');
    WHEN 'aft_edition_events' THEN
      INSERT INTO institutional.aft_edition_events(edition_id,kind,digest,actor_id,through,reason,at)
      VALUES (r->>'edition_id', r->>'kind', r->>'digest', (r->>'actor_id')::uuid,
              (r->>'through')::timestamptz, r->>'reason', (r->>'at')::timestamptz);
    WHEN 'aft_selections' THEN
      INSERT INTO institutional.aft_selections(org_id,edition_id,selected_by,selected_at)
      VALUES ((r->>'org_id')::uuid, r->>'edition_id', (r->>'selected_by')::uuid, (r->>'selected_at')::timestamptz);
    WHEN 'aft_distributions' THEN
      IF p_mutation->>'op' = 'withdraw' THEN
        UPDATE institutional.aft_distributions
          SET withdrawn_at = (r->>'withdrawn_at')::timestamptz, withdrawn_by = (r->>'withdrawn_by')::uuid
          WHERE id = r->>'id' AND org_id = (r->>'org_id')::uuid AND withdrawn_at IS NULL;
        IF NOT FOUND THEN RETURN conflict; END IF;
      ELSE
        INSERT INTO institutional.aft_distributions(id,org_id,edition_id,digest,roles,starts_at,ends_at,created_by,created_at)
        VALUES (r->>'id', (r->>'org_id')::uuid, r->>'edition_id', r->>'digest',
                ARRAY(SELECT jsonb_array_elements_text(r->'roles')), (r->>'starts_at')::timestamptz,
                (r->>'ends_at')::timestamptz, (r->>'created_by')::uuid, (r->>'created_at')::timestamptz);
      END IF;
    ELSE RAISE EXCEPTION 'aft_mutation_invalid';
  END CASE;
  UPDATE institutional.aft_scope_revisions SET revision = current_rev + 1 WHERE scope = p_scope;
  v_result := jsonb_build_object('ok', true, 'revision', current_rev + 1, 'id', p_id);
  INSERT INTO institutional.aft_requests(actor_key, request_id, fingerprint, result)
    VALUES (p_actor_key, p_request_id, p_fingerprint, v_result);
  RETURN v_result;
END $$;

-- 5. Privilégios: tabelas sem acesso para ninguém além do dono; RPCs só para service_role.
ALTER TABLE institutional.aft_editions ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutional.aft_edition_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutional.aft_selections ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutional.aft_distributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutional.aft_scope_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutional.aft_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON institutional.aft_editions, institutional.aft_edition_events, institutional.aft_selections,
  institutional.aft_distributions, institutional.aft_scope_revisions, institutional.aft_requests
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION institutional.aft_immutable() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.aft_read(uuid) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.aft_find_request(text,uuid) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.aft_commit(text,integer,jsonb,text,uuid,text,text,jsonb) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.aft_read(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.aft_find_request(text,uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.aft_commit(text,integer,jsonb,text,uuid,text,text,jsonb) TO service_role;
-- 6. Conferência (o REVOKE não basta nesta conta: é preciso CONFERIR). Falha desfaz tudo.
DO $$
DECLARE fn text;
BEGIN
  FOREACH fn IN ARRAY ARRAY[
    'public.aft_read(uuid)',
    'public.aft_find_request(text, uuid)',
    'public.aft_commit(text, integer, jsonb, text, uuid, text, text, jsonb)'
  ] LOOP
    IF has_function_privilege('anon', fn, 'EXECUTE') OR has_function_privilege('authenticated', fn, 'EXECUTE') THEN
      RAISE EXCEPTION '%: EXECUTE ainda concedido a anon/authenticated', fn;
    END IF;
    IF NOT has_function_privilege('service_role', fn, 'EXECUTE') THEN
      RAISE EXCEPTION '%: service_role sem EXECUTE', fn;
    END IF;
  END LOOP;
  -- Referências literais para o inventário de SECURITY DEFINER do repositório.
  IF has_function_privilege('anon', 'public.aft_read(uuid)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.aft_find_request(text, uuid)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.aft_commit(text, integer, jsonb, text, uuid, text, text, jsonb)', 'EXECUTE') THEN
    RAISE EXCEPTION 'aft_*: EXECUTE concedido a anon';
  END IF;
  IF has_table_privilege('authenticated', 'institutional.aft_distributions', 'SELECT')
     OR has_table_privilege('service_role', 'institutional.aft_distributions', 'INSERT')
     OR has_table_privilege('anon', 'institutional.aft_editions', 'SELECT') THEN
    RAISE EXCEPTION 'aft_*: tabela institucional com privilégio direto';
  END IF;
END
$$;

NOTIFY pgrst, 'reload schema';

COMMIT;

-- Ensaio pendente em banco descartável: rodar a bateria de aft-store.server.test.ts contra estas RPCs.
