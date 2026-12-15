import { getFibtManifest } from "@/domain/instruments/fibt/fibt-instrument";
import type { MembershipResult } from "@/lib/auth/authorize.server";
import type { FibtManagerStore, FibtManagerWaveRow } from "@/lib/fibt/fibt-manager-control-center.server";
import type {IvoQ2Deps} from "./ivo-q2-reading.server";
const manifest = getFibtManifest();
const VERSION = manifest.instrument_version;
const NOW = new Date("2026-06-30T15:00:00.000Z");
/** Valor distintivo: se aparecer em payload de ação/evidência, houve cópia. */
const DISTINCT_MEAN = 2.71875;
const means = Object.fromEntries(manifest.items.map((item) => [item.id, DISTINCT_MEAN]));

// UUIDs fictícios (o schema exige uuid nos ids vindos do cliente).
const ID = {
  waveAlfa: "11111111-1111-4111-8111-111111111111",
  waveBeta: "22222222-2222-4222-8222-222222222222",
  a1: "11111111-1111-4111-8111-1111111111a1",
  a2: "11111111-1111-4111-8111-1111111111a2",
  a3: "11111111-1111-4111-8111-1111111111a3",
  a4: "11111111-1111-4111-8111-1111111111a4",
  b1: "22222222-2222-4222-8222-2222222222b1",
  b2: "22222222-2222-4222-8222-2222222222b2",
};

function wave(id: string, orgId: string, name: string): FibtManagerWaveRow {
  return {
    id,
    orgId,
    organizationName: name,
    label: `Onda FIB-T ${name}`,
    instrument: "FIB_T",
    instrumentVersion: VERSION,
    status: "collecting",
    sealOutcome: null,
    createdAt: "2026-04-10T12:00:00.000Z",
    closesAt: null,
  };
}

const WAVES: Record<string, FibtManagerWaveRow> = {
  [ID.waveAlfa]: wave(ID.waveAlfa, "org-alfa", "Organização Fictícia Alfa"),
  [ID.waveBeta]: wave(ID.waveBeta, "org-beta", "Organização Fictícia Beta"),
};

// Alfa: A1 publicado (9), A2=3 e A3=2 abaixo do limiar (dois ocultos → sem
// supressão complementar), A4=6 aguardando lote (sem publicação).
// Beta: B1=8 publicado e B2=3 — um único oculto → supressão complementar.
const COHORTS = {
  [ID.waveAlfa]: [
    { id: ID.a1, key: "alfa-a1", label: "Operações", count: 9, published: true },
    { id: ID.a2, key: "alfa-a2", label: "Logística", count: 3, published: false },
    { id: ID.a3, key: "alfa-a3", label: "Financeiro", count: 2, published: false },
    { id: ID.a4, key: "alfa-a4", label: "Atendimento", count: 6, published: false },
  ],
  [ID.waveBeta]: [
    { id: ID.b1, key: "beta-b1", label: "Produção", count: 8, published: true },
    { id: ID.b2, key: "beta-b2", label: "Qualidade", count: 3, published: false },
  ],
} as const;

interface StoreSpy {
  participationReads: string[];
}

function fakeFibtStore(spy: StoreSpy): FibtManagerStore {
  return {
    findWave: async (orgId, waveId) => (WAVES[waveId]?.orgId === orgId ? WAVES[waveId]! : null),
    findCanonicalHmlWave: async () => null,
    listCohorts: async (orgId, waveId) =>
      WAVES[waveId]?.orgId === orgId
        ? (COHORTS[waveId as keyof typeof COHORTS] ?? []).map((c) => ({ id: c.id, orgId, waveId, key: c.key, label: c.label }))
        : [],
    listLinks: async () => [],
    listSegmentParticipation: async (waveId) => {
      spy.participationReads.push(waveId);
      return (COHORTS[waveId as keyof typeof COHORTS] ?? []).map((c) => ({
        cohortId: c.id,
        count: c.count,
        instrumentVersions: [VERSION],
      }));
    },
    listPublishedSnapshots: async (waveId) =>
      (COHORTS[waveId as keyof typeof COHORTS] ?? [])
        .filter((c) => c.published)
        .map((c) => ({
          cohortId: c.id,
          publishedResponseCount: c.count,
          itemMeans: means,
          publishedAt: "2026-06-20T12:00:00.000Z",
        })),
    listEvents: async () => [],
  };
}

const SESSIONS: Record<string, MembershipResult> = {
  "token-alfa-admin": { ok: true, membership: { userId: "user-alfa", orgId: "org-alfa", role: "RH_ADMIN" } },
  "token-beta-admin": { ok: true, membership: { userId: "user-beta", orgId: "org-beta", role: "RH_ADMIN" } },
  "token-alfa-membro": { ok: false, reason: "not_admin" },
  "token-sem-perfil": { ok: false, reason: "no_profile" },
};

function q2Deps(spy: StoreSpy = { participationReads: [] }, extra: Partial<IvoQ2Deps> = {}): IvoQ2Deps & { sessionsSeen: string[] } {
  const sessionsSeen: string[] = [];
  return {
    sessionsSeen,
    moduleAccess: async () => ({ ok: true }),
    boundary: () => ({ hmlDeclared: false, attested: false, code: "HML_NOT_ENABLED" }),
    identity: () => ({
      requestedMode: "cloud",
      state: "cloud",
      realAuthentication: true,
      serverEnforced: true,
      reason: "cloud_ready",
    }),
    requireAdmin: async (accessToken) => {
      sessionsSeen.push(accessToken);
      return SESSIONS[accessToken] ?? { ok: false, reason: "invalid_session" };
    },
    store: fakeFibtStore(spy),
    now: () => NOW,
    pilotEnabled: () => true,
    locateLatestWave: async (orgId) => {
      const found = Object.values(WAVES).find((w) => w.orgId === orgId);
      return found ? { id: found.id } : null;
    },
    ...extra,
  };
}

export { ID, NOW, DISTINCT_MEAN, VERSION, q2Deps, type StoreSpy };
