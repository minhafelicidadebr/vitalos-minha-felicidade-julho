-- ═══════════════════════════════════════════════════════════════════════════
-- PROVA EXECUTÁVEL · PAINEL DO CICLO GRO: LEITURA EXECUTIVA E AÇÕES DE RISCO
-- ═══════════════════════════════════════════════════════════════════════════
-- Migrations sob prova: 20261217120000_q1_gro_risk_actions.sql e 20261217130000_q1_gro_panel_read.sql.
-- Roda numa transação e termina em ROLLBACK: nenhuma linha persiste.
--   1. Leitura do painel: RH, SST, CHRO e C_LEVEL leem; colaborador, liderança, outra org e org
--      sem Q1 não; a resposta não traz nome de quem assinou, user_id, hash de token nem texto de ação.
--   2. CHRO e C_LEVEL só leem: toda RPC de escrita do GRO os recusa.
--   3. Ação de risco: só sobre inventário ASSINADO PELO RT da própria org, dimensão visível com o
--      driver da linha; protegido, desfecho, driver trocado, critério trocado, medida inválida → recusa.
--   4. Somente-acréscimo, sem duplicar; tudo-ou-nada quando uma medida é inválida.
--   5. Borda: anon e authenticated não leem a tabela nem executam as RPCs novas.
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
  rh UUID := gen_random_uuid(); sst UUID := gen_random_uuid(); chro UUID := gen_random_uuid(); clevel UUID := gen_random_uuid();
  colab UUID := gen_random_uuid(); lider UUID := gen_random_uuid(); rh_b UUID := gen_random_uuid(); chro_c UUID := gen_random_uuid();
  ficha JSONB := jsonb_build_object(
    'organizacao','Alfa','estabelecimento','Centro',
    'decisaoDirecao', jsonb_build_object('texto','Avaliar','aprovadoPor','Diretoria','data','2026-12-01'),
    'escopo','Unidade inteira','estrategiaConducao','questionario',
    'justificativaPorPorte', jsonb_build_object('porte','médio','numeroTrabalhadores',120,'texto','k=5'),
    'responsaveis','[]'::jsonb,
    'instrumento', jsonb_build_object('nome','NCOPSII','versao','curta','status','validado_com_respaldo','fonteValidacao','x'),
    'data','2026-12-02');
  avaliacao JSONB := '{"podeAbrirOnda":true,"modo":"avaliacao","avisosObrigatorios":[],"pendencias":[]}';
  inventario JSONB := jsonb_build_object('inventario', jsonb_build_object('criteriaId','q1-criteria.v1','linhas', jsonb_build_array(
    jsonb_build_object('dimensionId','demands_quant','grupo','Turno A','celulas',jsonb_build_object('nivel',jsonb_build_object('estado','visivel')),
                       'origemClassificacao',jsonb_build_object('driverId','carga','riskScore',12)),
    jsonb_build_object('dimensionId','work_pace','grupo','Turno B','celulas',jsonb_build_object('nivel',jsonb_build_object('estado','protegido')),
                       'origemClassificacao',jsonb_build_object('driverId','carga','riskScore',16)),
    jsonb_build_object('dimensionId','burnout','grupo','Turno A','celulas',jsonb_build_object('nivel',jsonb_build_object('estado','visivel')),
                       'origemClassificacao',jsonb_build_object('driverId','carga','riskScore',20)))));
  medidas JSONB := jsonb_build_array(
    jsonb_build_object('tier','eliminacao','action','Redimensionar metas e equipe nos picos','responsible','Alta Direção'),
    jsonb_build_object('tier','organizacao','action','Pausas protegidas na jornada','responsible','Liderança'));
  r JSONB; v_inv UUID; v_inv_sem_rt UUID; v_plano UUID; total_antes BIGINT;
  escritas TEXT[]; f TEXT; papel UUID; falhas TEXT[] := '{}';
BEGIN
  SET LOCAL session_replication_role = replica;
  INSERT INTO public.organizations(id, name, slug, pack_id, plan) VALUES
    (o_a, 'Prova Painel A', 'proof-painel-a-' || o_a, 'enterprise', 'enterprise'),
    (o_b, 'Prova Painel B', 'proof-painel-b-' || o_b, 'enterprise', 'enterprise'),
    (o_c, 'Prova Painel C', 'proof-painel-c-' || o_c, 'enterprise', 'enterprise');
  INSERT INTO auth.users(id, email) VALUES (rh, rh || '@proof.test'), (sst, sst || '@proof.test'), (chro, chro || '@proof.test'),
    (clevel, clevel || '@proof.test'), (colab, colab || '@proof.test'), (lider, lider || '@proof.test'),
    (rh_b, rh_b || '@proof.test'), (chro_c, chro_c || '@proof.test');
  INSERT INTO public.profiles(id, org_id, role) VALUES (rh, o_a, 'RH_ADMIN'), (sst, o_a, 'SST_PROFISSIONAL'), (chro, o_a, 'CHRO'),
    (clevel, o_a, 'C_LEVEL'), (colab, o_a, 'COLABORADOR'), (lider, o_a, 'LIDER_EQUIPE'), (rh_b, o_b, 'RH_ADMIN'), (chro_c, o_c, 'CHRO')
    ON CONFLICT (id) DO UPDATE SET org_id = EXCLUDED.org_id, role = EXCLUDED.role;
  INSERT INTO public.org_module_entitlements(org_id, module, enabled, revision, updated_by) VALUES (o_a, 'Q1', true, 1, rh), (o_b, 'Q1', true, 1, rh_b);
  SET LOCAL session_replication_role = origin;

  PERFORM public.gro_save_opening_form(o_a, rh, 'Centro', ficha, avaliacao);
  v_inv := (public.gro_emit_document_version(o_a, rh, 'inventario', 'q1-criteria.v1', inventario)->>'id')::uuid;
  PERFORM public.gro_sign_document_version(o_a, sst, v_inv, 'rt', 'Responsável Técnico');
  PERFORM public.gro_sign_document_version(o_a, rh, v_inv, 'organizacao', 'Diretoria Alfa');
  v_inv_sem_rt := (public.gro_emit_document_version(o_a, rh, 'inventario', 'q1-criteria.v1', inventario)->>'id')::uuid;
  v_plano := (public.gro_emit_document_version(o_a, rh, 'plano', 'q1-criteria.v1', '{"planos":[]}')->>'id')::uuid;
  PERFORM public.gro_create_read_link(o_a, rh, 'trabalhadores', repeat('a', 64), now() + interval '30 days');

  -- 1 · leitura do painel
  INSERT INTO proof VALUES ('RH, SST, CHRO e C_LEVEL leem o painel', (
    SELECT bool_and(public.gro_read_panel(o_a, x)->>'status' = 'ready') FROM unnest(ARRAY[rh, sst, chro, clevel]) x));
  INSERT INTO proof VALUES ('colaborador e liderança não leem o painel', (
    SELECT bool_and(public.gro_read_panel(o_a, x)->>'status' = 'forbidden') FROM unnest(ARRAY[colab, lider]) x));
  INSERT INTO proof VALUES ('RH da org B não lê o painel da org A', public.gro_read_panel(o_a, rh_b)->>'status' = 'forbidden');
  INSERT INTO proof VALUES ('CHRO de org sem módulo Q1 recusado', public.gro_read_panel(o_c, chro_c)->>'status' = 'forbidden');
  INSERT INTO proof VALUES ('ator nulo é inválido', public.gro_read_panel(o_a, NULL)->>'status' = 'invalid');
  r := public.gro_read_panel(o_a, chro);
  INSERT INTO proof VALUES ('CHRO recebe versões, link (só público e validade) e nome da organização',
    jsonb_array_length(r->'versions') = 3 AND jsonb_array_length(r->'links') = 1
    AND (r->'links'->0) ?& ARRAY['audience','expiresAt','revokedAt'] AND NOT (r->'links'->0) ? 'id'
    AND r->'forms' = '[{"payload":{"organizacao":"Alfa"}}]'::jsonb AND r->>'role' = 'CHRO');
  INSERT INTO proof VALUES ('leitura do painel sem nome de signatário, user_id, hash de token nem escopo da ficha',
    r::text !~* ('(signer_name|"name"|user_id|created_by|emitted_by|token_hash|Responsável Técnico|Diretoria Alfa|escopo|decisaoDirecao|'
                 || rh::text || '|' || sst::text || ')'));
  INSERT INTO proof VALUES ('assinaturas com papel e data',
    (SELECT v->'signatures' FROM jsonb_array_elements(r->'versions') v WHERE v->>'id' = v_inv::text) @> '[{"role":"rt"},{"role":"organizacao"}]'::jsonb);

  -- 2 · CHRO e C_LEVEL não escrevem nada do GRO
  FOREACH papel IN ARRAY ARRAY[chro, clevel] LOOP
    escritas := ARRAY[
      public.gro_save_opening_form(o_a, papel, 'Centro', ficha, avaliacao)->>'status',
      public.gro_emit_document_version(o_a, papel, 'plano', 'q1-criteria.v1', '{}')->>'status',
      public.gro_sign_document_version(o_a, papel, v_inv_sem_rt, 'organizacao', 'Executivo')->>'status',
      public.gro_sign_document_version(o_a, papel, v_inv_sem_rt, 'rt', 'Executivo')->>'status',
      public.gro_create_read_link(o_a, papel, 'inspecao', repeat('b', 64), now() + interval '1 day')->>'status',
      public.gro_create_risk_actions(o_a, papel, v_inv, 'demands_quant', 'carga', 'alto', '2026.1', 'teto_meses', 3, 'q1-criteria.v1', medidas)->>'status'];
    IF NOT (SELECT bool_and(s = 'forbidden') FROM unnest(escritas) s) THEN falhas := falhas || array_to_string(escritas, ','); END IF;
  END LOOP;
  INSERT INTO proof VALUES ('CHRO e C_LEVEL recusados em ficha, emissão, assinatura, link e ação: ' || array_to_string(falhas, '; '), cardinality(falhas) = 0);
  INSERT INTO proof VALUES ('nada foi gravado pelas tentativas executivas',
    (SELECT count(*) FROM institutional.gro_risk_actions WHERE org_id = o_a) = 0
    AND (SELECT count(*) FROM institutional.gro_document_signatures WHERE version_id = v_inv_sem_rt) = 0);

  -- 3 · ação de risco
  r := public.gro_create_risk_actions(o_a, rh, v_inv, 'demands_quant', 'carga', 'alto', '2026.1', 'teto_meses', 3, 'q1-criteria.v1', medidas);
  INSERT INTO proof VALUES ('RH grava 2 medidas ligadas ao inventário assinado pelo RT', r->>'status' = 'ready' AND (r->>'created')::int = 2 AND (r->>'total')::int = 2);
  r := public.gro_create_risk_actions(o_a, sst, v_inv, 'demands_quant', 'carga', 'alto', '2026.1', 'teto_meses', 3, 'q1-criteria.v1', medidas);
  INSERT INTO proof VALUES ('repetir as mesmas medidas não duplica', r->>'status' = 'ready' AND (r->>'created')::int = 0 AND (r->>'total')::int = 2);
  INSERT INTO proof VALUES ('inventário sem assinatura do RT recusado',
    public.gro_create_risk_actions(o_a, rh, v_inv_sem_rt, 'demands_quant', 'carga', 'alto', '2026.1', 'teto_meses', 3, 'q1-criteria.v1', medidas)->>'status' = 'invalid');
  INSERT INTO proof VALUES ('versão que não é inventário não é achada',
    public.gro_create_risk_actions(o_a, rh, v_plano, 'demands_quant', 'carga', 'alto', '2026.1', 'teto_meses', 3, 'q1-criteria.v1', medidas)->>'status' = 'not_found');
  INSERT INTO proof VALUES ('inventário de outra organização não é achado',
    public.gro_create_risk_actions(o_b, rh_b, v_inv, 'demands_quant', 'carga', 'alto', '2026.1', 'teto_meses', 3, 'q1-criteria.v1', medidas)->>'status' = 'not_found');
  INSERT INTO proof VALUES ('recorte protegido recusado',
    public.gro_create_risk_actions(o_a, rh, v_inv, 'work_pace', 'carga', 'critico', '2026.1', 'imediato', NULL, 'q1-criteria.v1', medidas)->>'status' = 'invalid');
  INSERT INTO proof VALUES ('desfecho (burnout) nunca vira ação de driver',
    public.gro_create_risk_actions(o_a, rh, v_inv, 'burnout', 'carga', 'critico', '2026.1', 'imediato', NULL, 'q1-criteria.v1', medidas)->>'status' = 'invalid');
  INSERT INTO proof VALUES ('driver diferente do da linha recusado',
    public.gro_create_risk_actions(o_a, rh, v_inv, 'demands_quant', 'apoio', 'alto', '2026.1', 'teto_meses', 3, 'q1-criteria.v1', medidas)->>'status' = 'invalid');
  INSERT INTO proof VALUES ('critério diferente do da versão recusado',
    public.gro_create_risk_actions(o_a, rh, v_inv, 'demands_quant', 'carga', 'alto', '2026.1', 'teto_meses', 3, 'q1-criteria.v9', medidas)->>'status' = 'invalid');
  INSERT INTO proof VALUES ('prazo-teto sem meses recusado',
    public.gro_create_risk_actions(o_a, rh, v_inv, 'demands_quant', 'carga', 'alto', '2026.1', 'teto_meses', NULL, 'q1-criteria.v1', medidas)->>'status' = 'invalid');
  INSERT INTO proof VALUES ('lista vazia de medidas recusada',
    public.gro_create_risk_actions(o_a, rh, v_inv, 'demands_quant', 'carga', 'alto', '2026.1', 'teto_meses', 3, 'q1-criteria.v1', '[]')->>'status' = 'invalid');
  SELECT count(*) INTO total_antes FROM institutional.gro_risk_actions WHERE org_id = o_a;
  r := public.gro_create_risk_actions(o_a, rh, v_inv, 'demands_quant', 'carga', 'alto', '2026.1', 'teto_meses', 3, 'q1-criteria.v1',
    jsonb_build_array(jsonb_build_object('tier','monitoramento','action','Acompanhar horas extras','responsible','SESMT'),
                      jsonb_build_object('tier','pessoa','action','Treinar resiliência individual','responsible','RH')));
  INSERT INTO proof VALUES ('medida fora da hierarquia recusa o lote inteiro (tudo-ou-nada)', r->>'status' = 'invalid'
    AND (SELECT count(*) FROM institutional.gro_risk_actions WHERE org_id = o_a) = total_antes);
  INSERT INTO proof VALUES ('colaborador não grava ação',
    public.gro_create_risk_actions(o_a, colab, v_inv, 'demands_quant', 'carga', 'alto', '2026.1', 'teto_meses', 3, 'q1-criteria.v1', medidas)->>'status' = 'forbidden');
  r := public.gro_read_panel(o_a, clevel);
  INSERT INTO proof VALUES ('painel mostra a contagem de medidas por versão, dimensão, driver e nível de controle, com a data da primeira, sem texto',
    r->'actions' = jsonb_build_array(
      jsonb_build_object('versionId', v_inv, 'dimensionId', 'demands_quant', 'driverId', 'carga', 'tier', 'eliminacao', 'count', 1,
                         'since', to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD')),
      jsonb_build_object('versionId', v_inv, 'dimensionId', 'demands_quant', 'driverId', 'carga', 'tier', 'organizacao', 'count', 1,
                         'since', to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD')))
    AND r::text !~ 'Redimensionar');

  -- 4 · somente-acréscimo
  INSERT INTO proof VALUES ('UPDATE em ação recusado pelo trigger', pg_temp.attempt(format('UPDATE institutional.gro_risk_actions SET risk_level = ''baixo'' WHERE org_id = %L', o_a)) = 'raised:P0001');
  INSERT INTO proof VALUES ('DELETE em ação recusado', pg_temp.attempt(format('DELETE FROM institutional.gro_risk_actions WHERE org_id = %L', o_a)) = 'raised:P0001');
END $$;

-- 5 · borda
DO $$
DECLARE
  papel TEXT; f TEXT; v_out TEXT; falhas TEXT[] := '{}';
BEGIN
  FOREACH papel IN ARRAY ARRAY['anon','authenticated'] LOOP
    PERFORM set_config('request.jwt.claims', format('{"role":"%s"}', papel), true);
    EXECUTE format('SET LOCAL ROLE %I', papel);
    FOREACH f IN ARRAY ARRAY['SELECT * FROM institutional.gro_risk_actions', 'DELETE FROM institutional.gro_risk_actions',
      'SELECT public.gro_read_panel(gen_random_uuid(), gen_random_uuid())',
      'SELECT public.gro_create_risk_actions(gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), ''x'', ''y'', ''alto'', ''1'', ''imediato'', NULL, ''c'', ''[]'')'] LOOP
      v_out := pg_temp.attempt(f);
      IF v_out <> 'raised:42501' THEN falhas := falhas || format('%s: %s (%s)', papel, f, v_out); END IF;
    END LOOP;
    RESET ROLE;
  END LOOP;
  INSERT INTO proof VALUES ('anon e authenticated sem tabela nem EXECUTE nas RPCs do painel: ' || array_to_string(falhas, '; '), cardinality(falhas) = 0);
  INSERT INTO proof VALUES ('RPCs do painel: SECURITY DEFINER, search_path fixo, só service_role', (
    SELECT bool_and(p.prosecdef AND p.proconfig @> ARRAY['search_path=pg_catalog']
                    AND NOT has_function_privilege('anon', p.oid, 'EXECUTE')
                    AND NOT has_function_privilege('authenticated', p.oid, 'EXECUTE')
                    AND has_function_privilege('service_role', p.oid, 'EXECUTE')) AND count(*) = 2
      FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public' AND p.proname IN ('gro_read_panel', 'gro_create_risk_actions')));
END $$;

SELECT format('%s  %s', CASE WHEN pass THEN 'ok  ' ELSE 'FAIL' END, name) FROM proof;
DO $$
DECLARE n_fail INTEGER; n_total INTEGER;
BEGIN
  SELECT count(*) FILTER (WHERE NOT pass), count(*) INTO n_fail, n_total FROM proof;
  IF n_fail > 0 THEN RAISE EXCEPTION 'prova painel GRO: % de % falharam', n_fail, n_total; END IF;
  RAISE NOTICE 'prova painel GRO: % de % ok', n_total, n_total;
END $$;
ROLLBACK;
