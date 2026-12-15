// Ensaio em Postgres descartável (rodar via scripts/aft53/ensaio-pg/run.sh, nunca contra banco compartilhado).
// Cópia da bateria de src/lib/academia/aft-store.server.test.ts com identificadores em UUID, porque o
// banco usa uuid, e o store real (createSupabaseAftStore) chamando as RPCs pelo psql do container.
// Fora de `bun test src` de propósito: precisa do container. Como o gate roda `bun test scripts`,
// a bateria só executa com AFT_PG_ENSAIO=1, que o run.sh define; sem ela, fica registrada como pulada.
import { describe as baseDescribe, expect, test } from "bun:test";

const describe = process.env.AFT_PG_ENSAIO === "1" ? baseDescribe : baseDescribe.skip;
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
  createSupabaseAftStore,
  snapshotFromState,
  stateFromSnapshot,
  type AftStore,
} from "@/lib/academia/aft-store.server";

const H = 3_600_000;
const T0 = Date.UTC(2026, 11, 14, 12);
const policy: AftPolicy = {
  distributorRoles: new Set(["RH_ADMIN"]),
  authorRoles: new Set(["LIDER_EQUIPE"]),
  reviewerRoles: new Set(["SST_PROFISSIONAL"]),
};
const IFT: Actor = { kind: "origin", userId: "10000000-0000-4000-8000-000000000001" };
const IFT2: Actor = { kind: "origin", userId: "10000000-0000-4000-8000-000000000002" };
const RH_A: Actor = { kind: "member", userId: "10000000-0000-4000-8000-000000000003", orgId: "a0000000-0000-4000-8000-00000000000a", role: "RH_ADMIN" };
const AUTHOR_A: Actor = {
  kind: "member",
  userId: "10000000-0000-4000-8000-000000000005",
  orgId: "a0000000-0000-4000-8000-00000000000a",
  role: "LIDER_EQUIPE",
};
const SST_A: Actor = {
  kind: "member",
  userId: "10000000-0000-4000-8000-000000000006",
  orgId: "a0000000-0000-4000-8000-00000000000a",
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


// ── Ensaio: RPCs reais num Postgres descartável (container sem rede). ──
const CONTAINER = "vitalos-aft-ensaio";
async function psql(sql: string): Promise<{ out: string; err: string; code: number }> {
  const p = Bun.spawn(["docker", "exec", "-i", CONTAINER, "psql", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-q", "-X", "-tA"], { stdin: "pipe", stdout: "pipe", stderr: "pipe" });
  p.stdin.write(sql); p.stdin.end();
  const [out, err, code] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
  return { out: out.trim(), err, code };
}
const lit = (v: unknown) => v === null || v === undefined ? "NULL" : "'" + (typeof v === "string" ? v : JSON.stringify(v)).replace(/'/g, "''") + "'";
export const RPC_LOG: string[] = [];
const pgClient = {
  async rpc(fn: string, args: Record<string, unknown>) {
    const call = Object.entries(args).map(([k, v]) => `${k} => ${lit(v)}`).join(", ");
    const r = await psql(`SET ROLE service_role; SELECT public.${fn}(${call});`);
    if (r.code !== 0) { console.error("RPCERR", fn, r.err.slice(0, 600)); return { data: null, error: { message: r.err } }; }
    return { data: r.out === "" ? null : JSON.parse(r.out), error: null };
  },
};
let ready: Promise<unknown> | null = null;
function makePg(): AftStore {
  ready = psql("TRUNCATE institutional.aft_requests, institutional.aft_scope_revisions, institutional.aft_distributions, institutional.aft_selections, institutional.aft_edition_events, institutional.aft_editions CASCADE;").then((r) => { if (r.code) throw new Error(r.err); });
  const s = createSupabaseAftStore(pgClient);
  const gate = <A extends unknown[], R>(f: (...a: A) => Promise<R>) => async (...a: A) => { await ready; return f(...a); };
  return { read: gate(s.read), findRequest: gate(s.findRequest), commit: gate(s.commit) };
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
      aftLicensed: orgId === "a0000000-0000-4000-8000-00000000000a",
    },
  );
  if (plan.kind !== "commit") throw new Error(JSON.stringify(plan.result));
  return { plan: plan.commit, result: await store.commit(plan.commit) };
}

for (const [name, make] of [
  ["postgres descartável", makePg],
] as const) {
  describe(`AftStore · ${name}`, () => {
    async function seeded() {
      const store = make();
      await exec(store, IFT, { op: "register_aft", edition: EDITION }, "f0000000-0000-4000-8000-000000000001");
      await exec(
        store,
        IFT2,
        { op: "approve", editionId: EDITION.id, digest: EDITION.digest, through: T0 + 100 * H },
        "f0000000-0000-4000-8000-000000000002",
      );
      await exec(store, RH_A, { op: "select", editionId: EDITION.id }, "f0000000-0000-4000-8000-000000000003");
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
        "f0000000-0000-4000-8000-000000000004",
      );
      return { store, distributionId: (d.result as { id: string }).id };
    }

    test("grava e relê o ciclo completo sem perda", async () => {
      const { store, distributionId } = await seeded();
      const s = await store.read({ orgId: "a0000000-0000-4000-8000-00000000000a" });
      expect(s.revisions).toEqual({ catalog: 2, "org:a0000000-0000-4000-8000-00000000000a": 2 });
      expect(s.editions[EDITION.id]).toMatchObject({
        digest: EDITION.digest,
        origin: { kind: "aft" },
        authorId: "10000000-0000-4000-8000-000000000001",
      });
      expect(s.events.map((e) => e.kind)).toEqual(["approve"]);
      expect(s.selections["a0000000-0000-4000-8000-00000000000a"]).toEqual([EDITION.id]);
      expect(s.distributions[0]).toMatchObject({
        id: distributionId,
        from: T0,
        until: T0 + 10 * H,
        roles: ["COLABORADOR"],
      });
      await exec(store, RH_A, { op: "withdraw", distributionId }, "f0000000-0000-4000-8000-000000000005", T0 + H);
      expect((await store.read({ orgId: "a0000000-0000-4000-8000-00000000000a" })).distributions[0]).toMatchObject({
        withdrawnAt: T0 + H,
        withdrawnBy: "10000000-0000-4000-8000-000000000003",
      });
    });

    test("leitura por organização não traz material, seleção nem distribuição de outra", async () => {
      const { store } = await seeded();
      await exec(
        store,
        AUTHOR_A,
        { op: "submit_internal", edition: { ...EDITION, id: "alfa-priv", digest: "sha-priv" } },
        "e0000000-0000-4000-8000-000000000001",
      );
      const beta = await store.read({ orgId: "b0000000-0000-4000-8000-00000000000b" });
      expect(Object.keys(beta.editions)).toEqual([EDITION.id]);
      expect(beta.distributions).toEqual([]);
      expect(beta.selections).toEqual({});
      expect(Object.keys(beta.revisions)).toEqual(["catalog"]);
      const origin = await store.read({});
      expect(Object.keys(origin.editions)).toEqual([EDITION.id]);
    });

    test("compare-and-swap: commit planejado sobre estado antigo é recusado sem efeito", async () => {
      const store = make();
      await exec(store, IFT, { op: "register_aft", edition: EDITION }, "f0000000-0000-4000-8000-000000000001");
      await exec(
        store,
        IFT2,
        { op: "approve", editionId: EDITION.id, digest: EDITION.digest, through: T0 + 100 * H },
        "f0000000-0000-4000-8000-000000000002",
      );
      const stale = await store.read({ orgId: "a0000000-0000-4000-8000-00000000000a" });
      await exec(store, RH_A, { op: "select", editionId: EDITION.id }, "f0000000-0000-4000-8000-000000000003");
      const plan = planCommand(
        stale,
        policy,
        { ...RH_A, userId: "10000000-0000-4000-8000-000000000004" },
        { requestId: "f0000000-0000-4000-8000-000000000009", expectedRevision: 0, command: { op: "select", editionId: EDITION.id } },
        { now: T0, capabilityEnabled: true, aftLicensed: true },
      );
      expect(plan.kind).toBe("commit");
      const r = await store.commit((plan as { commit: AftCommit }).commit);
      expect(r.ok ? "ok" : r.code).toBe("conflict");
      expect((await store.read({ orgId: "a0000000-0000-4000-8000-00000000000a" })).selections["a0000000-0000-4000-8000-00000000000a"]).toEqual([
        EDITION.id,
      ]);
    });

    test("guarda do catálogo: suspensão entre leitura e publicação derruba a publicação", async () => {
      const store = make();
      await exec(store, IFT, { op: "register_aft", edition: EDITION }, "f0000000-0000-4000-8000-000000000001");
      await exec(
        store,
        IFT2,
        { op: "approve", editionId: EDITION.id, digest: EDITION.digest, through: T0 + 100 * H },
        "f0000000-0000-4000-8000-000000000002",
      );
      await exec(store, RH_A, { op: "select", editionId: EDITION.id }, "f0000000-0000-4000-8000-000000000003");
      const before = await store.read({ orgId: "a0000000-0000-4000-8000-00000000000a" });
      await exec(store, IFT, { op: "suspend", editionId: EDITION.id, reason: "erro" }, "f0000000-0000-4000-8000-000000000004");
      const plan = planCommand(
        before,
        policy,
        RH_A,
        {
          requestId: "f0000000-0000-4000-8000-000000000005",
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
      expect((await store.read({ orgId: "a0000000-0000-4000-8000-00000000000a" })).distributions).toEqual([]);
    });

    test("idempotência: mesmo pedido devolve o resultado gravado; outro corpo conflita", async () => {
      const store = make();
      const first = await exec(store, IFT, { op: "register_aft", edition: EDITION }, "f0000000-0000-4000-8000-000000000001");
      expect(await store.commit(first.plan)).toEqual(first.result);
      expect(await store.findRequest(first.plan.actorKey, "f0000000-0000-4000-8000-000000000001")).toMatchObject({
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
        "e0000000-0000-4000-8000-000000000001",
      );
      await exec(
        store,
        SST_A,
        { op: "approve", editionId: "alfa-priv", digest: "sha-priv", through: T0 + H },
        "e0000000-0000-4000-8000-000000000002",
      );
      const s = await store.read({ orgId: "a0000000-0000-4000-8000-00000000000a" });
      expect(s.editions["alfa-priv"].origin).toEqual({ kind: "org", orgId: "a0000000-0000-4000-8000-00000000000a" });
      expect(s.events[0]).toMatchObject({ kind: "approve", reviewerId: "10000000-0000-4000-8000-000000000006", through: T0 + H });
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

describe("AftStore · postgres descartável · concorrência", () => {
  test("dois commits simultâneos sobre a mesma revisão: um grava, o outro conflita", async () => {
    const store = makePg();
    await exec(store, IFT, { op: "register_aft", edition: EDITION }, "c1000000-0000-4000-8000-000000000001");
    await exec(store, IFT2, { op: "approve", editionId: EDITION.id, digest: EDITION.digest, through: T0 + 100 * H }, "c1000000-0000-4000-8000-000000000002");
    const s = await store.read({ orgId: RH_A.orgId });
    const mk = (actor: Actor, id: string) => {
      const plan = planCommand(s, policy, actor, { requestId: id, expectedRevision: s.revisions[`org:${RH_A.orgId}`] ?? 0, command: { op: "select", editionId: EDITION.id } }, { now: T0, capabilityEnabled: true, aftLicensed: true });
      if (plan.kind !== "commit") throw new Error(JSON.stringify(plan));
      return plan.commit;
    };
    const RH_A2: Actor = { ...RH_A, userId: "10000000-0000-4000-8000-000000000004" };
    const results = await Promise.all([store.commit(mk(RH_A, "c1000000-0000-4000-8000-000000000003")), store.commit(mk(RH_A2, "c1000000-0000-4000-8000-000000000004"))]);
    console.log("CONC", JSON.stringify(results));
    expect(results.filter((r) => r.ok).length).toBe(1);
    expect(results.filter((r) => !r.ok).length).toBe(1);
    const after = await store.read({ orgId: RH_A.orgId });
    expect(after.selections[RH_A.orgId]).toEqual([EDITION.id]);
    expect(after.revisions[`org:${RH_A.orgId}`]).toBe(1);
  });
});
