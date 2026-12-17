// Contrato do servidor para revogar/reenviar convite (recorte 0.2). O fake de RPC
// modela a SEMÂNTICA da migration 20261128120000 (org_id no filtro, assento líquido
// zero no reenvio, revogado não reserva nem aceita). A prova real de atomicidade e
// de privilégios é no Postgres local descartável — migration ainda NÃO aplicada.
import { beforeEach, describe, expect, mock, test } from "bun:test";

type Inv = { token: string; org_id: string; email: string; role: string; used_at: string | null; revoked_at: string | null };
let invites: Inv[] = [];
let seq = 0;
let columnMissing = false;
const ADMIN_ROLES = ["RH_ADMIN"];

function pendingAdmin(org: string, except?: string) {
  return invites.filter((i) => i.org_id === org && ADMIN_ROLES.includes(i.role) && !i.used_at && !i.revoked_at && i.token !== except).length;
}

const fakeAdmin = {
  from: (table: string) =>
    table === "member_invites"
      ? {
          select: (cols: string) => ({
            eq: (_c: string, token: string) => ({
              maybeSingle: async () => {
                if (columnMissing && cols.includes("revoked_at")) return { data: null, error: { message: "column revoked_at does not exist" } };
                const inv = invites.find((i) => i.token === token);
                return {
                  data: inv
                    ? { email: inv.email, role: inv.role, used_at: inv.used_at, expires_at: null, revoked_at: inv.revoked_at, organizations: { name: "Org", pack_id: "enterprise" } }
                    : null,
                };
              },
            }),
          }),
        }
      : { select: () => ({ eq: () => ({ single: async () => ({ data: { plan: "pilot" } }) }) }) },
  rpc: async (name: string, a: Record<string, unknown>) => {
    const orgId = a.p_org_id as string;
    const inv = invites.find((i) => i.token === a.p_token && i.org_id === orgId);
    if (name === "accept_member_invite") {
      const t = invites.find((i) => i.token === a.p_invite_token);
      const error = !t ? "invalid_token" : t.used_at ? "already_used" : t.revoked_at ? "revoked" : null;
      return { data: [{ org_id: error ? null : t!.org_id, role: error ? null : t!.role, error }], error: null };
    }
    if (name === "revoke_member_invite") {
      if (!inv) return { data: { ok: false, reason: "not_found" }, error: null };
      if (inv.used_at) return { data: { ok: false, reason: "already_used" }, error: null };
      inv.revoked_at ??= "now";
      return { data: { ok: true }, error: null };
    }
    if (name === "reissue_member_invite") {
      if (!inv) return { data: { ok: false, reason: "not_found" }, error: null };
      if (inv.used_at) return { data: { ok: false, reason: "already_used" }, error: null };
      const limit = a.p_max_admin_seats as number | null;
      if (ADMIN_ROLES.includes(inv.role) && limit !== null && pendingAdmin(orgId, inv.token) >= limit) {
        return { data: { ok: false, reason: "seat_quota_exceeded" }, error: null };
      }
      inv.revoked_at ??= "now";
      const novo: Inv = { token: `novo-${++seq}`, org_id: orgId, email: inv.email, role: inv.role, used_at: null, revoked_at: null };
      invites.push(novo);
      return { data: { ok: true, invite: { ...novo, expires_at: null, created_at: "2026-11-28T00:00:00Z" } }, error: null };
    }
    throw new Error(`rpc inesperada: ${name}`);
  },
};
mock.module("@/integrations/supabase/client.server", () => ({ supabaseAdmin: fakeAdmin }));

const { revokeMemberInvite, reissueMemberInvite, resolveMemberInvite, acceptMemberInvite } = await import("./member-invite.server");

beforeEach(() => {
  seq = 0;
  columnMissing = false;
  invites = [
    { token: "a-pend", org_id: "org-a", email: "x@a.com", role: "RH_ADMIN", used_at: null, revoked_at: null },
    { token: "a-used", org_id: "org-a", email: "y@a.com", role: "COLABORADOR", used_at: "t", revoked_at: null },
    { token: "b-pend", org_id: "org-b", email: "z@b.com", role: "RH_ADMIN", used_at: null, revoked_at: null },
  ];
});

describe("revokeMemberInvite", () => {
  test("revoga convite pendente da própria org e libera o assento", async () => {
    expect(pendingAdmin("org-a")).toBe(1);
    expect(await revokeMemberInvite("org-a", "u1", "a-pend")).toEqual({ ok: true });
    expect(pendingAdmin("org-a")).toBe(0);
  });
  test("token de OUTRA organização: not_found, nada muda", async () => {
    const r = await revokeMemberInvite("org-a", "u1", "b-pend");
    expect(r).toEqual({ error: "Convite não encontrado." });
    expect(invites.find((i) => i.token === "b-pend")!.revoked_at).toBeNull();
  });
  test("convite já aceito não é revogado", async () => {
    expect("error" in (await revokeMemberInvite("org-a", "u1", "a-used"))).toBe(true);
  });
  test("idempotente", async () => {
    await revokeMemberInvite("org-a", "u1", "a-pend");
    expect(await revokeMemberInvite("org-a", "u1", "a-pend")).toEqual({ ok: true });
  });
});

describe("reissueMemberInvite", () => {
  test("invalida o anterior e emite novo com o mesmo e-mail/papel, sem ocupar dois assentos", async () => {
    const r = await reissueMemberInvite("org-a", "u1", "a-pend");
    expect("error" in r).toBe(false);
    if ("error" in r) return;
    expect(r.email).toBe("x@a.com");
    expect(r.token).not.toBe("a-pend");
    expect(invites.find((i) => i.token === "a-pend")!.revoked_at).not.toBeNull();
    expect(pendingAdmin("org-a")).toBe(1);
  });
  test("token de outra organização: recusa e não emite", async () => {
    const r = await reissueMemberInvite("org-a", "u1", "b-pend");
    expect("error" in r).toBe(true);
    expect(invites.length).toBe(3);
  });
  test("convite já aceito: recusa", async () => {
    expect("error" in (await reissueMemberInvite("org-a", "u1", "a-used"))).toBe(true);
  });
});

describe("convite cancelado na tela pública de aceite", () => {
  test("resolver: cancelado vem como motivo próprio, não como inválido", async () => {
    await revokeMemberInvite("org-a", "u1", "a-pend");
    expect(await resolveMemberInvite("a-pend")).toEqual({ valid: false, reason: "revoked" });
    expect(await resolveMemberInvite("b-pend")).toMatchObject({ valid: true });
    expect(await resolveMemberInvite("nao-existe")).toEqual({ valid: false, reason: "invalid_token" });
  });
  test("aceitar convite cancelado devolve mensagem humana e nenhum vínculo", async () => {
    await revokeMemberInvite("org-a", "u1", "a-pend");
    expect(await acceptMemberInvite("a-pend", "user-9")).toEqual({
      error: "Este convite foi cancelado pelo administrador. Peça um novo link.",
    });
  });
  test("após reenviar, o link antigo segue cancelado e o novo resolve como válido", async () => {
    const r = await reissueMemberInvite("org-a", "u1", "a-pend");
    if ("error" in r) throw new Error("reenvio deveria funcionar");
    expect(await resolveMemberInvite("a-pend")).toEqual({ valid: false, reason: "revoked" });
    expect(await resolveMemberInvite(r.token)).toMatchObject({ valid: true });
  });
});

describe("ordem de implantação: código antes da migration (sem a coluna revoked_at)", () => {
  test("a tela pública de aceite continua resolvendo convites válidos (não vira tudo \"inválido\")", async () => {
    columnMissing = true;
    expect(await resolveMemberInvite("b-pend")).toMatchObject({ valid: true });
    expect(await resolveMemberInvite("a-used")).toEqual({ valid: false, reason: "already_used" });
    expect(await resolveMemberInvite("nao-existe")).toEqual({ valid: false, reason: "invalid_token" });
  });
});
