-- ═══════════════════════════════════════════════════════════════════════════
-- Q1 · Onda 1B · REGISTROS DO GRO: FICHA, VERSÕES EMITIDAS, ASSINATURAS, LINKS · 16/12/2026
-- ═══════════════════════════════════════════════════════════════════════════
-- Grava o que os motores puros da Onda 1 produzem (src/engine/nr1/gro-ficha-abertura.ts,
-- inventory-fig39-engine.ts, transparencia-engine.ts). As regras de conteúdo vivem nos motores
-- e na camada servidor (src/lib/nr1/gro-records.server.ts); aqui o banco garante:
--   • organização empresarial com módulo Q1 habilitado e ator vinculado à organização;
--   • escrita só por RH_ADMIN; leitura por RH_ADMIN e SST_PROFISSIONAL (o servidor exige ainda a
--     designação do SST no ciclo); assinatura do RT só por SST_PROFISSIONAL da organização;
--   • ficha, versões e assinaturas somente-acréscimo (trigger recusa UPDATE e DELETE);
--   • link de leitura: só o hash SHA-256 do token; a única alteração aceita é revogar uma vez;
--   • conteúdo emitido SÓ agregado: chaves de resposta individual são recusadas por CHECK;
--   • hash do conteúdo calculado AQUI (sha256 do texto canônico do jsonb), nunca vindo do cliente.
-- RETENÇÃO: versões emitidas e assinaturas devem ser mantidas por no mínimo 20 anos
-- (NR-1 1.5.7.3.3.1). Não existe e não deve existir rotina de expurgo destas tabelas.
-- Sem grants para anon/authenticated/service_role nas tabelas: tudo passa pelas RPCs, que só
-- service_role executa (padrão Q1 desde 20261118). A leitura pública por link é feita pelo
-- servidor, que chama get_gro_documents_by_token com service_role.
-- ESCOPO: pilha descartável. Aplicação em ambiente compartilhado exige aceite da fundadora.
BEGIN;

-- ─── Ficha de abertura (G1) ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS institutional.gro_opening_forms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.organizations(id),
  establishment text NOT NULL CHECK (length(btrim(establishment)) BETWEEN 1 AND 200),
  version integer NOT NULL CHECK (version > 0),
  payload jsonb NOT NULL CHECK (
    jsonb_typeof(payload) = 'object'
    AND octet_length(payload::text) <= 32768
    AND payload ?& ARRAY['organizacao','estabelecimento','decisaoDirecao','escopo','estrategiaConducao',
                         'justificativaPorPorte','responsaveis','instrumento','data']
    AND payload->>'estrategiaConducao' IN ('questionario','oficina','observacao','combinada')
    AND payload->'instrumento'->>'status' IN ('validado_com_respaldo','demonstrativo','nenhum')
    AND jsonb_typeof(payload->'responsaveis') = 'array'),
  -- Resultado de avaliarFicha no momento da gravação (podeAbrirOnda, modo, pendências).
  evaluation jsonb NOT NULL CHECK (jsonb_typeof(evaluation) = 'object' AND evaluation ? 'podeAbrirOnda'),
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, establishment, version)
);

-- ─── Versões emitidas: inventário, plano, transparência, critérios (G2/G5) ──
CREATE TABLE IF NOT EXISTS institutional.gro_document_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.organizations(id),
  kind text NOT NULL CHECK (kind IN ('inventario','plano','transparencia','criterios')),
  version integer NOT NULL CHECK (version > 0),
  content jsonb NOT NULL CHECK (
    jsonb_typeof(content) = 'object'
    AND octet_length(content::text) <= 1048576
    -- Só agregado: nenhuma chave de resposta individual ou identificação de respondente.
    AND NOT jsonb_path_exists(content,
      'lax $.** ? (@.type() == "object").keyvalue() ? (@.key like_regex "^(respondent|respondent_id|respondente|user_id|answers|answer|respostas|resposta|responses|response_id|invite_token|email|cpf)$" flag "i")')),
  content_sha256 text NOT NULL CHECK (content_sha256 ~ '^[0-9a-f]{64}$'),
  criteria_id text NOT NULL CHECK (criteria_id ~ '^[a-z0-9][a-z0-9.-]{0,63}$'),
  emitted_at timestamptz NOT NULL DEFAULT now(),
  emitted_by uuid NOT NULL REFERENCES auth.users(id),
  UNIQUE (org_id, kind, version)
);
COMMENT ON TABLE institutional.gro_document_versions IS
  'Versões emitidas do GRO (somente-acréscimo). Retenção mínima de 20 anos (NR-1 1.5.7.3.3.1); sem rotina de expurgo.';

-- ─── Assinaturas (D2: organização aprova e assina; RT assina a elaboração) ──
CREATE TABLE IF NOT EXISTS institutional.gro_document_signatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  version_id uuid NOT NULL REFERENCES institutional.gro_document_versions(id),
  role text NOT NULL CHECK (role IN ('organizacao','rt')),
  signer_user_id uuid NOT NULL REFERENCES auth.users(id),
  signer_name text NOT NULL CHECK (length(btrim(signer_name)) BETWEEN 3 AND 160),
  signed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (version_id, role)
);
COMMENT ON TABLE institutional.gro_document_signatures IS
  'Assinaturas das versões do GRO (somente-acréscimo). Retenção mínima de 20 anos (NR-1 1.5.7.3.3.1).';

-- ─── Links de leitura (D3: trabalhadores, sindicato, Inspeção) ──────────────
CREATE TABLE IF NOT EXISTS institutional.gro_read_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.organizations(id),
  audience text NOT NULL CHECK (audience IN ('trabalhadores','sindicato','inspecao')),
  token_hash text NOT NULL UNIQUE CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  revoked_by uuid REFERENCES auth.users(id),
  CHECK (expires_at > created_at),
  CHECK ((revoked_at IS NULL) = (revoked_by IS NULL))
);

ALTER TABLE institutional.gro_opening_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutional.gro_document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutional.gro_document_signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutional.gro_read_links ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON institutional.gro_opening_forms, institutional.gro_document_versions,
  institutional.gro_document_signatures, institutional.gro_read_links
  FROM PUBLIC, anon, authenticated, service_role;

-- ─── Somente-acréscimo ──────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION institutional.gro_append_only() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  RAISE EXCEPTION '% é somente-acréscimo', TG_TABLE_NAME;
END $$;
REVOKE ALL ON FUNCTION institutional.gro_append_only() FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS gro_opening_forms_append_only ON institutional.gro_opening_forms;
CREATE TRIGGER gro_opening_forms_append_only BEFORE UPDATE OR DELETE ON institutional.gro_opening_forms
  FOR EACH ROW EXECUTE FUNCTION institutional.gro_append_only();
DROP TRIGGER IF EXISTS gro_document_versions_append_only ON institutional.gro_document_versions;
CREATE TRIGGER gro_document_versions_append_only BEFORE UPDATE OR DELETE ON institutional.gro_document_versions
  FOR EACH ROW EXECUTE FUNCTION institutional.gro_append_only();
DROP TRIGGER IF EXISTS gro_document_signatures_append_only ON institutional.gro_document_signatures;
CREATE TRIGGER gro_document_signatures_append_only BEFORE UPDATE OR DELETE ON institutional.gro_document_signatures
  FOR EACH ROW EXECUTE FUNCTION institutional.gro_append_only();

-- Link: a única mudança aceita é revogar uma vez (revoked_at/revoked_by de NULL para valor).
CREATE OR REPLACE FUNCTION institutional.gro_read_links_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'gro_read_links não pode ser apagado'; END IF;
  IF OLD.revoked_at IS NOT NULL OR NEW.revoked_at IS NULL
     OR (NEW.id, NEW.org_id, NEW.audience, NEW.token_hash, NEW.created_by, NEW.created_at, NEW.expires_at)
        IS DISTINCT FROM (OLD.id, OLD.org_id, OLD.audience, OLD.token_hash, OLD.created_by, OLD.created_at, OLD.expires_at)
    THEN RAISE EXCEPTION 'gro_read_links só aceita revogação única'; END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION institutional.gro_read_links_guard() FROM PUBLIC, anon, authenticated, service_role;
DROP TRIGGER IF EXISTS gro_read_links_guard ON institutional.gro_read_links;
CREATE TRIGGER gro_read_links_guard BEFORE UPDATE OR DELETE ON institutional.gro_read_links
  FOR EACH ROW EXECUTE FUNCTION institutional.gro_read_links_guard();

-- ─── Papel do ator: organização empresarial + módulo Q1 + vínculo. NULL = recusa. ──
CREATE OR REPLACE FUNCTION institutional.gro_actor_role(p_org uuid, p_actor uuid) RETURNS text
LANGUAGE sql STABLE SET search_path = pg_catalog AS $$
  SELECT p.role FROM public.profiles p
  WHERE p.id = p_actor AND p.org_id = p_org
    AND EXISTS (SELECT 1 FROM public.organizations o WHERE o.id = p_org AND o.pack_id = 'enterprise')
    AND EXISTS (SELECT 1 FROM public.org_module_entitlements e WHERE e.org_id = p_org AND e.module = 'Q1' AND e.enabled)
$$;
REVOKE ALL ON FUNCTION institutional.gro_actor_role(uuid,uuid) FROM PUBLIC, anon, authenticated, service_role;

-- Público → tipos de documento que o link de leitura entrega (D3; revisável).
CREATE OR REPLACE FUNCTION institutional.gro_kinds_for_audience(p_audience text) RETURNS text[]
LANGUAGE sql IMMUTABLE SET search_path = pg_catalog AS $$
  SELECT CASE p_audience
    WHEN 'trabalhadores' THEN ARRAY['transparencia']
    WHEN 'sindicato' THEN ARRAY['transparencia','inventario','plano']
    WHEN 'inspecao' THEN ARRAY['transparencia','inventario','plano','criterios']
    ELSE ARRAY[]::text[] END
$$;
REVOKE ALL ON FUNCTION institutional.gro_kinds_for_audience(text) FROM PUBLIC, anon, authenticated, service_role;

-- Versões de um conjunto de tipos, com situação de assinatura e sem nenhum user_id.
CREATE OR REPLACE FUNCTION institutional.gro_versions_json(p_org uuid, p_kinds text[], p_with_content boolean) RETURNS jsonb
LANGUAGE sql STABLE SET search_path = pg_catalog AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id', v.id, 'kind', v.kind, 'version', v.version, 'criteriaId', v.criteria_id,
      'emittedAt', v.emitted_at, 'contentSha256', v.content_sha256,
      'content', CASE WHEN p_with_content THEN v.content END,
      'status', CASE WHEN EXISTS (SELECT 1 FROM institutional.gro_document_signatures s
                                  WHERE s.version_id = v.id AND s.role = 'organizacao')
                     THEN 'assinado' ELSE 'rascunho' END,
      'signatures', (SELECT coalesce(jsonb_agg(jsonb_build_object('role', s.role, 'name', s.signer_name, 'signedAt', s.signed_at)
                                               ORDER BY s.role), '[]'::jsonb)
                     FROM institutional.gro_document_signatures s WHERE s.version_id = v.id))
    ORDER BY v.kind, v.version DESC), '[]'::jsonb)
  FROM institutional.gro_document_versions v
  WHERE v.org_id = p_org AND v.kind = ANY (p_kinds)
$$;
REVOKE ALL ON FUNCTION institutional.gro_versions_json(uuid,text[],boolean) FROM PUBLIC, anon, authenticated, service_role;

-- ─── RPC: gravar ficha (nova versão = nova linha) ───────────────────────────
CREATE OR REPLACE FUNCTION public.gro_save_opening_form(
  p_org uuid, p_actor uuid, p_establishment text, p_payload jsonb, p_evaluation jsonb
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  next_version integer;
  new_id uuid;
BEGIN
  IF p_org IS NULL OR p_actor IS NULL OR p_establishment IS NULL OR p_payload IS NULL OR p_evaluation IS NULL
    THEN RETURN jsonb_build_object('status','invalid'); END IF;
  PERFORM 1 FROM public.organizations WHERE id = p_org FOR UPDATE;
  IF institutional.gro_actor_role(p_org, p_actor) IS DISTINCT FROM 'RH_ADMIN'
    THEN RETURN jsonb_build_object('status','forbidden'); END IF;
  SELECT coalesce(max(version), 0) + 1 INTO next_version FROM institutional.gro_opening_forms
    WHERE org_id = p_org AND establishment = btrim(p_establishment);
  BEGIN
    INSERT INTO institutional.gro_opening_forms (org_id, establishment, version, payload, evaluation, created_by)
      VALUES (p_org, btrim(p_establishment), next_version, p_payload, p_evaluation, p_actor) RETURNING id INTO new_id;
  EXCEPTION WHEN check_violation THEN RETURN jsonb_build_object('status','invalid');
  END;
  RETURN jsonb_build_object('status','ready','id',new_id,'version',next_version);
END $$;

-- ─── RPC: emitir versão (hash calculado aqui) ───────────────────────────────
CREATE OR REPLACE FUNCTION public.gro_emit_document_version(
  p_org uuid, p_actor uuid, p_kind text, p_criteria_id text, p_content jsonb
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  next_version integer;
  new_id uuid;
  digest text;
BEGIN
  IF p_org IS NULL OR p_actor IS NULL OR p_kind IS NULL OR p_criteria_id IS NULL OR p_content IS NULL
    THEN RETURN jsonb_build_object('status','invalid'); END IF;
  PERFORM 1 FROM public.organizations WHERE id = p_org FOR UPDATE;
  IF institutional.gro_actor_role(p_org, p_actor) IS DISTINCT FROM 'RH_ADMIN'
    THEN RETURN jsonb_build_object('status','forbidden'); END IF;
  digest := encode(sha256(convert_to(p_content::text, 'UTF8')), 'hex');
  SELECT coalesce(max(version), 0) + 1 INTO next_version FROM institutional.gro_document_versions
    WHERE org_id = p_org AND kind = p_kind;
  BEGIN
    INSERT INTO institutional.gro_document_versions (org_id, kind, version, content, content_sha256, criteria_id, emitted_by)
      VALUES (p_org, p_kind, next_version, p_content, digest, p_criteria_id, p_actor) RETURNING id INTO new_id;
  EXCEPTION WHEN check_violation THEN RETURN jsonb_build_object('status','invalid');
  END;
  RETURN jsonb_build_object('status','ready','id',new_id,'version',next_version,'contentSha256',digest);
END $$;

-- ─── RPC: assinar versão ────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.gro_sign_document_version(
  p_org uuid, p_actor uuid, p_version uuid, p_role text, p_signer_name text
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  actor_role text;
BEGIN
  IF p_org IS NULL OR p_actor IS NULL OR p_version IS NULL OR p_role IS NULL OR p_signer_name IS NULL
     OR p_role NOT IN ('organizacao','rt')
    THEN RETURN jsonb_build_object('status','invalid'); END IF;
  actor_role := institutional.gro_actor_role(p_org, p_actor);
  IF actor_role IS NULL
     OR (p_role = 'organizacao' AND actor_role <> 'RH_ADMIN')
     OR (p_role = 'rt' AND actor_role <> 'SST_PROFISSIONAL')
    THEN RETURN jsonb_build_object('status','forbidden'); END IF;
  PERFORM 1 FROM institutional.gro_document_versions WHERE id = p_version AND org_id = p_org;
  IF NOT FOUND THEN RETURN jsonb_build_object('status','forbidden'); END IF;
  BEGIN
    INSERT INTO institutional.gro_document_signatures (version_id, role, signer_user_id, signer_name)
      VALUES (p_version, p_role, p_actor, btrim(p_signer_name));
  EXCEPTION
    WHEN unique_violation THEN RETURN jsonb_build_object('status','already_signed');
    WHEN check_violation THEN RETURN jsonb_build_object('status','invalid');
  END;
  RETURN jsonb_build_object('status','ready');
END $$;

-- ─── RPC: criar e revogar link de leitura ───────────────────────────────────
CREATE OR REPLACE FUNCTION public.gro_create_read_link(
  p_org uuid, p_actor uuid, p_audience text, p_token_hash text, p_expires_at timestamptz
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  new_id uuid;
BEGIN
  IF p_org IS NULL OR p_actor IS NULL OR p_audience IS NULL OR p_token_hash IS NULL OR p_expires_at IS NULL
     OR p_expires_at <= now() OR p_expires_at > now() + interval '400 days'
    THEN RETURN jsonb_build_object('status','invalid'); END IF;
  IF institutional.gro_actor_role(p_org, p_actor) IS DISTINCT FROM 'RH_ADMIN'
    THEN RETURN jsonb_build_object('status','forbidden'); END IF;
  BEGIN
    INSERT INTO institutional.gro_read_links (org_id, audience, token_hash, created_by, expires_at)
      VALUES (p_org, p_audience, p_token_hash, p_actor, p_expires_at) RETURNING id INTO new_id;
  EXCEPTION WHEN check_violation OR unique_violation THEN RETURN jsonb_build_object('status','invalid');
  END;
  RETURN jsonb_build_object('status','ready','id',new_id);
END $$;

CREATE OR REPLACE FUNCTION public.gro_revoke_read_link(p_org uuid, p_actor uuid, p_link uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
BEGIN
  IF p_org IS NULL OR p_actor IS NULL OR p_link IS NULL THEN RETURN jsonb_build_object('status','invalid'); END IF;
  IF institutional.gro_actor_role(p_org, p_actor) IS DISTINCT FROM 'RH_ADMIN'
    THEN RETURN jsonb_build_object('status','forbidden'); END IF;
  UPDATE institutional.gro_read_links SET revoked_at = now(), revoked_by = p_actor
    WHERE id = p_link AND org_id = p_org AND revoked_at IS NULL;
  IF NOT FOUND THEN RETURN jsonb_build_object('status','not_found'); END IF;
  RETURN jsonb_build_object('status','ready');
END $$;

-- ─── RPC: leitura da organização (RH_ADMIN e SST_PROFISSIONAL) ───────────────
CREATE OR REPLACE FUNCTION public.gro_read_records(p_org uuid, p_actor uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  actor_role text;
BEGIN
  IF p_org IS NULL OR p_actor IS NULL THEN RETURN jsonb_build_object('status','invalid'); END IF;
  actor_role := institutional.gro_actor_role(p_org, p_actor);
  IF actor_role IS NULL OR actor_role NOT IN ('RH_ADMIN','SST_PROFISSIONAL')
    THEN RETURN jsonb_build_object('status','forbidden'); END IF;
  RETURN jsonb_build_object(
    'status','ready',
    'forms', (SELECT coalesce(jsonb_agg(jsonb_build_object(
                'id', f.id, 'establishment', f.establishment, 'version', f.version, 'payload', f.payload,
                'evaluation', f.evaluation, 'createdAt', f.created_at) ORDER BY f.establishment, f.version DESC), '[]'::jsonb)
              FROM institutional.gro_opening_forms f WHERE f.org_id = p_org),
    'versions', institutional.gro_versions_json(p_org, ARRAY['inventario','plano','transparencia','criterios'], true),
    -- Links: só para RH_ADMIN, sem hash do token.
    'links', CASE WHEN actor_role = 'RH_ADMIN' THEN
              (SELECT coalesce(jsonb_agg(jsonb_build_object(
                 'id', l.id, 'audience', l.audience, 'createdAt', l.created_at, 'expiresAt', l.expires_at,
                 'revokedAt', l.revoked_at) ORDER BY l.created_at DESC), '[]'::jsonb)
               FROM institutional.gro_read_links l WHERE l.org_id = p_org)
             ELSE '[]'::jsonb END);
END $$;

-- ─── RPC: leitura por link (D3). Token inválido, expirado ou revogado → vazio, sem motivo. ──
CREATE OR REPLACE FUNCTION public.get_gro_documents_by_token(p_token text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  link institutional.gro_read_links%ROWTYPE;
BEGIN
  IF p_token IS NULL OR length(p_token) < 32 OR length(p_token) > 256 THEN RETURN '{}'::jsonb; END IF;
  SELECT * INTO link FROM institutional.gro_read_links
    WHERE token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
      AND revoked_at IS NULL AND expires_at > now();
  IF NOT FOUND THEN RETURN '{}'::jsonb; END IF;
  RETURN jsonb_build_object(
    'audience', link.audience,
    'kinds', to_jsonb(institutional.gro_kinds_for_audience(link.audience)),
    'versions', institutional.gro_versions_json(link.org_id, institutional.gro_kinds_for_audience(link.audience), true));
END $$;

REVOKE ALL ON FUNCTION public.gro_save_opening_form(uuid,uuid,text,jsonb,jsonb) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.gro_emit_document_version(uuid,uuid,text,text,jsonb) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.gro_sign_document_version(uuid,uuid,uuid,text,text) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.gro_create_read_link(uuid,uuid,text,text,timestamptz) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.gro_revoke_read_link(uuid,uuid,uuid) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.gro_read_records(uuid,uuid) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.get_gro_documents_by_token(text) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.gro_save_opening_form(uuid,uuid,text,jsonb,jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.gro_emit_document_version(uuid,uuid,text,text,jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.gro_sign_document_version(uuid,uuid,uuid,text,text) TO service_role;
GRANT EXECUTE ON FUNCTION public.gro_create_read_link(uuid,uuid,text,text,timestamptz) TO service_role;
GRANT EXECUTE ON FUNCTION public.gro_revoke_read_link(uuid,uuid,uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.gro_read_records(uuid,uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_gro_documents_by_token(text) TO service_role;

-- Conferência dos privilégios (o REVOKE sozinho não é garantia nesta conta).
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['institutional.gro_opening_forms','institutional.gro_document_versions',
                           'institutional.gro_document_signatures','institutional.gro_read_links'] LOOP
    IF has_table_privilege('anon', t, 'SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('authenticated', t, 'SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('service_role', t, 'SELECT,INSERT,UPDATE,DELETE')
      THEN RAISE EXCEPTION '% ficou com privilégio direto', t; END IF;
  END LOOP;
  IF has_function_privilege('anon', 'public.gro_save_opening_form(uuid,uuid,text,jsonb,jsonb)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.gro_save_opening_form(uuid,uuid,text,jsonb,jsonb)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.gro_save_opening_form(uuid,uuid,text,jsonb,jsonb)', 'EXECUTE')
    THEN RAISE EXCEPTION 'public.gro_save_opening_form com EXECUTE errado'; END IF;
  IF has_function_privilege('anon', 'public.gro_emit_document_version(uuid,uuid,text,text,jsonb)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.gro_emit_document_version(uuid,uuid,text,text,jsonb)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.gro_emit_document_version(uuid,uuid,text,text,jsonb)', 'EXECUTE')
    THEN RAISE EXCEPTION 'public.gro_emit_document_version com EXECUTE errado'; END IF;
  IF has_function_privilege('anon', 'public.gro_sign_document_version(uuid,uuid,uuid,text,text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.gro_sign_document_version(uuid,uuid,uuid,text,text)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.gro_sign_document_version(uuid,uuid,uuid,text,text)', 'EXECUTE')
    THEN RAISE EXCEPTION 'public.gro_sign_document_version com EXECUTE errado'; END IF;
  IF has_function_privilege('anon', 'public.gro_create_read_link(uuid,uuid,text,text,timestamptz)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.gro_create_read_link(uuid,uuid,text,text,timestamptz)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.gro_create_read_link(uuid,uuid,text,text,timestamptz)', 'EXECUTE')
    THEN RAISE EXCEPTION 'public.gro_create_read_link com EXECUTE errado'; END IF;
  IF has_function_privilege('anon', 'public.gro_revoke_read_link(uuid,uuid,uuid)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.gro_revoke_read_link(uuid,uuid,uuid)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.gro_revoke_read_link(uuid,uuid,uuid)', 'EXECUTE')
    THEN RAISE EXCEPTION 'public.gro_revoke_read_link com EXECUTE errado'; END IF;
  IF has_function_privilege('anon', 'public.gro_read_records(uuid,uuid)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.gro_read_records(uuid,uuid)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.gro_read_records(uuid,uuid)', 'EXECUTE')
    THEN RAISE EXCEPTION 'public.gro_read_records com EXECUTE errado'; END IF;
  IF has_function_privilege('anon', 'public.get_gro_documents_by_token(text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.get_gro_documents_by_token(text)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.get_gro_documents_by_token(text)', 'EXECUTE')
    THEN RAISE EXCEPTION 'public.get_gro_documents_by_token com EXECUTE errado'; END IF;
END $$;
COMMIT;

-- Verificação manual depois de colar (esperado: f, f, t em cada linha):
-- SELECT p.proname,
--        has_function_privilege('anon', p.oid, 'EXECUTE')          AS anon,
--        has_function_privilege('authenticated', p.oid, 'EXECUTE') AS authenticated,
--        has_function_privilege('service_role', p.oid, 'EXECUTE')  AS service_role
--   FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
--  WHERE n.nspname = 'public' AND p.proname LIKE ANY (ARRAY['gro\_%','get\_gro\_%'])
--  ORDER BY 1;
-- NOTIFY pgrst, 'reload schema';
