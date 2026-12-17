-- ═══════════════════════════════════════════════════════════════════════════
-- REVOGAR E REENVIAR CONVITE DE PESSOA · 28/11/2026 · recorte 0.2 (Onda 0)
-- ═══════════════════════════════════════════════════════════════════════════
--
-- PROBLEMA: member_invites não tem como cancelar um convite. Convite errado ou
-- perdido só some ao expirar (30 dias) e, se for administrativo, ocupa assento
-- durante todo esse tempo (reserve_member_invite conta used_at IS NULL e não expirado).
--
-- SOLUÇÃO:
--   1. colunas revoked_at / revoked_by (NULL = ativo);
--   2. revoke_member_invite: revoga um convite pendente DA PRÓPRIA organização;
--   3. reissue_member_invite: na MESMA transação revoga o anterior e emite o novo
--      (mesmo e-mail e papel), sem nunca ocupar dois assentos;
--   4. reserve_member_invite e accept_member_invite passam a ignorar revogados.
--
-- Quem chama: só member-invite.server.ts via service_role, depois de requireOrgAdmin.
-- org_id, papéis administrativos, teto e plano vêm do servidor, nunca do cliente.
-- Convite de OUTRA organização responde 'not_found' (nunca revela que existe).
--
-- APLICAÇÃO REMOTA: PENDENTE. Exige autorização explícita do founder (a main
-- sincroniza com o Lovable, que aplica migrations ao sincronizar). Este arquivo
-- foi autorizado a ser ESCRITO localmente em 28/11/2026; não foi aplicado em lugar nenhum.
-- ═══════════════════════════════════════════════════════════════════════════

ALTER TABLE public.member_invites
  ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS revoked_by UUID REFERENCES auth.users(id);

-- ── Revogar ─────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.revoke_member_invite(
  p_org_id     UUID,
  p_token      TEXT,
  p_revoked_by UUID
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invite public.member_invites%ROWTYPE;
BEGIN
  IF p_org_id IS NULL OR coalesce(trim(p_token), '') = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_input');
  END IF;

  -- Mesma serialização por organização da reserva: revogar e emitir não se cruzam.
  PERFORM pg_advisory_xact_lock(hashtextextended('reserve_member_invite:' || p_org_id::text, 0));

  SELECT * INTO v_invite FROM public.member_invites
   WHERE token = p_token AND org_id = p_org_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;
  IF v_invite.used_at IS NOT NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'already_used');
  END IF;
  IF v_invite.revoked_at IS NOT NULL THEN
    RETURN jsonb_build_object('ok', true, 'already_revoked', true);
  END IF;

  UPDATE public.member_invites
     SET revoked_at = now(), revoked_by = p_revoked_by
   WHERE token = p_token;
  RETURN jsonb_build_object('ok', true, 'already_revoked', false);
END;
$$;

-- ── Reenviar (revoga o anterior + emite o novo, uma transação) ──────────────
CREATE OR REPLACE FUNCTION public.reissue_member_invite(
  p_org_id          UUID,
  p_token           TEXT,
  p_created_by      UUID,
  p_admin_roles     TEXT[],
  p_max_admin_seats INTEGER,
  p_expected_plan   TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_old  public.member_invites%ROWTYPE;
  v_plan TEXT;
  v_used INTEGER;
  v_new  public.member_invites%ROWTYPE;
BEGIN
  IF p_org_id IS NULL OR coalesce(trim(p_token), '') = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_input');
  END IF;
  IF p_admin_roles IS NULL OR cardinality(p_admin_roles) = 0 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'admin_roles_missing');
  END IF;
  IF p_max_admin_seats IS NOT NULL AND p_max_admin_seats < 0 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_input');
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('reserve_member_invite:' || p_org_id::text, 0));

  SELECT plan INTO v_plan FROM public.organizations WHERE id = p_org_id FOR SHARE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'org_not_found');
  END IF;
  IF v_plan IS DISTINCT FROM p_expected_plan THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'plan_changed');
  END IF;

  SELECT * INTO v_old FROM public.member_invites
   WHERE token = p_token AND org_id = p_org_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;
  IF v_old.used_at IS NOT NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'already_used');
  END IF;

  -- Teto: conta os demais pendentes administrativos EXCLUINDO o convite que
  -- está sendo substituído (ele sai e o novo entra: líquido zero). A checagem
  -- vem ANTES de revogar, para uma recusa não deixar o anterior revogado.
  IF v_old.role = ANY (p_admin_roles) AND p_max_admin_seats IS NOT NULL THEN
    SELECT
      (SELECT count(*) FROM public.profiles
        WHERE org_id = p_org_id AND role = ANY (p_admin_roles))
      +
      (SELECT count(*) FROM public.member_invites
        WHERE org_id = p_org_id
          AND role = ANY (p_admin_roles)
          AND token <> p_token
          AND used_at IS NULL
          AND revoked_at IS NULL
          AND (expires_at IS NULL OR expires_at > now()))
    INTO v_used;

    IF v_used >= p_max_admin_seats THEN
      RETURN jsonb_build_object(
        'ok', false, 'reason', 'seat_quota_exceeded',
        'used', v_used, 'limit', p_max_admin_seats);
    END IF;
  END IF;

  IF v_old.revoked_at IS NULL THEN
    UPDATE public.member_invites
       SET revoked_at = now(), revoked_by = p_created_by
     WHERE token = p_token;
  END IF;

  INSERT INTO public.member_invites (org_id, email, role, created_by)
  VALUES (p_org_id, v_old.email, v_old.role, p_created_by)
  RETURNING * INTO v_new;

  RETURN jsonb_build_object(
    'ok', true,
    'invite', jsonb_build_object(
      'token', v_new.token,
      'email', v_new.email,
      'role', v_new.role,
      'used_at', v_new.used_at,
      'expires_at', v_new.expires_at,
      'created_at', v_new.created_at,
      'revoked_at', v_new.revoked_at));
END;
$$;

-- ── reserve_member_invite: revogado não reserva assento ─────────────────────
-- Corpo idêntico ao de 20261121120000; única mudança: AND revoked_at IS NULL na contagem.
CREATE OR REPLACE FUNCTION public.reserve_member_invite(
  p_org_id          UUID,
  p_email           TEXT,
  p_role            TEXT,
  p_created_by      UUID,
  p_admin_roles     TEXT[],
  p_max_admin_seats INTEGER,
  p_expected_plan   TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_used   INTEGER;
  v_plan   TEXT;
  v_row    public.member_invites%ROWTYPE;
BEGIN
  IF p_org_id IS NULL OR p_role IS NULL OR coalesce(trim(p_email), '') = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_input');
  END IF;
  IF p_admin_roles IS NULL OR cardinality(p_admin_roles) = 0 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'admin_roles_missing');
  END IF;
  IF p_max_admin_seats IS NOT NULL AND p_max_admin_seats < 0 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_input');
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('reserve_member_invite:' || p_org_id::text, 0));

  SELECT plan INTO v_plan FROM public.organizations WHERE id = p_org_id FOR SHARE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'org_not_found');
  END IF;
  IF v_plan IS DISTINCT FROM p_expected_plan THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'plan_changed');
  END IF;

  IF p_role = ANY (p_admin_roles) AND p_max_admin_seats IS NOT NULL THEN
    SELECT
      (SELECT count(*) FROM public.profiles
        WHERE org_id = p_org_id AND role = ANY (p_admin_roles))
      +
      (SELECT count(*) FROM public.member_invites
        WHERE org_id = p_org_id
          AND role = ANY (p_admin_roles)
          AND used_at IS NULL
          AND revoked_at IS NULL
          AND (expires_at IS NULL OR expires_at > now()))
    INTO v_used;

    IF v_used >= p_max_admin_seats THEN
      RETURN jsonb_build_object(
        'ok', false, 'reason', 'seat_quota_exceeded',
        'used', v_used, 'limit', p_max_admin_seats);
    END IF;
  END IF;

  INSERT INTO public.member_invites (org_id, email, role, created_by)
  VALUES (p_org_id, trim(p_email), p_role, p_created_by)
  RETURNING * INTO v_row;

  RETURN jsonb_build_object(
    'ok', true,
    'invite', jsonb_build_object(
      'token', v_row.token,
      'email', v_row.email,
      'role', v_row.role,
      'used_at', v_row.used_at,
      'expires_at', v_row.expires_at,
      'created_at', v_row.created_at));
END;
$$;

-- ── accept_member_invite: revogado não aceita ───────────────────────────────
-- Corpo idêntico ao VIGENTE (20260901120000_current_production_definer_surface_security_closure),
-- que já inclui o fechamento de identidade (unauthenticated / identity_mismatch fora do service_role).
-- Mudanças: (1) razão 'revoked' depois de 'already_used'; (2) falha fechada sem claims JWT:
-- `auth.role() = 'service_role'` é NULL (não FALSE) quando não há claims, e `IF NOT NULL` não entra no bloco,
-- o que PULAVA a checagem de identidade em conexão direta ao banco. COALESCE(..., FALSE) faz o caso sem claims
-- cair em `v_caller IS NULL` -> 'unauthenticated'. NUNCA copiar o corpo de 20260714120000:
-- ele é anterior ao endurecimento de identidade e o desfaria em produção.
CREATE OR REPLACE FUNCTION public.accept_member_invite(
  p_invite_token TEXT,
  p_user_id      UUID
)
RETURNS TABLE(org_id UUID, role TEXT, error TEXT)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_invite     public.member_invites%ROWTYPE;
  v_user_email TEXT;
  v_existing   public.profiles%ROWTYPE;
  v_caller     UUID := auth.uid();
  v_is_service BOOLEAN := COALESCE(auth.role() = 'service_role', FALSE);
BEGIN
  IF NOT v_is_service THEN
    IF v_caller IS NULL THEN
      RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'unauthenticated'::TEXT;
      RETURN;
    END IF;
    IF v_caller <> p_user_id THEN
      RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'identity_mismatch'::TEXT;
      RETURN;
    END IF;
  END IF;

  SELECT * INTO v_invite
    FROM public.member_invites
   WHERE token = p_invite_token
   FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'invalid_token'::TEXT;
    RETURN;
  END IF;
  IF v_invite.used_at IS NOT NULL THEN
    RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'already_used'::TEXT;
    RETURN;
  END IF;
  IF v_invite.revoked_at IS NOT NULL THEN
    RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'revoked'::TEXT;
    RETURN;
  END IF;
  IF v_invite.expires_at IS NOT NULL AND v_invite.expires_at < NOW() THEN
    RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'expired'::TEXT;
    RETURN;
  END IF;

  SELECT email INTO v_user_email FROM auth.users WHERE id = p_user_id;
  IF v_user_email IS NULL OR lower(v_user_email) <> lower(v_invite.email) THEN
    RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'email_mismatch'::TEXT;
    RETURN;
  END IF;

  SELECT * INTO v_existing FROM public.profiles WHERE id = p_user_id;
  IF FOUND THEN
    RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'already_has_profile'::TEXT;
    RETURN;
  END IF;

  INSERT INTO public.profiles (id, org_id, role, display_name)
  VALUES (p_user_id, v_invite.org_id, v_invite.role, split_part(v_user_email, '@', 1));

  UPDATE public.member_invites
     SET used_at = NOW(), used_by_user_id = p_user_id
   WHERE token = p_invite_token;

  RETURN QUERY SELECT v_invite.org_id, v_invite.role, NULL::TEXT;
END;
$$;

COMMENT ON FUNCTION public.accept_member_invite(TEXT, UUID) IS
  'Aceita convite de membro. p_user_id deve ser auth.uid(), exceto no caminho deliberado de service_role. EXECUTE apenas para service_role. Convite cancelado (revoked_at) não aceita.';

-- ── Privilégios (só service_role) ───────────────────────────────────────────
REVOKE ALL ON FUNCTION public.revoke_member_invite(UUID, TEXT, UUID)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_member_invite(UUID, TEXT, UUID) TO service_role;

REVOKE ALL ON FUNCTION public.reissue_member_invite(UUID, TEXT, UUID, TEXT[], INTEGER, TEXT)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reissue_member_invite(UUID, TEXT, UUID, TEXT[], INTEGER, TEXT) TO service_role;

-- CREATE OR REPLACE preserva privilégios, mas reafirma por segurança.
REVOKE ALL ON FUNCTION public.reserve_member_invite(UUID, TEXT, TEXT, UUID, TEXT[], INTEGER, TEXT)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_member_invite(UUID, TEXT, TEXT, UUID, TEXT[], INTEGER, TEXT) TO service_role;
REVOKE EXECUTE ON FUNCTION public.accept_member_invite(TEXT, UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.accept_member_invite(TEXT, UUID) TO service_role;

-- Conferência pós-migration (o REVOKE não basta nesta conta: é preciso CONFERIR).
DO $$
BEGIN
  IF has_function_privilege('anon', 'public.revoke_member_invite(uuid, text, uuid)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.revoke_member_invite(uuid, text, uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'revoke_member_invite: EXECUTE ainda concedido a anon/authenticated';
  END IF;
  IF NOT has_function_privilege('service_role', 'public.revoke_member_invite(uuid, text, uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'revoke_member_invite: service_role sem EXECUTE';
  END IF;
  IF has_function_privilege('anon', 'public.reissue_member_invite(uuid, text, uuid, text[], integer, text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.reissue_member_invite(uuid, text, uuid, text[], integer, text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'reissue_member_invite: EXECUTE ainda concedido a anon/authenticated';
  END IF;
  IF NOT has_function_privilege('service_role', 'public.reissue_member_invite(uuid, text, uuid, text[], integer, text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'reissue_member_invite: service_role sem EXECUTE';
  END IF;
  IF has_function_privilege('anon', 'public.reserve_member_invite(uuid, text, text, uuid, text[], integer, text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.reserve_member_invite(uuid, text, text, uuid, text[], integer, text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'reserve_member_invite: EXECUTE ainda concedido a anon/authenticated';
  END IF;
  IF NOT has_function_privilege('service_role', 'public.reserve_member_invite(uuid, text, text, uuid, text[], integer, text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'reserve_member_invite: service_role sem EXECUTE';
  END IF;
  IF has_function_privilege('anon', 'public.accept_member_invite(text, uuid)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.accept_member_invite(text, uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'accept_member_invite: EXECUTE ainda concedido a anon/authenticated';
  END IF;
  IF NOT has_function_privilege('service_role', 'public.accept_member_invite(text, uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'accept_member_invite: service_role sem EXECUTE';
  END IF;
END
$$;

-- ───────────────────────────────────────────────────────────────────────────
-- provision_organization_from_invite: mesma falha fechada sem claims JWT.
-- Corpo IDÊNTICO ao vigente (20260726120000_bind_org_provisioning_to_authenticated_user.sql); a ÚNICA linha
-- diferente é `v_is_service`, agora com COALESCE(..., FALSE). Sem isso, em conexão direta ao banco (sem claims)
-- `auth.role() = 'service_role'` é NULL, `IF NOT NULL` não entra no bloco e a checagem de identidade é PULADA.
-- Assinatura inalterada: CREATE OR REPLACE preserva os GRANT/REVOKE já definidos (nenhum privilégio é tocado).
-- Um teste de guarda (member-invite-migration.test.ts) confere que as duas definições só diferem nessa linha.
-- ───────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.provision_organization_from_invite(
  p_invite_token   TEXT,
  p_user_id        UUID,
  p_org_name       TEXT,
  p_org_slug       TEXT,
  p_pack_id        TEXT,
  p_role           TEXT,
  p_cnpj           TEXT,
  p_team_size_band TEXT,
  p_phone          TEXT,
  p_address        TEXT DEFAULT NULL,
  p_segment        TEXT DEFAULT NULL
)
RETURNS TABLE(org_id UUID, profile_id UUID, plan TEXT, error TEXT)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_invite     public.org_invites%ROWTYPE;
  v_user_email TEXT;
  v_org_id     UUID;
  v_caller     UUID := auth.uid();
  v_is_service BOOLEAN := COALESCE(auth.role() = 'service_role', FALSE);
BEGIN
  -- Portao de identidade (P0-SEC).
  -- Roda ANTES de ler o convite e antes de qualquer escrita: falha aqui nao
  -- deixa organizacao, profile ou convite consumido para tras.
  IF NOT v_is_service THEN
    -- Sem sessao (anon) nao provisiona nada. Fecha o cenario 2 do achado.
    IF v_caller IS NULL THEN
      RETURN QUERY SELECT NULL::UUID, NULL::UUID, NULL::TEXT, 'not_authenticated'::TEXT;
      RETURN;
    END IF;
    -- p_user_id so pode ser o proprio chamador. Fecha o cenario 1 do achado.
    IF p_user_id IS DISTINCT FROM v_caller THEN
      RETURN QUERY SELECT NULL::UUID, NULL::UUID, NULL::TEXT, 'identity_mismatch'::TEXT;
      RETURN;
    END IF;
  END IF;

  SELECT * INTO v_invite FROM public.org_invites WHERE token = p_invite_token FOR UPDATE;
  IF NOT FOUND THEN
    RETURN QUERY SELECT NULL::UUID, NULL::UUID, NULL::TEXT, 'invalid_token'::TEXT;
    RETURN;
  END IF;
  IF v_invite.used_at IS NOT NULL THEN
    RETURN QUERY SELECT NULL::UUID, NULL::UUID, NULL::TEXT, 'already_used'::TEXT;
    RETURN;
  END IF;
  IF v_invite.expires_at IS NOT NULL AND v_invite.expires_at < NOW() THEN
    RETURN QUERY SELECT NULL::UUID, NULL::UUID, NULL::TEXT, 'expired'::TEXT;
    RETURN;
  END IF;
  IF v_invite.email IS NOT NULL THEN
    SELECT email INTO v_user_email FROM auth.users WHERE id = p_user_id;
    IF v_user_email IS NULL OR lower(v_user_email) <> lower(v_invite.email) THEN
      RETURN QUERY SELECT NULL::UUID, NULL::UUID, NULL::TEXT, 'email_mismatch'::TEXT;
      RETURN;
    END IF;
  END IF;
  BEGIN
    INSERT INTO public.organizations (slug, name, pack_id, plan, cnpj, team_size_band, phone, address, segment)
    VALUES (
      p_org_slug, p_org_name, p_pack_id, COALESCE(v_invite.plan, 'pilot'),
      p_cnpj, p_team_size_band, p_phone, p_address, p_segment
    )
    RETURNING id INTO v_org_id;
  EXCEPTION
    WHEN unique_violation THEN
      RETURN QUERY SELECT NULL::UUID, NULL::UUID, NULL::TEXT, 'slug_taken'::TEXT;
      RETURN;
  END;
  INSERT INTO public.profiles (id, org_id, role, display_name)
  VALUES (p_user_id, v_org_id, p_role, p_org_name);
  UPDATE public.org_invites SET used_at = NOW(), used_by_org_id = v_org_id WHERE token = p_invite_token;
  RETURN QUERY SELECT v_org_id, p_user_id, COALESCE(v_invite.plan, 'pilot'), NULL::TEXT;
END;
$$;
