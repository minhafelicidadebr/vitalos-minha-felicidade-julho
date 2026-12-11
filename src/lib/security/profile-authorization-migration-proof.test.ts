import { describe, expect, test } from "bun:test";
import { collectSqlSources } from "@/lib/schema-parity/parity-io";

const MIGRATION = "20260824180000_harden_profile_authorization_boundary.sql";

function migrationSql(): string {
  const source = collectSqlSources().find((entry) => entry.name === MIGRATION);
  expect(source, `missing security migration ${MIGRATION}`).toBeDefined();
  return source!.content;
}

describe("profile authorization security contract", () => {
  const sql = migrationSql();

  for (const attemptedRole of ["RH_ADMIN", "DIRETOR"] as const) {
    test(`PROFILE_SELF_ROLE_ESCALATION_BLOCKED_${attemptedRole}`, () => {
      expect(sql).toMatch(/DROP POLICY IF EXISTS "profile_own"/);
      expect(sql).toMatch(
        /GRANT UPDATE \(display_name\) ON TABLE public\.profiles TO authenticated/,
      );
      expect(sql).toMatch(
        /has_column_privilege\('authenticated', 'public\.profiles', 'role', 'UPDATE'\)/,
      );
      expect(sql).toMatch(/NEW\.role IS DISTINCT FROM OLD\.role/);
      expect(sql).toMatch(/role and org_id are immutable for normal users/);
      expect(attemptedRole).toMatch(/^(RH_ADMIN|DIRETOR)$/);
    });
  }

  test("PROFILE_SELF_ORG_REBIND_BLOCKED", () => {
    expect(sql).toMatch(/NEW\.org_id IS DISTINCT FROM OLD\.org_id/);
    expect(sql).toMatch(
      /has_column_privilege\('authenticated', 'public\.profiles', 'org_id', 'UPDATE'\)/,
    );
    expect(sql).toMatch(/REVOKE ALL ON TABLE public\.profiles FROM PUBLIC, anon, authenticated/);
  });

  test("INSERT/UPSERT and DELETE cannot create a privileged profile", () => {
    expect(sql).toMatch(/BEFORE INSERT OR UPDATE OF role, org_id ON public\.profiles/);
    expect(sql).toMatch(/INSERT THEN|TG_OP = 'INSERT'/);
    expect(sql).toMatch(/profile creation requires an authoritative path/);
    expect(sql).toMatch(/has_table_privilege\('authenticated', 'public\.profiles', 'INSERT'\)/);
    expect(sql).toMatch(/has_table_privilege\('authenticated', 'public\.profiles', 'DELETE'\)/);
    expect(sql).not.toMatch(/CREATE POLICY [^\n]+ ON public\.profiles\s+FOR (ALL|INSERT|DELETE)/i);
  });

  test("TENANT_BOUNDARY_PRESERVED", () => {
    expect(sql).toMatch(/CREATE POLICY "profile_own_select"[\s\S]*?USING \(id = auth\.uid\(\)\)/);
    expect(sql).toMatch(
      /CREATE POLICY "profile_own_update"[\s\S]*?USING \(id = auth\.uid\(\)\)[\s\S]*?WITH CHECK \(id = auth\.uid\(\)\)/,
    );
  });

  test("ADMIN_ASSIGNMENT_PATH_AUTHORIZED", () => {
    expect(sql).toMatch(
      /REVOKE EXECUTE ON FUNCTION public\.provision_organization_from_invite\([\s\S]*?\) FROM PUBLIC, anon, authenticated/,
    );
    expect(sql).toMatch(
      /GRANT EXECUTE ON FUNCTION public\.provision_organization_from_invite\([\s\S]*?\) TO service_role/,
    );
    expect(sql).toMatch(
      /REVOKE EXECUTE ON FUNCTION public\.accept_member_invite\(TEXT, UUID\) FROM PUBLIC, anon, authenticated/,
    );
    expect(sql).toMatch(
      /GRANT EXECUTE ON FUNCTION public\.accept_member_invite\(TEXT, UUID\) TO service_role/,
    );
    expect(sql).toMatch(/current_user IN \('service_role', 'supabase_admin'\)/);
  });
});
