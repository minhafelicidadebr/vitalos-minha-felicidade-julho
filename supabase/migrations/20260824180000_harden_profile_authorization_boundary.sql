-- VITALOS / FIB-T — SUPER-MACRO-WAVE 5.2
-- PROFILE AUTHORIZATION SECURITY CLOSURE
--
-- This package is prepared for production review only. It is not executed by
-- the repository checks and must not be pasted into production without the
-- explicit human authorization gate.
--
-- Security objective:
--   * authenticated users may read their own profile;
--   * authenticated users may update display_name only;
--   * role/org_id assignment is reserved for service_role/authoritative paths;
--   * INSERT/UPSERT and DELETE are not self-service profile capabilities;
--   * a trigger remains a second line of defense if grants or policies drift.
--
-- The migration reads only PostgreSQL catalog metadata. It does not read
-- profile rows, response content, PII, tokens, or secrets.
--
-- Release safety:
--   PREFLIGHT  = required table/columns/RLS/roles and both authoritative
--                profile-provisioning RPC signatures exist; both RPCs remain
--                SECURITY DEFINER with an explicit search_path.
--   POSTFLIGHT = exact client column privileges, split policies, trigger, and
--                RPC EXECUTE grants are verified inside the same transaction.
--   ROLLBACK   = forward-fix only. Do not restore the former FOR ALL or broad
--                table UPDATE grants. If an issue appears, stop and apply a
--                reviewed correction that preserves these invariants.

BEGIN;

DO $preflight$
DECLARE
  v_column TEXT;
  v_rls_enabled BOOLEAN;
  v_proc OID;
  v_is_definer BOOLEAN;
  v_config TEXT[];
BEGIN
  IF to_regclass('public.profiles') IS NULL THEN
    RAISE EXCEPTION 'ABORTED: public.profiles is missing.';
  END IF;

  FOREACH v_column IN ARRAY ARRAY['id', 'org_id', 'role', 'display_name'] LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_attribute
      WHERE attrelid = 'public.profiles'::regclass
        AND attname = v_column
        AND NOT attisdropped
    ) THEN
      RAISE EXCEPTION 'ABORTED: public.profiles.% is missing.', v_column;
    END IF;
  END LOOP;

  SELECT c.relrowsecurity
    INTO v_rls_enabled
  FROM pg_class AS c
  WHERE c.oid = 'public.profiles'::regclass;

  IF NOT COALESCE(v_rls_enabled, FALSE) THEN
    RAISE EXCEPTION 'ABORTED: RLS is not enabled on public.profiles.';
  END IF;

  FOREACH v_column IN ARRAY ARRAY['anon', 'authenticated', 'service_role'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = v_column) THEN
      RAISE EXCEPTION 'ABORTED: required database role % is missing.', v_column;
    END IF;
  END LOOP;

  FOREACH v_column IN ARRAY ARRAY[
    'public.provision_organization_from_invite(text,uuid,text,text,text,text,text,text,text,text,text)',
    'public.accept_member_invite(text,uuid)'
  ] LOOP
    v_proc := to_regprocedure(v_column);
    IF v_proc IS NULL THEN
      RAISE EXCEPTION 'ABORTED: authoritative profile RPC % is missing.', v_column;
    END IF;

    SELECT p.prosecdef, p.proconfig
      INTO v_is_definer, v_config
    FROM pg_proc AS p
    WHERE p.oid = v_proc;

    IF NOT v_is_definer OR NOT (COALESCE(v_config, ARRAY[]::TEXT[]) @> ARRAY['search_path=public']) THEN
      RAISE EXCEPTION 'ABORTED: profile RPC % is not SECURITY DEFINER with search_path=public.', v_column;
    END IF;
  END LOOP;
END;
$preflight$;

-- Replace the original FOR ALL policy. No INSERT or DELETE policy is created;
-- with RLS enabled those operations are denied to client roles.
DROP POLICY IF EXISTS "profile_own" ON public.profiles;
DROP POLICY IF EXISTS "profile_own_select" ON public.profiles;
DROP POLICY IF EXISTS "profile_own_update" ON public.profiles;

CREATE POLICY "profile_own_select"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "profile_own_update"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Reset client table privileges before granting the smallest self-service
-- surface. service_role remains the server-side authoritative path.
REVOKE ALL ON TABLE public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT UPDATE (display_name) ON TABLE public.profiles TO authenticated;
GRANT ALL ON TABLE public.profiles TO service_role;

-- Defense in depth against a future broad GRANT, policy drift, or an
-- accidentally exposed SECURITY DEFINER writer. auth.role() preserves the
-- request JWT identity even while a SECURITY DEFINER function runs; therefore
-- an authenticated caller cannot use a SECURITY DEFINER function as a bypass.
CREATE OR REPLACE FUNCTION public.guard_profiles_authority_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = pg_catalog, public, auth
AS $function$
DECLARE
  v_service_actor BOOLEAN :=
    current_user IN ('service_role', 'supabase_admin')
    OR COALESCE(auth.role(), '') = 'service_role'
    OR COALESCE(current_setting('request.jwt.claim.role', TRUE), '') = 'service_role';
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NOT v_service_actor THEN
      RAISE EXCEPTION 'PROFILE_AUTHORITY_MUTATION_DENIED: profile creation requires an authoritative path.'
        USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;

  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.org_id IS DISTINCT FROM OLD.org_id)
     AND NOT v_service_actor THEN
    RAISE EXCEPTION 'PROFILE_AUTHORITY_MUTATION_DENIED: role and org_id are immutable for normal users.'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS profiles_authority_guard ON public.profiles;
CREATE TRIGGER profiles_authority_guard
  BEFORE INSERT OR UPDATE OF role, org_id ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profiles_authority_columns();

-- The trigger is internal only; it is not an RPC surface.
REVOKE ALL ON FUNCTION public.guard_profiles_authority_columns() FROM PUBLIC, anon, authenticated, service_role;

-- Reassert the only legitimate profile-creation path. This also repairs a
-- platform/scanner re-grant if it occurred between releases.
REVOKE EXECUTE ON FUNCTION public.provision_organization_from_invite(
  TEXT, UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.provision_organization_from_invite(
  TEXT, UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT
) TO service_role;

REVOKE EXECUTE ON FUNCTION public.accept_member_invite(TEXT, UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.accept_member_invite(TEXT, UUID) TO service_role;

DO $postflight$
DECLARE
  v_proc OID;
  v_guard OID;
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profile_own'
  ) THEN
    RAISE EXCEPTION 'FAILED: broad profile_own policy still exists.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles'
      AND policyname = 'profile_own_select' AND cmd = 'SELECT'
  ) OR NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles'
      AND policyname = 'profile_own_update' AND cmd = 'UPDATE'
  ) THEN
    RAISE EXCEPTION 'FAILED: split profile SELECT/UPDATE policies are missing.';
  END IF;

  IF has_table_privilege('anon', 'public.profiles', 'SELECT')
     OR has_table_privilege('anon', 'public.profiles', 'INSERT')
     OR has_table_privilege('anon', 'public.profiles', 'UPDATE')
     OR has_table_privilege('anon', 'public.profiles', 'DELETE') THEN
    RAISE EXCEPTION 'FAILED: anon retains a profile table privilege.';
  END IF;

  IF has_table_privilege('authenticated', 'public.profiles', 'INSERT')
     OR has_table_privilege('authenticated', 'public.profiles', 'DELETE')
     OR has_column_privilege('authenticated', 'public.profiles', 'role', 'UPDATE')
     OR has_column_privilege('authenticated', 'public.profiles', 'org_id', 'UPDATE')
     OR NOT has_column_privilege('authenticated', 'public.profiles', 'display_name', 'UPDATE') THEN
    RAISE EXCEPTION 'FAILED: authenticated profile column privileges are not fail-closed.';
  END IF;

  v_guard := to_regprocedure('public.guard_profiles_authority_columns()');
  IF v_guard IS NULL OR NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'public.profiles'::regclass
      AND tgname = 'profiles_authority_guard'
      AND NOT tgisinternal
  ) THEN
    RAISE EXCEPTION 'FAILED: profile authority trigger is missing.';
  END IF;

  v_proc := to_regprocedure('public.provision_organization_from_invite(text,uuid,text,text,text,text,text,text,text,text,text)');
  IF has_function_privilege('anon', v_proc, 'EXECUTE')
     OR has_function_privilege('authenticated', v_proc, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_proc, 'EXECUTE') THEN
    RAISE EXCEPTION 'FAILED: provision RPC EXECUTE grants are not service_role-only.';
  END IF;

  v_proc := to_regprocedure('public.accept_member_invite(text,uuid)');
  IF has_function_privilege('anon', v_proc, 'EXECUTE')
     OR has_function_privilege('authenticated', v_proc, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_proc, 'EXECUTE') THEN
    RAISE EXCEPTION 'FAILED: member-invite RPC EXECUTE grants are not service_role-only.';
  END IF;
END;
$postflight$;

COMMIT;
