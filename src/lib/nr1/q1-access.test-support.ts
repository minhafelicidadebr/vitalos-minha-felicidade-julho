// Apoio de TESTE (não importado pelo app): duas organizações, designação por ciclo e um
// registro de perigos em memória com a mesma semântica da RPC (lock, base esperada, sem actor_id).
import type { HazardEvent } from "@/engine/nr1/hazard-register-engine";
import type { HazardStore, HazardStoreReply } from "./hazard-register.server";
import type { Onda1RoleViewDeps } from "./onda1-role-view.server";

export const TOKEN = "token-sintetico-123";
export const ORG_A = "org-alfa";
export const ORG_B = "org-beta";

export interface World {
  members: Record<string, { userId: string; orgId: string; role: string }>;
  q1Enabled: Set<string>;
  /** `${org}|${ciclo}` → revisor designado (null = revogado). */
  designations: Map<string, string | null>;
  events: Map<string, Array<HazardEvent & { actorId: string }>>;
  calls: Array<{ orgId: string; cycleKey: string; command: unknown }>;
}

export function newWorld(): World {
  return {
    members: {
      colab: { userId: "u-colab", orgId: ORG_A, role: "COLABORADOR" },
      lider: { userId: "u-lider", orgId: ORG_A, role: "LIDER_EQUIPE" },
      rh: { userId: "u-rh", orgId: ORG_A, role: "RH_ADMIN" },
      sst: { userId: "u-sst", orgId: ORG_A, role: "SST_PROFISSIONAL" },
      sst2: { userId: "u-sst2", orgId: ORG_A, role: "SST_PROFISSIONAL" },
      cipa: { userId: "u-cipa", orgId: ORG_A, role: "CIPA_MEMBRO" },
      chro: { userId: "u-chro", orgId: ORG_A, role: "CHRO" },
      clevel: { userId: "u-clevel", orgId: ORG_A, role: "C_LEVEL" },
      rhBeta: { userId: "u-rh-b", orgId: ORG_B, role: "RH_ADMIN" },
      sstBeta: { userId: "u-sst-b", orgId: ORG_B, role: "SST_PROFISSIONAL" },
    },
    q1Enabled: new Set([ORG_A, ORG_B]),
    designations: new Map([
      [`${ORG_A}|2027-T1`, "u-sst"],
      [`${ORG_B}|2027-T1`, "u-sst-b"],
    ]),
    events: new Map(),
    calls: [],
  };
}

export function memoryStore(w: World): HazardStore {
  return {
    async call(i): Promise<HazardStoreReply> {
      if (!w.q1Enabled.has(i.orgId)) return { status: "forbidden" };
      if (!Object.values(w.members).some((m) => m.userId === i.actorId && m.orgId === i.orgId)) return { status: "forbidden" };
      const key = `${i.orgId}|${i.cycleKey}`;
      const list = w.events.get(key) ?? [];
      if (i.command) {
        w.calls.push({ orgId: i.orgId, cycleKey: i.cycleKey, command: i.command });
        if (!i.actorRole || !["rh", "lideranca", "sst_designado"].includes(i.actorRole)) return { status: "invalid" };
        if (i.base !== list.length) return { status: "stale" };
        list.push({ sequence: list.length + 1, actor: i.actorRole, at: "2027-02-20T10:00:00.000Z", command: i.command, actorId: i.actorId });
        w.events.set(key, list);
      }
      // Como a RPC: devolve eventos sem actor_id.
      return { status: "ready", sequence: list.length, events: list.map(({ actorId: _drop, ...e }) => e) };
    },
  };
}

export function depsFor(w: World, who: keyof World["members"] | string): Onda1RoleViewDeps {
  return {
    identityState: () => "cloud",
    resolveMember: async () => {
      const m = w.members[who];
      return m ? { ok: true, membership: m } : { ok: false, reason: "no_profile" as const };
    },
    q1Enabled: async (org) => w.q1Enabled.has(org),
    designatedReviewer: async (org, cycle) => w.designations.get(`${org}|${cycle}`) ?? null,
    hazardStore: memoryStore(w),
  };
}
