import { describe, expect, test } from "bun:test";
import { createWaveWithAdmin } from "./db-adapter";

interface RpcCall {
  fn: string;
  args: Record<string, unknown>;
}

const QUOTA = { expectedPlan: "pilot", maxWavesPerMonth: 1, monthStart: "2026-12-01T03:00:00.000Z" };

/**
 * Simula create_wave_with_invites: mesma chave de pedido devolve a mesma onda e
 * os mesmos convites. A prova real da transação, da cota e da concorrência
 * está em scripts/verify-wave-creation-rpc.ps1 (PostgreSQL descartável).
 */
function fakeAdmin(waveId = "wave-sector", failure?: { error?: string; reason?: string }) {
  const calls: RpcCall[] = [];
  const created = new Map<string, { wave_id: string; invites: unknown[] }>();
  const admin = {
    async rpc(fn: string, args: Record<string, unknown>) {
      calls.push({ fn, args });
      if (failure?.error) return { data: null, error: { message: failure.error } };
      if (failure?.reason) return { data: { ok: false, reason: failure.reason }, error: null };
      const key = String(args.p_request_id);
      const existing = created.get(key);
      if (existing) return { data: { ok: true, replayed: true, ...existing }, error: null };
      const rows = Number(args.p_invite_rows);
      const emails = (args.p_emails as (string | null)[] | null) ?? [];
      const row = {
        wave_id: waveId,
        invites: Array.from({ length: rows }, (_, i) => ({
          token: `${waveId}-token-${i + 1}`,
          email: emails[i] ?? null,
          emailed_at: null,
        })),
      };
      created.set(key, row);
      return { data: { ok: true, replayed: false, ...row }, error: null };
    },
  };
  return { admin, calls };
}

describe("createWaveWithAdmin — onda e convites na mesma transação", () => {
  test("FIB-T setorial: conta convidados sem gerar links individuais e leva a versão do manifesto", async () => {
    const { admin, calls } = fakeAdmin();
    const result = await createWaveWithAdmin(
      { orgId: "org-a", instrument: "FIB_T", label: "Piloto ISG", inviteCount: 30, distributionMode: "sector", requestId: "req-1" },
      admin,
      QUOTA,
    );

    expect(result).toEqual({
      waveId: "wave-sector",
      replayed: false,
      inviteTokens: [],
      inviteLinks: [],
      inviteEmails: [],
      inviteEmailedAt: [],
    });
    expect(calls).toEqual([
      {
        fn: "create_wave_with_invites",
        args: {
          p_org_id: "org-a",
          p_request_id: "req-1",
          p_instrument: "FIB_T",
          // Sem ela o leitor protegido devolve methodology_error.
          p_instrument_version: "1.0.0",
          p_label: "Piloto ISG",
          p_closes_at: null,
          p_invited_count: 30,
          p_invite_rows: 0,
          p_emails: null,
          p_month_start: QUOTA.monthStart,
          p_max_waves_month: 1,
          p_expected_plan: "pilot",
        },
      },
    ]);
  });

  const cases = [
    { instrument: "PERMA", orgId: "org-alfa", waveId: "wave-q3-alfa" },
    { instrument: "VIA_T", orgId: "org-beta", waveId: "wave-q4-beta" },
  ] as const;

  for (const { instrument, orgId, waveId } of cases) {
    test(`${instrument}: convites individuais vêm da mesma resposta da onda`, async () => {
      const { admin, calls } = fakeAdmin(waveId);
      const result = await createWaveWithAdmin({ orgId, instrument, inviteCount: 2, requestId: "req-2" }, admin, QUOTA);

      expect(calls[0]?.args).toEqual(
        expect.objectContaining({ p_org_id: orgId, p_instrument: instrument, p_instrument_version: null, p_invite_rows: 2 }),
      );
      expect(result).toEqual({
        waveId,
        replayed: false,
        inviteTokens: [`${waveId}-token-1`, `${waveId}-token-2`],
        inviteLinks: [
          expect.stringMatching(new RegExp(`/convite/${waveId}-token-1$`)),
          expect.stringMatching(new RegExp(`/convite/${waveId}-token-2$`)),
        ],
        inviteEmails: [null, null],
        inviteEmailedAt: [null, null],
      });
    });

    test(`${instrument}: repetir o mesmo pedido devolve a mesma onda e os mesmos links`, async () => {
      const { admin } = fakeAdmin(waveId);
      const first = await createWaveWithAdmin({ orgId, instrument, inviteCount: 2, requestId: "req-3" }, admin, QUOTA);
      const again = await createWaveWithAdmin({ orgId, instrument, inviteCount: 2, requestId: "req-3" }, admin, QUOTA);
      expect("error" in again).toBe(false);
      if ("error" in first || "error" in again) return;
      expect(again.replayed).toBe(true);
      expect(again.waveId).toBe(first.waveId);
      expect(again.inviteTokens).toEqual(first.inviteTokens);
    });

    test(`${instrument}: resposta não confirmada orienta nova tentativa sem prometer onda`, async () => {
      const { admin } = fakeAdmin(waveId, { error: "fetch failed" });
      const result = await createWaveWithAdmin({ orgId, instrument, inviteCount: 2, requestId: "req-4" }, admin, QUOTA);
      expect(result).toEqual({ reason: "not_confirmed", error: expect.stringContaining("não cria uma onda duplicada") });
    });
  }

  test("e-mails seguem na ordem dos convites e vazios não viram endereço", async () => {
    const { admin, calls } = fakeAdmin("wave-mail");
    const result = await createWaveWithAdmin(
      { orgId: "org-a", instrument: "COPSOQ", inviteCount: 2, emails: ["a@example.test", "b@example.test"], requestId: "req-5" },
      admin,
      QUOTA,
    );
    expect(calls[0]?.args.p_emails).toEqual(["a@example.test", "b@example.test"]);
    expect("error" in result ? [] : result.inviteEmails).toEqual(["a@example.test", "b@example.test"]);
  });

  for (const reason of ["wave_quota_exceeded", "plan_changed", "request_conflict", "invalid_input", "org_not_found"] as const) {
    test(`recusa ${reason} da RPC vira mensagem própria, sem onda`, async () => {
      const { admin } = fakeAdmin("wave-x", { reason });
      const result = await createWaveWithAdmin({ orgId: "org-a", instrument: "COPSOQ", inviteCount: 5, requestId: "r" }, admin, QUOTA);
      expect(result).toEqual({ reason, error: expect.any(String) });
    });
  }
});
