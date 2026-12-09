-- ═══════════════════════════════════════════════════════════════════════════
-- CRIAÇÃO DE ONDA ATÔMICA E IDEMPOTENTE · 09/12/2026
-- ═══════════════════════════════════════════════════════════════════════════
--
-- PROBLEMA: createWaveWithAdmin gravava a onda e depois os convites em duas
-- chamadas. Três falhas possíveis:
--   1. a onda nascia e a emissão dos convites falhava: onda sem links;
--   2. a resposta se perdia (rede, timeout) e o RH repetia o pedido: duas ondas,
--      dois conjuntos de links, e a segunda podia ser recusada pela cota mensal
--      que a primeira consumiu;
--   3. dois pedidos simultâneos liam a mesma contagem do mês e ambos passavam
--      pela cota.
--
-- SOLUÇÃO (mesmo desenho de reserve_member_invite e das tabelas de comando
-- com request_id): uma RPC que, na MESMA transação,
--   · serializa as criações da organização (pg_advisory_xact_lock por org);
--   · procura o pedido pela chave (org_id, create_request_id). Se ele já existe,
--     devolve a MESMA onda e os MESMOS convites (replayed=true), sem tocar a cota
--     e sem gerar links novos. Payload diferente com a mesma chave é recusado;
--   · relê o plano (FOR SHARE) e recusa se mudou desde a leitura do servidor;
--   · aplica a cota mensal dentro do lock;
--   · grava onda e convites juntos. Falha em qualquer etapa desfaz tudo.
--
-- Quem chama: só wave-admin.server.ts via service_role, depois de requireOrgAdmin
-- e checkInstrument. org_id, teto do plano e início do mês vêm do servidor.
-- p_max_waves_month NULL = plano sem teto. O pedido (p_request_id) vem do
-- painel, que o mantém entre novas tentativas do mesmo formulário.
--
-- Não altera instrumentos, coleta, agregação ou leitura. Os gatilhos
-- module_operation continuam valendo para as linhas gravadas aqui.
--
-- APLICAÇÃO REMOTA: pendente, exige autorização explícita do founder.
-- Provada só em PostgreSQL descartável (scripts/verify-wave-creation-rpc.ps1)
-- e na pilha local descartável (vitalos-q1q2-integ).
-- ═══════════════════════════════════════════════════════════════════════════

ALTER TABLE public.waves ADD COLUMN IF NOT EXISTS create_request_id UUID;

CREATE UNIQUE INDEX IF NOT EXISTS waves_org_create_request_uk
  ON public.waves (org_id, create_request_id)
  WHERE create_request_id IS NOT NULL;

COMMENT ON COLUMN public.waves.create_request_id IS
  'Chave do pedido de criação (painel do RH). Repetir o mesmo pedido devolve a mesma onda.';

CREATE OR REPLACE FUNCTION public.create_wave_with_invites(
  p_org_id             UUID,
  p_request_id         UUID,
  p_instrument         TEXT,
  p_instrument_version TEXT,
  p_label              TEXT,
  p_closes_at          TIMESTAMPTZ,
  p_invited_count      INTEGER,
  p_invite_rows        INTEGER,
  p_emails             TEXT[],
  p_month_start        TIMESTAMPTZ,
  p_max_waves_month    INTEGER,
  p_expected_plan      TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_wave   public.waves%ROWTYPE;
  v_plan   TEXT;
  v_count  INTEGER;
BEGIN
  IF p_org_id IS NULL OR p_request_id IS NULL OR coalesce(trim(p_instrument), '') = ''
     OR p_invited_count IS NULL OR p_invited_count < 1
     OR p_invite_rows IS NULL OR p_invite_rows < 0 OR p_invite_rows > p_invited_count
     OR p_month_start IS NULL
     OR (p_max_waves_month IS NOT NULL AND p_max_waves_month < 0)
     OR (p_emails IS NOT NULL AND cardinality(p_emails) <> p_invite_rows) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_input');
  END IF;

  -- Serializa todas as criações da mesma organização até o fim da transação.
  PERFORM pg_advisory_xact_lock(hashtextextended('create_wave_with_invites:' || p_org_id::text, 0));

  SELECT * INTO v_wave FROM public.waves
    WHERE org_id = p_org_id AND create_request_id = p_request_id;
  IF FOUND THEN
    -- O rótulo padrão leva a data; uma nova tentativa no dia seguinte continua
    -- sendo o mesmo pedido. Instrumento e quantidade definem a onda.
    IF (v_wave.instrument, v_wave.invited_count)
       IS DISTINCT FROM (p_instrument, p_invited_count) THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'request_conflict');
    END IF;
    RETURN jsonb_build_object(
      'ok', true, 'replayed', true, 'wave_id', v_wave.id,
      'invites', coalesce((
        SELECT jsonb_agg(jsonb_build_object('token', i.token, 'email', i.email, 'emailed_at', i.emailed_at)
                         ORDER BY i.created_at, i.token)
        FROM public.wave_invites i WHERE i.wave_id = v_wave.id), '[]'::jsonb));
  END IF;

  SELECT plan INTO v_plan FROM public.organizations WHERE id = p_org_id FOR SHARE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'org_not_found');
  END IF;
  IF v_plan IS DISTINCT FROM p_expected_plan THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'plan_changed');
  END IF;

  IF p_max_waves_month IS NOT NULL THEN
    SELECT count(*) INTO v_count FROM public.waves
      WHERE org_id = p_org_id AND created_at >= p_month_start;
    IF v_count >= p_max_waves_month THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'wave_quota_exceeded',
        'used', v_count, 'limit', p_max_waves_month);
    END IF;
  END IF;

  INSERT INTO public.waves (org_id, instrument, instrument_version, label, status,
                            invited_count, closes_at, create_request_id)
  VALUES (p_org_id, p_instrument, p_instrument_version, p_label, 'collecting',
          p_invited_count, p_closes_at, p_request_id)
  RETURNING * INTO v_wave;

  IF p_invite_rows > 0 THEN
    INSERT INTO public.wave_invites (wave_id, email)
    SELECT v_wave.id, nullif(trim(p_emails[n]), '')
    FROM generate_series(1, p_invite_rows) AS n;
  END IF;

  RETURN jsonb_build_object(
    'ok', true, 'replayed', false, 'wave_id', v_wave.id,
    'invites', coalesce((
      SELECT jsonb_agg(jsonb_build_object('token', i.token, 'email', i.email, 'emailed_at', i.emailed_at)
                       ORDER BY i.created_at, i.token)
      FROM public.wave_invites i WHERE i.wave_id = v_wave.id), '[]'::jsonb));
END;
$$;

REVOKE ALL ON FUNCTION public.create_wave_with_invites(UUID, UUID, TEXT, TEXT, TEXT, TIMESTAMPTZ, INTEGER, INTEGER, TEXT[], TIMESTAMPTZ, INTEGER, TEXT)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_wave_with_invites(UUID, UUID, TEXT, TEXT, TEXT, TIMESTAMPTZ, INTEGER, INTEGER, TEXT[], TIMESTAMPTZ, INTEGER, TEXT)
  TO service_role;

-- Conferência pós-migration (o REVOKE não basta nesta conta: é preciso CONFERIR).
DO $$
BEGIN
  IF has_function_privilege('anon', 'public.create_wave_with_invites(uuid, uuid, text, text, text, timestamptz, integer, integer, text[], timestamptz, integer, text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.create_wave_with_invites(uuid, uuid, text, text, text, timestamptz, integer, integer, text[], timestamptz, integer, text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'create_wave_with_invites: EXECUTE ainda concedido a anon/authenticated';
  END IF;
  IF NOT has_function_privilege('service_role', 'public.create_wave_with_invites(uuid, uuid, text, text, text, timestamptz, integer, integer, text[], timestamptz, integer, text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'create_wave_with_invites: service_role sem EXECUTE';
  END IF;
END
$$;

NOTIFY pgrst, 'reload schema';
