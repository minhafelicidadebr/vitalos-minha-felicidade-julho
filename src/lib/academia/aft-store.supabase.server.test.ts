// Store do banco sobre um cliente falso que implementa as RPCs com o motor (mesmo contrato da migration).
import { describe, expect, test } from "bun:test";
import {
  emptyAftState,
  planCommand,
  type Actor,
  type AftPolicy,
} from "@/engine/academia/aft-curation";
import {
  commitFromRpcArgs,
  createMemoryAftStore,
  createSupabaseAftStore,
  readAftLicense,
  snapshotFromState,
  type AftCommitArgs,
  type AftRpcClient,
} from "./aft-store.server";

const T0 = Date.UTC(2026, 11, 14, 12);
const policy: AftPolicy = {
  distributorRoles: new Set(["RH_ADMIN"]),
  authorRoles: new Set(),
  reviewerRoles: new Set(),
};
const IFT: Actor = { kind: "origin", userId: "u-ift" };
const EDITION = {
  id: "aft-radar-v1",
  activityRef: "ciencia:radar-atencao",
  version: 1,
  digest: "sha-1",
  format: "text" as const,
  title: "Radar",
  summary: "s",
  assets: [],
  editorial: { notes: "n" },
};

function fakeDb() {
  const core = createMemoryAftStore();
  const calls: string[] = [];
  const client: AftRpcClient = {
    async rpc(fn, args) {
      calls.push(fn);
      const wire = <T>(x: T): T => JSON.parse(JSON.stringify(x));
      if (fn === "aft_read")
        return {
          data: wire(
            snapshotFromState(await core.read({ orgId: (args.p_org as string) ?? undefined })),
          ),
          error: null,
        };
      if (fn === "aft_find_request")
        return {
          data: wire(
            await core.findRequest(args.p_actor_key as string, args.p_request_id as string),
          ),
          error: null,
        };
      if (fn === "aft_commit")
        return {
          data: wire(await core.commit(commitFromRpcArgs(wire(args) as unknown as AftCommitArgs))),
          error: null,
        };
      return { data: null, error: { message: "unknown" } };
    },
  };
  return { client, calls };
}

describe("createSupabaseAftStore", () => {
  test("lê, grava e relê pelas RPCs", async () => {
    const db = fakeDb();
    const store = createSupabaseAftStore(db.client);
    const plan = planCommand(
      await store.read({}),
      policy,
      IFT,
      {
        requestId: "00000000-0000-4000-8000-000000000001",
        expectedRevision: 0,
        command: { op: "register_aft", edition: EDITION },
      },
      { now: T0, capabilityEnabled: true, aftLicensed: false },
    );
    if (plan.kind !== "commit") throw new Error("plano inesperado");
    expect(await store.commit(plan.commit)).toMatchObject({ ok: true, revision: 1 });
    expect((await store.read({ orgId: "org-alfa" })).editions[EDITION.id]?.title).toBe("Radar");
    expect(await store.findRequest(plan.commit.actorKey, plan.commit.requestId)).toMatchObject({
      result: { ok: true },
    });
    expect(db.calls).toEqual(["aft_read", "aft_commit", "aft_read", "aft_find_request"]);
  });

  test("erro ou resposta fora do formato vira exceção (indisponível), nunca estado vazio", async () => {
    const broken: AftRpcClient = { rpc: async () => ({ data: null, error: { message: "down" } }) };
    await expect(createSupabaseAftStore(broken).read({})).rejects.toThrow();
    const weird: AftRpcClient = { rpc: async () => ({ data: { ok: "sim" }, error: null }) };
    const plan = planCommand(
      emptyAftState(),
      policy,
      IFT,
      { requestId: "r", expectedRevision: 0, command: { op: "register_aft", edition: EDITION } },
      { now: T0, capabilityEnabled: true, aftLicensed: false },
    );
    if (plan.kind !== "commit") throw new Error("plano inesperado");
    await expect(createSupabaseAftStore(weird).commit(plan.commit)).rejects.toThrow();
    const noRows: AftRpcClient = { rpc: async () => ({ data: null, error: null }) };
    await expect(createSupabaseAftStore(noRows).read({})).rejects.toThrow();
    expect(await createSupabaseAftStore(noRows).findRequest("k", "r")).toBeNull();
  });
});

describe("readAftLicense", () => {
  test("habilitada, ausente, desabilitada e falha são estados distintos", async () => {
    expect(await readAftLicense("o", async () => ({ data: { enabled: true }, error: null }))).toBe(
      "licensed",
    );
    expect(await readAftLicense("o", async () => ({ data: null, error: null }))).toBe("unlicensed");
    expect(await readAftLicense("o", async () => ({ data: { enabled: false }, error: null }))).toBe(
      "unlicensed",
    );
    expect(await readAftLicense("o", async () => ({ data: null, error: { message: "x" } }))).toBe(
      "unavailable",
    );
    expect(
      await readAftLicense("o", async () => {
        throw new Error("rede");
      }),
    ).toBe("unavailable");
  });
});
