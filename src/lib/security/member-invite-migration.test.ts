// Guarda: uma migration que redefine accept_member_invite (CREATE OR REPLACE) não pode copiar um
// corpo antigo e desfazer o fechamento de identidade já aplicado em produção
// (20260828121000 / 20260901120000). Achado de 28/11/2026 na revisão da migration de revogação.
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DIR = join(import.meta.dir, "..", "..", "..", "supabase", "migrations");
const files = readdirSync(DIR).filter((f) => f.endsWith(".sql")).sort();
const read = (f: string) => readFileSync(join(DIR, f), "utf8").replace(/\r\n/g, "\n");

function functionBody(sql: string, name: string): string | null {
  const m = new RegExp(`CREATE OR REPLACE FUNCTION public\\.${name}\\([\\s\\S]*?\\n\\$\\$;`, "i").exec(sql);
  return m ? m[0] : null;
}

describe("migrations que redefinem accept_member_invite", () => {
  const redefining = files.filter((f) => f > "20260828121000_definer_surface_and_execute_grants.sql" && functionBody(read(f), "accept_member_invite"));

  test("toda redefinição posterior ao endurecimento mantém o fechamento de identidade", () => {
    expect(redefining.length).toBeGreaterThan(0);
    for (const f of redefining) {
      const body = functionBody(read(f), "accept_member_invite")!;
      expect(body, f).toContain("identity_mismatch");
      expect(body, f).toContain("'unauthenticated'");
      expect(body, f).toContain("auth.role() = 'service_role'");
      expect(body, f).toMatch(/SECURITY DEFINER SET search_path = public/);
    }
  });

  test("a migration de revogação é a última definição e recusa convite cancelado", () => {
    const last = redefining[redefining.length - 1]!;
    expect(last).toBe("20261128120000_member_invite_revoke_reissue.sql");
    const body = functionBody(read(last), "accept_member_invite")!;
    expect(body).toContain("revoked_at IS NOT NULL");
    expect(body).toContain("'revoked'");
  });

  test("reserve_member_invite só ignora revogados: mesma proteção de plano e assento", () => {
    const body = functionBody(read("20261128120000_member_invite_revoke_reissue.sql"), "reserve_member_invite")!;
    expect(body).toContain("revoked_at IS NULL");
    expect(body).toContain("pg_advisory_xact_lock");
    expect(body).toContain("plan_changed");
    expect(body).toContain("seat_quota_exceeded");
  });
});
