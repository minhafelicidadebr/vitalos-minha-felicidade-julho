// Licença AFT pelo painel de módulos: a plataforma concede e retira; o RH não; o instrumento de
// medição nunca vira "AFT"; sem a migration, o pedido falha fechado com mensagem própria.
import { describe, expect, test } from "bun:test";
import { changeModule, moduleForInstrument } from "./module-access.server";
import {
  MODULE_LABELS,
  MODULE_MESSAGES,
  PANEL_MODULES,
  licenseModuleSchema,
  moduleSchema,
  moduleSchemas,
} from "./module-contract";

const ORG = "11111111-1111-4111-8111-111111111111";
const REQ = "22222222-2222-4222-8222-222222222222";
const input = (over: Record<string, unknown> = {}) => ({
  accessToken: "session-plataforma",
  organizationId: ORG,
  module: "AFT" as const,
  enabled: true,
  expectedRevision: 0,
  requestId: REQ,
  ...over,
});
const admin = async () => ({
  authorized: true as const,
  userId: "admin-1",
  email: "plataforma@exemplo.test",
});

// Cliente mínimo no formato do supabase-js: guarda o que foi inserido em org_module_changes.
function fakeClient(insertError: { code?: string; message: string } | null = null) {
  const inserted: Record<string, unknown>[] = [];
  const client = {
    from: (table: string) => {
      expect(table).toBe("org_module_changes");
      const filter = {
        eq: () => filter,
        maybeSingle: async () => ({ data: null, error: null }),
      };
      return {
        select: () => filter,
        insert: async (row: Record<string, unknown>) => {
          if (!insertError) inserted.push(row);
          return { error: insertError };
        },
      };
    },
  };
  return { inserted, client: async () => client };
}

describe("Licença AFT no painel de módulos", () => {
  test("o painel lista AFT com rótulo próprio; o contrato de mudança aceita AFT", () => {
    expect(PANEL_MODULES).toEqual(["Q1", "Q2", "AFT"]);
    expect(MODULE_LABELS.AFT).toContain("Academia Felicidade para Todos");
    expect(moduleSchemas.change.safeParse(input()).success).toBe(true);
    expect(moduleSchemas.change.safeParse(input({ module: "aft" })).success).toBe(false);
    expect(licenseModuleSchema.safeParse("AFT").success).toBe(true);
  });

  test("AFT não é instrumento: não entra no esquema de medição nem nos gates de onda", () => {
    expect(moduleSchema.safeParse("AFT").success).toBe(false);
    for (const instrument of ["AFT", "aft", "ACADEMIA"])
      expect(moduleForInstrument(instrument)).toBe(null);
  });

  test("a plataforma concede a licença: o pedido vai para org_module_changes com module = AFT", async () => {
    const db = fakeClient();
    const result = await changeModule(input(), { verify: admin, client: db.client });
    expect(result.ok).toBe(true);
    expect(db.inserted).toEqual([
      {
        actor_id: "admin-1",
        request_id: REQ,
        org_id: ORG,
        module: "AFT",
        enabled: true,
        expected_revision: 0,
      },
    ]);
  });

  test("quem não é da plataforma não concede, e nada é gravado", async () => {
    const db = fakeClient();
    const denied = async () => ({ authorized: false as const });
    const result = await changeModule(input(), { verify: denied as never, client: db.client });
    expect(result).toEqual({ ok: false, error: MODULE_MESSAGES.forbidden });
    expect(db.inserted).toHaveLength(0);
  });

  test("sem a migration, o CHECK recusa AFT e a resposta diz isso, sem fingir sucesso", async () => {
    const db = fakeClient({
      code: "23514",
      message: 'new row violates check constraint "org_module_changes_module_check"',
    });
    const result = await changeModule(input(), { verify: admin, client: db.client });
    expect(result).toEqual({ ok: false, error: MODULE_MESSAGES.aft_pending });
  });

  test("conflito de revisão continua com a mensagem de sempre; Q1/Q2 não recebem a mensagem da AFT", async () => {
    const conflict = fakeClient({ message: "module_revision_conflict" });
    expect(await changeModule(input(), { verify: admin, client: conflict.client })).toEqual({
      ok: false,
      error: MODULE_MESSAGES.revision_conflict,
    });
    const check = fakeClient({ code: "23514", message: "check constraint" });
    expect(
      await changeModule(input({ module: "Q2" }) as never, { verify: admin, client: check.client }),
    ).toEqual({ ok: false, error: MODULE_MESSAGES.unavailable });
  });
});
