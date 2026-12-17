-- ═══════════════════════════════════════════════════════════════════════════
-- Q1 · Painel do Ciclo GRO · LEITURA DO PAINEL (RH, SST, CHRO, C-LEVEL) · 17/12/2026
-- ═══════════════════════════════════════════════════════════════════════════
-- Leitura única e MÍNIMA do Painel do Ciclo GRO. Aprovado pela fundadora em 17/12/2026: CHRO e
-- C_LEVEL passam a LER o painel. Eles só leem: nenhuma RPC de escrita do GRO aceita esses papéis
-- (ficha, emissão e assinatura exigem RH_ADMIN/SST_PROFISSIONAL; link exige RH_ADMIN; ação de
-- risco exige RH_ADMIN/SST_PROFISSIONAL — 20261216120000 e 20261217120000, inalteradas aqui).
--
-- O que sai, para qualquer papel do painel (o mínimo que o painel usa):
--   • forms: só o nome da organização da ficha mais recente (nada da decisão, escopo ou pessoas);
--   • versions: tipo, versão, critério, emissão, hash, conteúdo agregado e assinaturas com PAPEL e
--     DATA — sem nome de quem assinou e sem user_id;
--   • links: só público, validade e revogação — sem id, sem hash, sem autor;
--   • actions: contagem de medidas por versão do inventário e dimensão — sem texto, sem autor.
-- gro_read_records (bancada do RH/SST) continua como está.
-- Sem grants em tabela; só service_role executa (padrão Q1).
-- ESCOPO: pilha descartável. Aplicação em ambiente compartilhado exige aceite da fundadora.
-- REVERSÃO: DROP FUNCTION public.gro_read_panel(uuid,uuid);  (não guarda dado; reversível a qualquer momento)
BEGIN;

CREATE OR REPLACE FUNCTION public.gro_read_panel(p_org uuid, p_actor uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  actor_role text;
BEGIN
  IF p_org IS NULL OR p_actor IS NULL THEN RETURN jsonb_build_object('status','invalid'); END IF;
  actor_role := institutional.gro_actor_role(p_org, p_actor);
  IF actor_role IS NULL OR actor_role NOT IN ('RH_ADMIN','SST_PROFISSIONAL','CHRO','C_LEVEL')
    THEN RETURN jsonb_build_object('status','forbidden'); END IF;
  RETURN jsonb_build_object(
    'status','ready',
    'role', actor_role,
    'forms', (SELECT coalesce(jsonb_agg(jsonb_build_object('payload', jsonb_build_object('organizacao', f.payload->>'organizacao'))), '[]'::jsonb)
              FROM (SELECT payload FROM institutional.gro_opening_forms WHERE org_id = p_org
                    ORDER BY created_at DESC, version DESC LIMIT 1) f),
    'versions', (SELECT coalesce(jsonb_agg(jsonb_build_object(
                   'id', v.id, 'kind', v.kind, 'version', v.version, 'criteriaId', v.criteria_id,
                   'emittedAt', v.emitted_at, 'contentSha256', v.content_sha256, 'content', v.content,
                   'status', CASE WHEN EXISTS (SELECT 1 FROM institutional.gro_document_signatures s
                                               WHERE s.version_id = v.id AND s.role = 'organizacao')
                                  THEN 'assinado' ELSE 'rascunho' END,
                   'signatures', (SELECT coalesce(jsonb_agg(jsonb_build_object('role', s.role, 'signedAt', s.signed_at) ORDER BY s.role), '[]'::jsonb)
                                  FROM institutional.gro_document_signatures s WHERE s.version_id = v.id))
                 ORDER BY v.kind, v.version DESC), '[]'::jsonb)
                 FROM institutional.gro_document_versions v WHERE v.org_id = p_org),
    'links', (SELECT coalesce(jsonb_agg(jsonb_build_object('audience', l.audience, 'expiresAt', l.expires_at, 'revokedAt', l.revoked_at)
                                        ORDER BY l.created_at DESC), '[]'::jsonb)
              FROM institutional.gro_read_links l WHERE l.org_id = p_org),
    'actions', (SELECT coalesce(jsonb_agg(jsonb_build_object('versionId', a.inventory_version_id, 'dimensionId', a.dimension_id,
                                                             'driverId', a.driver_id, 'tier', a.control_tier, 'count', a.n,
                                                             'since', to_char(a.desde AT TIME ZONE 'UTC', 'YYYY-MM-DD'))
                                          ORDER BY a.dimension_id, a.driver_id, a.control_tier), '[]'::jsonb)
                FROM (SELECT inventory_version_id, dimension_id, driver_id, control_tier, count(*) AS n, min(created_at) AS desde FROM institutional.gro_risk_actions
                      WHERE org_id = p_org GROUP BY 1, 2, 3, 4) a));
END $$;

REVOKE ALL ON FUNCTION public.gro_read_panel(uuid,uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.gro_read_panel(uuid,uuid) TO service_role;

DO $$
BEGIN
  IF has_function_privilege('anon', 'public.gro_read_panel(uuid,uuid)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.gro_read_panel(uuid,uuid)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.gro_read_panel(uuid,uuid)', 'EXECUTE')
    THEN RAISE EXCEPTION 'public.gro_read_panel com EXECUTE errado'; END IF;
END $$;
COMMIT;

-- Verificação manual depois de aplicar (esperado: f, f, t):
-- SELECT has_function_privilege('anon', 'public.gro_read_panel(uuid,uuid)', 'EXECUTE') AS anon,
--        has_function_privilege('authenticated', 'public.gro_read_panel(uuid,uuid)', 'EXECUTE') AS authenticated,
--        has_function_privilege('service_role', 'public.gro_read_panel(uuid,uuid)', 'EXECUTE') AS service_role;
-- NOTIFY pgrst, 'reload schema';
