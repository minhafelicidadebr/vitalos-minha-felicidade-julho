// Contrato de identidade do aceite de convite no servidor. O RPC accept_member_invite roda como
// service_role e confia em p_user_id; portanto o servidor só pode entregar a ele o userId resolvido da
// SESSÃO. Estes testes travam isso (a parte SQL é tratada à parte, por autorização).
import { describe, expect, test } from "bun:test";
import {
  acceptInviteForSession,
  acceptSchema,
  type AcceptInviteDeps,
} from "./member-invite.functions";

function harness(sessions: Record<string, string>) {
  const calls: Array<{ token: string; userId: string }> = [];
  const deps: AcceptInviteDeps = {
    async resolveIdentity(accessToken) {
      const userId = sessions[accessToken];
      return userId ? { ok: true, userId } : { ok: false, reason: "invalid_session" };
    },
    async accept(token, userId) {
      calls.push({ token, userId });
      return { orgId: "org-a", role: "COLABORADOR" };
    },
  };
  return { deps, calls };
}

describe("aceite de convite — identidade vem da sessão", () => {
  test("o RPC recebe o userId da sessão, mesmo com userId/papel/organização adulterados no payload", async () => {
    const { deps, calls } = harness({
      "tok-vitima-0000": "user-vitima",
      "tok-atacante-0": "user-atacante",
    });
    const tampered = acceptSchema.parse({
      accessToken: "tok-atacante-0",
      token: "convite-secreto",
      userId: "user-vitima",
      p_user_id: "user-vitima",
      orgId: "org-b",
      role: "RH_ADMIN",
    });
    expect(Object.keys(tampered).sort()).toEqual(["accessToken", "token"]);
    const r = await acceptInviteForSession(tampered, deps);
    expect(r).toEqual({ ok: true, orgId: "org-a", role: "COLABORADOR" });
    expect(calls).toEqual([{ token: "convite-secreto", userId: "user-atacante" }]);
  });

  test("sessão inválida ou forjada: o RPC nem é chamado", async () => {
    const { deps, calls } = harness({});
    const r = await acceptInviteForSession(
      { accessToken: "tok-forjado-00", token: "convite-secreto" },
      deps,
    );
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("Sessão inválida");
    expect(calls).toEqual([]);
  });

  test("erro do RPC (ex.: e-mail diferente) chega ao cliente sem criar vínculo", async () => {
    const { deps } = harness({ "tok-a-000000": "user-a" });
    const failing: AcceptInviteDeps = {
      ...deps,
      accept: async () => ({ error: "Este convite foi enviado para outro e-mail." }),
    };
    expect(
      await acceptInviteForSession({ accessToken: "tok-a-000000", token: "t" }, failing),
    ).toEqual({
      ok: false,
      error: "Este convite foi enviado para outro e-mail.",
    });
  });
});
