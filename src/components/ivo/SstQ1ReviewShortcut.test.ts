import { describe, expect, test } from "bun:test";
import { showsSstQ1Shortcut } from "./SstQ1ReviewShortcut";
import type { OrgSessionState } from "@/app/identity/real-org-session";
import { ENTERPRISE_LOGIN_HOME } from "@/lib/auth/auth-recovery";

const org = (role: string, orgPackId = "enterprise"): OrgSessionState => ({
  loading: false,
  status: "ready",
  org: { userId: "u", orgId: "o", orgName: "n", orgPlan: "p", orgPackId, role, displayName: null },
});

describe("atalho do SST para a revisão do Q1", () => {
  test("aparece só para o SST do vínculo empresarial", () => {
    expect(showsSstQ1Shortcut(org("SST_PROFISSIONAL"))).toBe(true);
    for (const role of ["RH_ADMIN", "COLABORADOR", "LIDER_EQUIPE", "CIPA_MEMBRO", "C_LEVEL"]) {
      expect(showsSstQ1Shortcut(org(role))).toBe(false);
    }
    expect(showsSstQ1Shortcut(org("SST_PROFISSIONAL", "escola"))).toBe(false);
  });
  test("nada aparece enquanto carrega ou sem vínculo", () => {
    expect(showsSstQ1Shortcut({ loading: true, org: null })).toBe(false);
    expect(showsSstQ1Shortcut({ loading: false, org: null })).toBe(false);
  });
  test("a casa do SST usada no Voltar é /sst", () => {
    expect(ENTERPRISE_LOGIN_HOME.SST_PROFISSIONAL).toBe("/sst");
  });
});
