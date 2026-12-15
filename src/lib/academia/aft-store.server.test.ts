// Contrato do armazenamento AFT: a mesma bateria roda contra o store em memória e contra um store
// que só conversa pelo formato das RPCs (snapshot e argumentos de aft_commit em JSON).
import { describe, expect, test } from "bun:test";
import {
  emptyAftState,
  planCommand,
  type Actor,
  type AftCommit,
  type AftPolicy,
  type AftState,
  type Command,
} from "@/engine/academia/aft-curation";
import {
  commitFromRpcArgs,
  commitToRpcArgs,
  createMemoryAftStore,
  snapshotFromState,
  stateFromSnapshot,
  type AftStore,
} from "./aft-store.server";

const H = 3_600_000;
const T0 = Date.UTC(2026, 11, 14, 12);
const policy: AftPolicy = {
  distributorRoles: new Set(["RH_ADMIN"]),
  authorRoles: new Set(["LIDER_EQUIPE"]),
  reviewerRoles: new Set(["SST_PROFISSIONAL"]),
};
const IFT: Actor = { kind: "origin", userId: "u-ift" };
const IFT2: Actor = { kind: "origin", userId: "u-ift-2" };
const RH_A: Actor = { kind: "member", userId: "u-rh-a", orgId: "org-alfa", role: "RH_ADMIN" };
const AUTHOR_A: Actor = {
  kind: "member",
  userId: "u-autor",
  orgId: "org-alfa",
  role: "LIDER_EQUIPE",
};
const SST_A: Actor = {
  kind: "member",
  userId: "u-sst",
  orgId: "org-alfa",
  role: "SST_PROFISSIONAL",
};

/** Banco simulado: só JSON das RPCs atravessa a fronteira. */
function createRpcShapedStore(): AftStore {
  const core = createMemoryAftStore();
  const wire = <T>(x: T): T => JSON.parse(JSON.stringify(x));
  return {
    read: async (scope) => stateFromSnapshot(wire(snapshotFromState(await core.read(scope)))),
    findRequest: async (k, r) => wire(await core.findRequest(k, r)),
    commit: async (c) => wire(await core.commit(commitFromRpcArgs(wire(commitToRpcArgs(c))))),
  };
}

const EDITION = {
  id: "aft-radar-v1",
  activityRef: "ciencia:radar",
  version: 1,
  digest: "sha-radar-1",
  format: "text" as const,
  title: "Radar de atenção",
  summary: "Compare intervalos.",
  assets: ["tabela"],
  editorial: { notes: "reservado", answerKey: "lotes de 5" },
};

async function exec(store: AftStore, actor: Actor, command: Command, requestId: string, now = T0) {
  const orgId = actor.kind === "member" ? actor.orgId : undefined;
  const state = await store.read({ orgId });
  const scope =
    command.op === "register_aft" ||
    ((command.op === "approve" || command.op === "suspend") &&
      state.editions[command.editionId]?.origin.kind === "aft")
      ? "catalog"
      : `org:${orgId ?? (state.editions[(command as { editionId: string }).editionId]?.origin as { orgId: string }).orgId}`;
  const plan = planCommand(
    state,
    policy,
    actor,
    { requestId, expectedRevision: state.revisions[scope] ?? 0, command },
    {
      now,
      capabilityEnabled: true,
      aftLicensed: orgId === "org-alfa",
    },
  );
  if (plan.kind !== "commit") throw new Error(JSON.stringify(plan.result));
  return { plan: plan.commit, result: await store.commit(plan.commit) };
}

for (const [name, make] of [
  ["memória", () => createMemoryAftStore()],
  ["formato das RPCs", createRpcShapedStore],
] as const) {
  describe(`AftStore · ${name}`, () => {
    async function seeded() {
      const store = make();
      await exec(store, IFT, { op: "register_aft", edition: EDITION }, "r1");
      await exec(
        store,
        IFT2,
        { op: "approve", editionId: EDITION.id, digest: EDITION.digest, through: T0 + 100 * H },
        "r2",
      );
      await exec(store, RH_A, { op: "select", editionId: EDITION.id }, "r3");
      const d = await exec(
        store,
        RH_A,
        {
          op: "distribute",
          editionId: EDITION.id,
          digest: EDITION.digest,
          roles: ["COLABORADOR"],
          from: T0,
          until: T0 + 10 * H,
        },
        "r4",
      );
      return { store, distributionId: (d.result as { id: string }).id };
    }

    test("grava e relê o ciclo completo sem perda", async () => {
      const { store, distributionId } = await seeded();
      const s = await store.read({ orgId: "org-alfa" });
      expect(s.revisions).toEqual({ catalog: 2, "org:org-alfa": 2 });
      expect(s.editions[EDITION.id]).toMatchObject({
        digest: EDITION.digest,
        origin: { kind: "aft" },
        authorId: "u-ift",
      });
      expect(s.events.map((e) => e.kind)).toEqual(["approve"]);
      expect(s.selections["org-alfa"]).toEqual([EDITION.id]);
      expect(s.distributions[0]).toMatchObject({
        id: distributionId,
        from: T0,
        until: T0 + 10 * H,
        roles: ["COLABORADOR"],
      });
      await exec(store, RH_A, { op: "withdraw", distributionId }, "r5", T0 + H);
      expect((await store.read({ orgId: "org-alfa" })).distributions[0]).toMatchObject({
        withdrawnAt: T0 + H,
        withdrawnBy: "u-rh-a",
      });
    });

    test("leitura por organização não traz material, seleção nem distribuição de outra", async () => {
      const { store } = await seeded();
      await exec(
        store,
        AUTHOR_A,
        { op: "submit_internal", edition: { ...EDITION, id: "alfa-priv", digest: "sha-priv" } },
        "p1",
      );
      const beta = await store.read({ orgId: "org-beta" });
      expect(Object.keys(beta.editions)).toEqual([EDITION.id]);
      expect(beta.distributions).toEqual([]);
      expect(beta.selections).toEqual({});
      expect(Object.keys(beta.revisions)).toEqual(["catalog"]);
      const origin = await store.read({});
      expect(Object.keys(origin.editions)).toEqual([EDITION.id]);
    });

    test("compare-and-swap: commit planejado sobre estado antigo é recusado sem efeito", async () => {
      const store = make();
      await exec(store, IFT, { op: "register_aft", edition: EDITION }, "r1");
      await exec(
        store,
        IFT2,
        { op: "approve", editionId: EDITION.id, digest: EDITION.digest, through: T0 + 100 * H },
        "r2",
      );
      const stale = await store.read({ orgId: "org-alfa" });
      await exec(store, RH_A, { op: "select", editionId: EDITION.id }, "r3");
      const plan = planCommand(
        stale,
        policy,
        { ...RH_A, userId: "u-rh-a2" },
        { requestId: "r9", expectedRevision: 0, command: { op: "select", editionId: EDITION.id } },
        { now: T0, capabilityEnabled: true, aftLicensed: true },
      );
      expect(plan.kind).toBe("commit");
      const r = await store.commit((plan as { commit: AftCommit }).commit);
      expect(r.ok ? "ok" : r.code).toBe("conflict");
      expect((await store.read({ orgId: "org-alfa" })).selections["org-alfa"]).toEqual([
        EDITION.id,
      ]);
    });

    test("guarda do catálogo: suspensão entre leitura e publicação derruba a publicação", async () => {
      const store = make();
      await exec(store, IFT, { op: "register_aft", edition: EDITION }, "r1");
      await exec(
        store,
        IFT2,
        { op: "approve", editionId: EDITION.id, digest: EDITION.digest, through: T0 + 100 * H },
        "r2",
      );
      await exec(store, RH_A, { op: "select", editionId: EDITION.id }, "r3");
      const before = await store.read({ orgId: "org-alfa" });
      await exec(store, IFT, { op: "suspend", editionId: EDITION.id, reason: "erro" }, "r4");
      const plan = planCommand(
        before,
        policy,
        RH_A,
        {
          requestId: "r5",
          expectedRevision: 1,
          command: {
            op: "distribute",
            editionId: EDITION.id,
            digest: EDITION.digest,
            roles: ["COLABORADOR"],
            from: T0,
            until: T0 + H,
          },
        },
        { now: T0, capabilityEnabled: true, aftLicensed: true },
      );
      const r = await store.commit((plan as { commit: AftCommit }).commit);
      expect(r.ok ? "ok" : r.code).toBe("conflict");
      expect((await store.read({ orgId: "org-alfa" })).distributions).toEqual([]);
    });

    test("idempotência: mesmo pedido devolve o resultado gravado; outro corpo conflita", async () => {
      const store = make();
      const first = await exec(store, IFT, { op: "register_aft", edition: EDITION }, "r1");
      expect(await store.commit(first.plan)).toEqual(first.result);
      expect(await store.findRequest(first.plan.actorKey, "r1")).toMatchObject({
        result: first.result,
      });
      const other = await store.commit({ ...first.plan, fingerprint: "outro" });
      expect(other.ok ? "ok" : other.code).toBe("conflict");
    });

    test("revisão interna: autor e revisor distintos atravessam o armazenamento", async () => {
      const store = make();
      await exec(
        store,
        AUTHOR_A,
        { op: "submit_internal", edition: { ...EDITION, id: "alfa-priv", digest: "sha-priv" } },
        "p1",
      );
      await exec(
        store,
        SST_A,
        { op: "approve", editionId: "alfa-priv", digest: "sha-priv", through: T0 + H },
        "p2",
      );
      const s = await store.read({ orgId: "org-alfa" });
      expect(s.editions["alfa-priv"].origin).toEqual({ kind: "org", orgId: "org-alfa" });
      expect(s.events[0]).toMatchObject({ kind: "approve", reviewerId: "u-sst", through: T0 + H });
    });
  });
}

test("codec: ida e volta preserva o estado e recusa horário inválido", () => {
  const s: AftState = emptyAftState();
  s.revisions.catalog = 3;
  s.editions[EDITION.id] = { ...EDITION, origin: { kind: "aft" }, authorId: "u" };
  s.events.push({ kind: "suspend", editionId: EDITION.id, actorId: "u2", at: T0, reason: "x" });
  expect(stateFromSnapshot(JSON.parse(JSON.stringify(snapshotFromState(s))))).toEqual(s);
  const bad = snapshotFromState(s);
  bad.events[0].at = "ontem";
  expect(() => stateFromSnapshot(bad)).toThrow();
});
