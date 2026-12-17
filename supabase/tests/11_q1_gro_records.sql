-- ═══════════════════════════════════════════════════════════════════════════
-- PROVA EXECUTÁVEL · REGISTROS DO GRO (Q1 · Onda 1B)
-- ═══════════════════════════════════════════════════════════════════════════
-- Migration sob prova: 20261216120000_q1_gro_records.sql.
-- Roda numa transação e termina em ROLLBACK: nenhuma linha persiste.
--   1. Isolamento: RH da org A não lê nem grava na org B; org sem Q1 e colaborador recusados.
--   2. Somente-acréscimo: UPDATE/DELETE recusados nas três tabelas de registro, até para o dono.
--   3. Assinatura: organização só por RH_ADMIN, RT só por SST_PROFISSIONAL; duplicada falha.
--   4. Conteúdo: chave de resposta individual recusada; hash calculado pelo banco.
--   5. Link: token certo devolve só os tipos da audiência; errado, expirado e revogado → vazio.
--   6. Borda: anon e authenticated não leem tabelas nem executam RPCs; service_role executa.
-- ═══════════════════════════════════════════════════════════════════════════
\set ON_ERROR_STOP on
BEGIN;

CREATE TEMP TABLE proof(name TEXT, pass BOOLEAN) ON COMMIT DROP;
GRANT INSERT ON proof TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION pg_temp.attempt(p_sql TEXT) RETURNS TEXT LANGUAGE plpgsql AS $$
DECLARE v_rows INTEGER;
BEGIN
  EXECUTE p_sql;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  RETURN 'executed:' || v_rows;
EXCEPTION WHEN OTHERS THEN
  RETURN 'raised:' || SQLSTATE;
END $$;

DO $$
DECLARE
  o_a UUID := gen_random_uuid(); o_b UUID := gen_random_uuid(); o_c UUID := gen_random_uuid();
  rh UUID := gen_random_uuid(); sst UUID := gen_random_uuid(); colab UUID := gen_random_uuid();
  rh_b UUID := gen_random_uuid(); rh_c UUID := gen_random_uuid();
  ficha JSONB := jsonb_build_object(
    'organizacao','Alfa','estabelecimento','Centro',
    'decisaoDirecao', jsonb_build_object('texto','Avaliar','aprovadoPor','Diretoria','data','2026-12-01'),
    'escopo','Unidade inteira','estrategiaConducao','questionario',
    'justificativaPorPorte', jsonb_build_object('porte','médio','numeroTrabalhadores',120,'texto','k=5'),
    'responsaveis','[]'::jsonb,
    'instrumento', jsonb_build_object('nome','NCOPSII','versao','curta','status','validado_com_respaldo','fonteValidacao','x'),
    'data','2026-12-02');
  avaliacao JSONB := '{"podeAbrirOnda":true,"modo":"avaliacao","avisosObrigatorios":[],"pendencias":[]}';
  r JSONB; v_inv UUID; v_tra UUID; v_link UUID; v_out TEXT;
  tok_ok TEXT := repeat('a', 43); tok_old TEXT := repeat('b', 43); tok_rev TEXT := repeat('c', 43);
BEGIN
  SET LOCAL session_replication_role = replica;
  INSERT INTO public.organizations(id, name, slug, pack_id, plan) VALUES
    (o_a, 'Prova GRO A', 'proof-gro-a-' || o_a, 'enterprise', 'enterprise'),
    (o_b, 'Prova GRO B', 'proof-gro-b-' || o_b, 'enterprise', 'enterprise'),
    (o_c, 'Prova GRO C', 'proof-gro-c-' || o_c, 'enterprise', 'enterprise');
  INSERT INTO auth.users(id, email) VALUES (rh, rh || '@proof.test'), (sst, sst || '@proof.test'),
    (colab, colab || '@proof.test'), (rh_b, rh_b || '@proof.test'), (rh_c, rh_c || '@proof.test');
  INSERT INTO public.profiles(id, org_id, role) VALUES (rh, o_a, 'RH_ADMIN'), (sst, o_a, 'SST_PROFISSIONAL'),
    (colab, o_a, 'COLABORADOR'), (rh_b, o_b, 'RH_ADMIN'), (rh_c, o_c, 'RH_ADMIN')
    ON CONFLICT (id) DO UPDATE SET org_id = EXCLUDED.org_id, role = EXCLUDED.role;
  INSERT INTO public.org_module_entitlements(org_id, module, enabled, revision, updated_by) VALUES (o_a, 'Q1', true, 1, rh), (o_b, 'Q1', true, 1, rh_b);
  SET LOCAL session_replication_role = origin;

  -- 1 · ficha e isolamento
  r := public.gro_save_opening_form(o_a, rh, 'Centro', ficha, avaliacao);
  INSERT INTO proof VALUES ('RH da org A grava ficha v1', r->>'status' = 'ready' AND (r->>'version')::int = 1);
  r := public.gro_save_opening_form(o_a, rh, ' Centro ', ficha, avaliacao);
  INSERT INTO proof VALUES ('nova ficha do mesmo estabelecimento vira v2 (nova linha)', (r->>'version')::int = 2
    AND (SELECT count(*) FROM institutional.gro_opening_forms WHERE org_id = o_a) = 2);
  INSERT INTO proof VALUES ('RH da org B não grava na org A', public.gro_save_opening_form(o_a, rh_b, 'Centro', ficha, avaliacao)->>'status' = 'forbidden');
  INSERT INTO proof VALUES ('colaborador não grava ficha', public.gro_save_opening_form(o_a, colab, 'Centro', ficha, avaliacao)->>'status' = 'forbidden');
  INSERT INTO proof VALUES ('SST não grava ficha', public.gro_save_opening_form(o_a, sst, 'Centro', ficha, avaliacao)->>'status' = 'forbidden');
  INSERT INTO proof VALUES ('org sem módulo Q1 recusada', public.gro_save_opening_form(o_c, rh_c, 'Centro', ficha, avaliacao)->>'status' = 'forbidden');
  INSERT INTO proof VALUES ('ficha sem campo obrigatório recusada', public.gro_save_opening_form(o_a, rh, 'Centro', ficha - 'escopo', avaliacao)->>'status' = 'invalid');
  INSERT INTO proof VALUES ('RH da org B não lê a org A', public.gro_read_records(o_a, rh_b)->>'status' = 'forbidden');
  INSERT INTO proof VALUES ('RH da org B lê a própria org vazia', public.gro_read_records(o_b, rh_b)->>'status' = 'ready'
    AND jsonb_array_length(public.gro_read_records(o_b, rh_b)->'forms') = 0);
  INSERT INTO proof VALUES ('SST da org A lê fichas, sem links', public.gro_read_records(o_a, sst)->>'status' = 'ready'
    AND jsonb_array_length(public.gro_read_records(o_a, sst)->'forms') = 2
    AND public.gro_read_records(o_a, sst)->'links' = '[]'::jsonb);
  INSERT INTO proof VALUES ('colaborador não lê registros', public.gro_read_records(o_a, colab)->>'status' = 'forbidden');

  -- 4 · conteúdo agregado e hash do banco
  r := public.gro_emit_document_version(o_a, rh, 'inventario', 'q1-criteria.v1', '{"linhas":[{"grupo":"Turno A","nivel":"Alto"}]}');
  v_inv := (r->>'id')::uuid;
  INSERT INTO proof VALUES ('emissão do inventário v1 com hash do banco', r->>'status' = 'ready'
    AND r->>'contentSha256' = encode(sha256(convert_to('{"linhas": [{"grupo": "Turno A", "nivel": "Alto"}]}', 'UTF8')), 'hex'));
  r := public.gro_emit_document_version(o_a, rh, 'transparencia', 'q1-criteria.v1', '{"secoes":[]}');
  v_tra := (r->>'id')::uuid;
  INSERT INTO proof VALUES ('emissão da transparência v1', r->>'status' = 'ready' AND (r->>'version')::int = 1);
  INSERT INTO proof VALUES ('conteúdo com respondent_id recusado',
    public.gro_emit_document_version(o_a, rh, 'inventario', 'q1-criteria.v1', '{"linhas":[{"respondent_id":"x"}]}')->>'status' = 'invalid');
  INSERT INTO proof VALUES ('conteúdo com answers aninhado recusado',
    public.gro_emit_document_version(o_a, rh, 'plano', 'q1-criteria.v1', '{"a":{"b":[{"Answers":[1]}]}}')->>'status' = 'invalid');
  INSERT INTO proof VALUES ('tipo inválido recusado',
    public.gro_emit_document_version(o_a, rh, 'respostas', 'q1-criteria.v1', '{}')->>'status' = 'invalid');
  INSERT INTO proof VALUES ('RH da org B não emite na org A',
    public.gro_emit_document_version(o_a, rh_b, 'plano', 'q1-criteria.v1', '{}')->>'status' = 'forbidden');

  -- 3 · assinaturas
  INSERT INTO proof VALUES ('RT só por SST', public.gro_sign_document_version(o_a, rh, v_inv, 'rt', 'Pessoa RH')->>'status' = 'forbidden');
  INSERT INTO proof VALUES ('organização só por RH', public.gro_sign_document_version(o_a, sst, v_inv, 'organizacao', 'Pessoa SST')->>'status' = 'forbidden');
  INSERT INTO proof VALUES ('RH de outra org não assina', public.gro_sign_document_version(o_b, rh_b, v_inv, 'organizacao', 'Pessoa B')->>'status' = 'forbidden');
  INSERT INTO proof VALUES ('SST assina como RT', public.gro_sign_document_version(o_a, sst, v_inv, 'rt', 'Responsável Técnico')->>'status' = 'ready');
  INSERT INTO proof VALUES ('sem assinatura da organização a versão é rascunho',
    (SELECT v->>'status' FROM jsonb_array_elements(public.gro_read_records(o_a, rh)->'versions') v WHERE v->>'id' = v_inv::text) = 'rascunho');
  INSERT INTO proof VALUES ('RH assina pela organização', public.gro_sign_document_version(o_a, rh, v_inv, 'organizacao', 'Diretoria Alfa')->>'status' = 'ready');
  INSERT INTO proof VALUES ('assinatura duplicada falha', public.gro_sign_document_version(o_a, rh, v_inv, 'organizacao', 'Diretoria Alfa')->>'status' = 'already_signed');
  BEGIN
    INSERT INTO institutional.gro_document_signatures(version_id, role, signer_user_id, signer_name) VALUES (v_inv, 'organizacao', rh, 'Direto na tabela');
    INSERT INTO proof VALUES ('UNIQUE (version_id, role) na tabela', false);
  EXCEPTION WHEN unique_violation THEN INSERT INTO proof VALUES ('UNIQUE (version_id, role) na tabela', true);
  END;
  INSERT INTO proof VALUES ('com a organização a versão fica assinada',
    (SELECT v->>'status' FROM jsonb_array_elements(public.gro_read_records(o_a, rh)->'versions') v WHERE v->>'id' = v_inv::text) = 'assinado');

  -- 2 · somente-acréscimo (mesmo para o dono da tabela)
  INSERT INTO proof VALUES ('UPDATE em ficha recusado pelo trigger', pg_temp.attempt(format('UPDATE institutional.gro_opening_forms SET establishment = ''x'' WHERE org_id = %L', o_a)) = 'raised:P0001');
  INSERT INTO proof VALUES ('DELETE em ficha recusado', pg_temp.attempt(format('DELETE FROM institutional.gro_opening_forms WHERE org_id = %L', o_a)) = 'raised:P0001');
  INSERT INTO proof VALUES ('UPDATE em versão recusado', pg_temp.attempt(format('UPDATE institutional.gro_document_versions SET version = 9 WHERE id = %L', v_inv)) = 'raised:P0001');
  INSERT INTO proof VALUES ('DELETE em versão recusado', pg_temp.attempt(format('DELETE FROM institutional.gro_document_versions WHERE id = %L', v_tra)) = 'raised:P0001');
  INSERT INTO proof VALUES ('UPDATE em assinatura recusado', pg_temp.attempt(format('UPDATE institutional.gro_document_signatures SET signer_name = ''Outro'' WHERE version_id = %L', v_inv)) = 'raised:P0001');
  INSERT INTO proof VALUES ('DELETE em assinatura recusado', pg_temp.attempt(format('DELETE FROM institutional.gro_document_signatures WHERE version_id = %L', v_inv)) = 'raised:P0001');

  -- 5 · links de leitura
  r := public.gro_create_read_link(o_a, rh, 'trabalhadores', encode(sha256(convert_to(tok_ok, 'UTF8')), 'hex'), now() + interval '30 days');
  INSERT INTO proof VALUES ('RH cria link para trabalhadores', r->>'status' = 'ready');
  INSERT INTO proof VALUES ('SST não cria link', public.gro_create_read_link(o_a, sst, 'inspecao', repeat('d', 64), now() + interval '1 day')->>'status' = 'forbidden');
  INSERT INTO proof VALUES ('link com validade no passado recusado', public.gro_create_read_link(o_a, rh, 'inspecao', repeat('e', 64), now() - interval '1 day')->>'status' = 'invalid');
  INSERT INTO proof VALUES ('hash fora do formato recusado', public.gro_create_read_link(o_a, rh, 'inspecao', 'abc', now() + interval '1 day')->>'status' = 'invalid');
  r := public.get_gro_documents_by_token(tok_ok);
  INSERT INTO proof VALUES ('token válido devolve só a transparência para trabalhadores', r->>'audience' = 'trabalhadores'
    AND (SELECT bool_and(v->>'kind' = 'transparencia') AND count(*) = 1 FROM jsonb_array_elements(r->'versions') v));
  INSERT INTO proof VALUES ('resposta por token não tem user_id nem hash do token',
    r::text !~* ('(user_id|signer_user_id|emitted_by|created_by|token_hash|' || rh::text || '|' || sst::text || ')'));
  r := public.gro_create_read_link(o_a, rh, 'inspecao', encode(sha256(convert_to(tok_rev, 'UTF8')), 'hex'), now() + interval '30 days');
  v_link := (r->>'id')::uuid;
  INSERT INTO proof VALUES ('inspeção vê inventário assinado e transparência',
    (SELECT array_agg(v->>'kind' || ':' || (v->>'status') ORDER BY v->>'kind') FROM jsonb_array_elements(public.get_gro_documents_by_token(tok_rev)->'versions') v)
      = ARRAY['inventario:assinado','transparencia:rascunho']);
  INSERT INTO proof VALUES ('RH da org B não revoga link da org A', public.gro_revoke_read_link(o_b, rh_b, v_link)->>'status' = 'not_found');
  INSERT INTO proof VALUES ('RH revoga o link', public.gro_revoke_read_link(o_a, rh, v_link)->>'status' = 'ready');
  INSERT INTO proof VALUES ('revogar de novo não acha link ativo', public.gro_revoke_read_link(o_a, rh, v_link)->>'status' = 'not_found');
  INSERT INTO proof VALUES ('token revogado devolve vazio', public.get_gro_documents_by_token(tok_rev) = '{}'::jsonb);
  INSERT INTO proof VALUES ('desfazer revogação recusado', pg_temp.attempt(format('UPDATE institutional.gro_read_links SET revoked_at = NULL, revoked_by = NULL WHERE id = %L', v_link)) = 'raised:P0001');
  INSERT INTO proof VALUES ('DELETE em link recusado', pg_temp.attempt(format('DELETE FROM institutional.gro_read_links WHERE id = %L', v_link)) = 'raised:P0001');
  SET LOCAL session_replication_role = replica; -- só para fabricar um link já vencido (CHECK expires_at > created_at mantido)
  INSERT INTO institutional.gro_read_links(org_id, audience, token_hash, created_by, created_at, expires_at)
    VALUES (o_a, 'inspecao', encode(sha256(convert_to(tok_old, 'UTF8')), 'hex'), rh, now() - interval '10 days', now() - interval '1 day');
  SET LOCAL session_replication_role = origin;
  INSERT INTO proof VALUES ('token expirado devolve vazio', public.get_gro_documents_by_token(tok_old) = '{}'::jsonb);
  INSERT INTO proof VALUES ('token errado devolve vazio', public.get_gro_documents_by_token(repeat('z', 43)) = '{}'::jsonb);
  INSERT INTO proof VALUES ('token curto devolve vazio', public.get_gro_documents_by_token('a') = '{}'::jsonb);
  INSERT INTO proof VALUES ('token nulo devolve vazio', public.get_gro_documents_by_token(NULL) = '{}'::jsonb);
END $$;

-- 6 · borda: anon e authenticated, com sessão de verdade
DO $$
DECLARE
  papel TEXT; t TEXT; f TEXT; v_out TEXT; falhas TEXT[] := '{}';
BEGIN
  FOREACH papel IN ARRAY ARRAY['anon','authenticated'] LOOP
    PERFORM set_config('request.jwt.claims', format('{"role":"%s"}', papel), true);
    EXECUTE format('SET LOCAL ROLE %I', papel);
    FOREACH t IN ARRAY ARRAY['institutional.gro_opening_forms','institutional.gro_document_versions',
                             'institutional.gro_document_signatures','institutional.gro_read_links'] LOOP
      v_out := pg_temp.attempt(format('SELECT * FROM %s', t));
      IF v_out NOT LIKE 'raised:42501' THEN falhas := falhas || format('%s lê %s (%s)', papel, t, v_out); END IF;
      v_out := pg_temp.attempt(format('DELETE FROM %s', t));
      IF v_out NOT LIKE 'raised:42501' THEN falhas := falhas || format('%s apaga %s (%s)', papel, t, v_out); END IF;
    END LOOP;
    FOREACH f IN ARRAY ARRAY[
      'SELECT public.get_gro_documents_by_token(repeat(''a'', 43))',
      'SELECT public.gro_read_records(gen_random_uuid(), gen_random_uuid())',
      'SELECT public.gro_emit_document_version(gen_random_uuid(), gen_random_uuid(), ''plano'', ''q1-criteria.v1'', ''{}'')',
      'SELECT public.gro_sign_document_version(gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), ''rt'', ''Nome'')',
      'SELECT public.gro_save_opening_form(gen_random_uuid(), gen_random_uuid(), ''x'', ''{}'', ''{}'')',
      'SELECT public.gro_create_read_link(gen_random_uuid(), gen_random_uuid(), ''inspecao'', repeat(''f'', 64), now() + interval ''1 day'')',
      'SELECT public.gro_revoke_read_link(gen_random_uuid(), gen_random_uuid(), gen_random_uuid())'] LOOP
      v_out := pg_temp.attempt(f);
      IF v_out <> 'raised:42501' THEN falhas := falhas || format('%s executa %s (%s)', papel, f, v_out); END IF;
    END LOOP;
    RESET ROLE;
  END LOOP;
  INSERT INTO proof VALUES ('anon e authenticated sem leitura de tabela nem EXECUTE nas RPCs: ' || coalesce(array_to_string(falhas, '; '), ''), cardinality(falhas) = 0);
  INSERT INTO proof VALUES ('has_function_privilege: só service_role executa as 7 RPCs', NOT EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public' AND (p.proname LIKE 'gro\_%' OR p.proname = 'get_gro_documents_by_token')
       AND (has_function_privilege('anon', p.oid, 'EXECUTE') OR has_function_privilege('authenticated', p.oid, 'EXECUTE')
            OR NOT has_function_privilege('service_role', p.oid, 'EXECUTE')))
    AND (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
          WHERE n.nspname = 'public' AND (p.proname LIKE 'gro\_%' OR p.proname = 'get_gro_documents_by_token')
            -- RPCs do painel (20261217120000/130000) têm prova própria em 12_q1_gro_panel.sql.
            AND p.proname NOT IN ('gro_create_risk_actions', 'gro_read_panel')) = 7);
  INSERT INTO proof VALUES ('as 7 RPCs são SECURITY DEFINER com search_path fixo', (
    SELECT bool_and(p.prosecdef AND p.proconfig @> ARRAY['search_path=pg_catalog'])
      FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public' AND (p.proname LIKE 'gro\_%' OR p.proname = 'get_gro_documents_by_token')));
END $$;

SELECT format('%s  %s', CASE WHEN pass THEN 'ok  ' ELSE 'FAIL' END, name) FROM proof;
DO $$
DECLARE n_fail INTEGER; n_total INTEGER;
BEGIN
  SELECT count(*) FILTER (WHERE NOT pass), count(*) INTO n_fail, n_total FROM proof;
  IF n_fail > 0 THEN RAISE EXCEPTION 'prova GRO: % de % falharam', n_fail, n_total; END IF;
  RAISE NOTICE 'prova GRO: % de % ok', n_total, n_total;
END $$;
ROLLBACK;
