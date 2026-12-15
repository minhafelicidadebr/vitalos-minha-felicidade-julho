import { describe, expect, test } from "bun:test";
import { createWaveWithAdmin } from "./db-adapter";

interface InsertCall {
  table: string;
  payload: unknown;
}

function fakeAdmin(waveId = "wave-sector", inviteError?: string) {
  const inserts: InsertCall[] = [];
  const admin = {
    from(table: string) {
      return {
        insert(payload: unknown) {
          inserts.push({ table, payload });
          return {
            select() {
              if (table === "waves") {
                return {
                  single: async () => ({ data: { id: waveId }, error: null }),
                };
              }
              if (inviteError) {
                return Promise.resolve({ data: null, error: { message: inviteError } });
              }
              const rows = Array.isArray(payload)
                ? payload.map((_, index) => ({ token: `${waveId}-token-${index + 1}` }))
                : [];
              return Promise.resolve({ data: rows, error: null });
            },
          };
        },
      };
    },
  };
  return { admin, inserts };
}

describe("createWaveWithAdmin sector distribution", () => {
  test("creates the FIB-T campaign target without individual invitations", async () => {
    const { admin, inserts } = fakeAdmin();
    const result = await createWaveWithAdmin(
      {
        orgId: "org-a",
        instrument: "FIB_T",
        label: "Piloto ISG",
        inviteCount: 30,
        distributionMode: "sector",
      },
      admin,
    );

    expect(result).toEqual({
      waveId: "wave-sector",
      inviteTokens: [],
      inviteLinks: [],
      inviteEmails: [],
    });
    expect(inserts).toHaveLength(1);
    expect(inserts[0]).toEqual({
      table: "waves",
      payload: {
        org_id: "org-a",
        instrument: "FIB_T",
        label: "Piloto ISG",
        status: "collecting",
        invited_count: 30,
        closes_at: null,
        // A onda FIB-T nasce com a versão do manifesto — sem ela o leitor
        // protegido devolve methodology_error.
        instrument_version: "1.0.0",
      },
    });
  });

  test("preserves individual invitation generation for existing instruments", async () => {
    const { admin, inserts } = fakeAdmin();
    const result = await createWaveWithAdmin(
      {
        orgId: "org-a",
        instrument: "COPSOQ",
        inviteCount: 5,
        distributionMode: "individual",
      },
      admin,
    );

    expect("error" in result).toBe(false);
    if (!("error" in result)) {
      expect(result.inviteTokens).toHaveLength(5);
    }
    expect(inserts.map((call) => call.table)).toEqual(["waves", "wave_invites"]);
  });

  const cases = [
    { instrument: "PERMA", orgId: "org-alfa", waveId: "wave-q3-alfa" },
    { instrument: "VIA_T", orgId: "org-beta", waveId: "wave-q4-beta" },
  ] as const;

  for (const { instrument, orgId, waveId } of cases) {
    test(`${instrument}: vincula os convites individuais à onda da organização solicitada`, async () => {
      const { admin, inserts } = fakeAdmin(waveId);
      const result = await createWaveWithAdmin(
        { orgId, instrument, inviteCount: 2, distributionMode: "individual" },
        admin,
      );

      expect(inserts).toEqual([
        { table: "waves", payload: expect.objectContaining({ org_id: orgId, instrument }) },
        { table: "wave_invites", payload: [{ wave_id: waveId }, { wave_id: waveId }] },
      ]);
      expect(result).toEqual({
        waveId,
        inviteTokens: [`${waveId}-token-1`, `${waveId}-token-2`],
        inviteLinks: [
          expect.stringMatching(new RegExp(`/convite/${waveId}-token-1$`)),
          expect.stringMatching(new RegExp(`/convite/${waveId}-token-2$`)),
        ],
        inviteEmails: [null, null],
      });
    });

    test(`${instrument}: falha ao inserir convites depois de criar a onda retorna erro sem links`, async () => {
      const error = "falha simulada ao gravar convites";
      const { admin, inserts } = fakeAdmin(waveId, error);
      const result = await createWaveWithAdmin({ orgId, instrument, inviteCount: 2 }, admin);

      expect(result).toEqual({
        waveId,
        error: expect.stringContaining("Confira a onda na lista"),
      });
      expect(inserts.map(({ table }) => table)).toEqual(["waves", "wave_invites"]);
    });
  }
});
