// C8 no servidor com DUAS organizações fictícias. Store em memória; sessão,
// capability e governança injetadas. A prova de banco (CHECKs, gatilhos, RLS)
// vive em supabase/tests/08; a de integração real, em scripts/ivo-local-journey-proof.ts.
// Todos os dados são SINTÉTICOS e identificados; verificam o software, não a eficácia.
import { describe, expect, test } from "bun:test";
import { randomUUID } from "node:crypto";
import type { MembershipResult } from "@/lib/auth/authorize.server";
import { ivoEfficacySchemas } from "@/lib/api/ivo-efficacy.functions";
import type { FibtActionLedgerStore } from "./fibt-action-loop.server";
import {
  EMPTY_FIELDS,
  loadEfficacyForSession,
  recordEfficacyObservation,
  recordEfficacyVerdict,
  registerEfficacyProtocol,
  saveEfficacyDraft,
  startEfficacyRevision,
  type EfficacyData,
  type EfficacyDeps,
  type EfficacyStore,
  type StoreWrite,
  type VerdictRequest,
} from "./efficacy-protocol.server";
import type { PublishedReadingDeps } from "./published-reading.server";
import type { IvoQ2View } from "./ivo-views";
import { resolveEfficacyGovernanceGate, type GovernanceGate } from "./ivo-governance-gate.server";

const ITEM_ALFA = "item-alfa-1";
const ITEM_BETA = "item-beta-1";
const WAVE_BASE = "wave-base";
const SESSIONS: Record<string, MembershipResult> = {
  "token-alfa-admin": { ok: true, membership: { userId: "user-alfa", orgId: "org-alfa", role: "RH_ADMIN" } },
  "token-alfa-revisor": { ok: true, membership: { userId: "user-alfa-revisor", orgId: "org-alfa", role: "RH_ADMIN" } },
  "token-alfa-terceiro": { ok: true, membership: { userId: "user-alfa-terceiro", orgId: "org-alfa", role: "RH_ADMIN" } },
  "token-beta-admin": { ok: true, membership: { userId: "user-beta", orgId: "org-beta", role: "RH_ADMIN" } },
};
const PENDING: GovernanceGate = { decisionId: "D9", state: "proposta", source: "registro_canonico" };
const TEST_APPROVED: GovernanceGate = { decisionId: "D9", state: "aprovado_para_piloto", source: "teste_sintetico" };

function memoryStore() {
  const data: EfficacyData = { protocols: [], observations: [], verdicts: [] };
  let seq = 0;
  const id = (p: string) => `${p}-${++seq}`;
  const now = () => "2026-10-05T12:00:00.000Z";
  const writes: string[] = [];
  // Barreira opcional: faz N chamadas concorrentes LEREM o estado antes de qualquer uma gravar —
  // é a corrida real (duas pessoas veem o mesmo "vigente" e enviam ao mesmo tempo).
  const barrier = { expected: 0, arrived: 0, release: () => { }, wait: Promise.resolve() };
  const arm = (n: number) => {
    barrier.expected = n;
    barrier.arrived = 0;
    barrier.wait = new Promise<void>((resolve) => (barrier.release = resolve));
  };
  const store: EfficacyStore = {
    async load(orgId) {
      if (barrier.expected > 0) {
        barrier.arrived += 1;
        if (barrier.arrived >= barrier.expected) barrier.release();
        await barrier.wait;
      }
      return {
        protocols: data.protocols.filter((p) => p.orgId === orgId).map((p) => ({ ...p })),
        observations: data.observations.filter((o) => o.orgId === orgId),
        verdicts: data.verdicts.filter((v) => v.orgId === orgId),
      };
    },
    async insertProtocol(row) {
      writes.push("insertProtocol");
      // Espelha o CHECK do banco: valor de leitura publicada nunca é persistido.
      if (row.indicatorOrigin === "leitura_publicada" && row.baselineValue !== null) return { accepted: false, reason: "db_error", id: null };
      data.protocols.push({ ...row, id: id("prot"), createdAt: now(), updatedAt: now(), registeredAt: null });
      return { accepted: true, reason: null, id: data.protocols.at(-1)!.id };
    },
    async updateProtocol(orgId, pid, patch) {
      writes.push("updateProtocol");
      const row = data.protocols.find((p) => p.id === pid && p.orgId === orgId);
      if (!row) return { accepted: false, reason: "db_error", id: null } as StoreWrite;
      if (row.status === "registered") return { accepted: false, reason: "protocol_registered_is_immutable", id: null };
      if ("status" in patch) {
        row.status = "registered";
        row.registeredAt = now();
      } else {
        if (patch.indicatorOrigin === "leitura_publicada" && patch.baselineValue !== null && patch.baselineValue !== undefined) {
          return { accepted: false, reason: "db_error", id: null };
        }
        Object.assign(row, patch, { updatedAt: now() });
      }
      return { accepted: true, reason: null, id: pid };
    },
    async insertObservation(row) {
      writes.push("insertObservation");
      // Espelha o índice único do banco: uma leitura publicada por ciclo e protocolo.
      if (row.ref && data.observations.some((o) => o.protocolId === row.protocolId && o.ref?.cycleKey === row.ref!.cycleKey)) {
        return { accepted: false, reason: "observation_already_recorded", id: null };
      }
      data.observations.push({ ...row, id: id("obs"), createdAt: now() });
      return { accepted: true, reason: null, id: data.observations.at(-1)!.id };
    },
    async insertVerdict(row) {
      writes.push("insertVerdict");
      // Espelha UNIQUE (protocol_id, sequence), UNIQUE (protocol_id, request_id) e o gatilho da cadeia:
      // quem chega depois na MESMA posição perde, independentemente do horário.
      const chain = data.verdicts.filter((v) => v.protocolId === row.protocolId);
      const last = chain.sort((a, b) => a.sequence - b.sequence).at(-1);
      if (chain.some((v) => v.sequence === row.sequence || v.requestId === row.requestId)) return { accepted: false, reason: "verdict_conflict", id: null };
      if (row.sequence !== (last?.sequence ?? 0) + 1 || row.supersedesId !== (last?.id ?? null)) return { accepted: false, reason: "verdict_conflict", id: null };
      data.verdicts.push({ ...row, id: id("ver"), createdAt: now() });
      return { accepted: true, reason: null, id: data.verdicts.at(-1)!.id };
    },
    async sourceOf(orgId, itemId) {
      if (orgId !== "org-alfa" || itemId !== ITEM_ALFA) return null;
      return {
        waveId: WAVE_BASE,
        factorId: "bem_estar",
        ref: { cohortKey: "operacoes", cycleKey: "2026-T4", instrumentVersion: "1.0.0", calculationVersion: "fibt-manifest/1.0.0", publicationState: "published" },
      };
    },
  };
  return { store, data, writes, arm };
}

/** Parecer com a tentativa e o vigente VISTO calculados a partir do estado atual (o que a tela faria). */
async function rv(input: Omit<VerdictRequest, "requestId" | "expectedVerdictId"> & Partial<Pick<VerdictRequest, "requestId" | "expectedVerdictId">>, d: EfficacyDeps) {
  const data = await d.efficacy!.load("org-alfa");
  const reg = data.protocols.filter((p) => p.itemId === input.itemId && p.status === "registered").sort((a, b) => b.revision - a.revision)[0];
  const current = reg ? data.verdicts.filter((v) => v.protocolId === reg.id).sort((a, b) => b.sequence - a.sequence)[0] : undefined;
  return recordEfficacyVerdict({ requestId: randomUUID(), expectedVerdictId: current?.id ?? null, ...input }, d);
}

function deps(store: EfficacyStore, gate: GovernanceGate = PENDING, extra: Partial<EfficacyDeps> = {}): EfficacyDeps {
  const ledger = {
    async findItem(orgId: string, itemId: string) {
      const owner = itemId === ITEM_ALFA ? "org-alfa" : itemId === ITEM_BETA ? "org-beta" : null;
      return owner === orgId ? { id: itemId, orgId, planId: "plan", sourceLensId: "fibt", status: "concluida" as const, planStatus: "active" } : null;
    },
  } as unknown as FibtActionLedgerStore;
  return {
    boundary: () => ({ hmlDeclared: false, attested: false, code: "HML_NOT_ENABLED" }),
    identity: () => ({ requestedMode: "cloud", state: "cloud", realAuthentication: true, serverEnforced: true, reason: "cloud_ready" }),
    requireAdmin: async (token) => SESSIONS[token] ?? { ok: false, reason: "invalid_session" },
    capability: () => ({ enabled: true, source: "local_fixture" }),
    now: () => new Date("2026-11-20T15:00:00.000Z"),
    ledger,
    efficacy: store,
    governance: () => gate,
    ...extra,
  };
}

/** Protocolo de MEDIDA da organização, completo, com critérios fictícios explícitos. */
const MEDIDA: Partial<typeof EMPTY_FIELDS> = {
  objective: "Elevar a medida sintética da organização no trimestre",
  indicatorLabel: "Medida sintética",
  indicatorKind: "resultado",
  indicatorOrigin: "medida_da_organizacao",
  unit: "pontos",
  direction: "aumentar",
  baselineObservedOn: "2026-06-30",
  baselinePopulation: "População sintética",
  baselineSource: "Planilha sintética",
  baselineValue: 2.0,
  targetKind: "numerico",
  targetValue: 3.0,
  meaningfulDifference: 0.2, // critério FICTÍCIO explícito deste teste
  windowStart: "2026-10-01",
  windowEnd: "2026-12-31",
  source: "Planilha sintética",
  comparisonRule: { sameCohort: false, sameInstrumentVersion: false, sameCalculationVersion: false },
  responsibleRole: "Coordenação sintética",
  reviewerRole: "Revisão sintética",
  limitations: ["Dados sintéticos"],
};
const A = "token-alfa-admin";
const REV = "token-alfa-revisor";

async function registered(store: EfficacyStore, d: EfficacyDeps, fields = MEDIDA) {
  expect(await saveEfficacyDraft({ accessToken: A, itemId: ITEM_ALFA, fields }, d)).toMatchObject({ accepted: true });
  expect(await registerEfficacyProtocol({ accessToken: A, itemId: ITEM_ALFA }, d)).toMatchObject({ accepted: true });
}

describe("C8 · rascunho incompleto e registro", () => {
  test("rascunho incompleto é persistido e lista o que falta; não vale como protocolo", async () => {
    const { store, data } = memoryStore();
    const d = deps(store);
    const r = await saveEfficacyDraft({ accessToken: A, itemId: ITEM_ALFA, fields: { objective: "Objetivo parcial do protocolo sintético" } }, d);
    expect(r).toMatchObject({ ok: true, accepted: true });
    expect(data.protocols).toHaveLength(1);
    const view = await loadEfficacyForSession({ accessToken: A }, d);
    if (!view.ok) throw new Error("load falhou");
    const item = view.items[0]!;
    expect(item.draft?.status).toBe("draft");
    expect(item.registered).toBeNull();
    expect(item.state).toBe("sem_protocolo");
    expect(item.registrationIssues).toContain("baseline_obrigatorio");
    expect(item.registrationIssues).toContain("janela_invalida");
  });

  test("salvar de novo edita o MESMO rascunho; registrar incompleto recusa e mantém rascunho", async () => {
    const { store, data } = memoryStore();
    const d = deps(store);
    await saveEfficacyDraft({ accessToken: A, itemId: ITEM_ALFA, fields: { objective: "Objetivo parcial do protocolo sintético" } }, d);
    await saveEfficacyDraft({ accessToken: A, itemId: ITEM_ALFA, fields: { indicatorLabel: "Medida sintética" } }, d);
    expect(data.protocols).toHaveLength(1);
    expect(data.protocols[0]).toMatchObject({ objective: "Objetivo parcial do protocolo sintético", indicatorLabel: "Medida sintética" });
    const r = await registerEfficacyProtocol({ accessToken: A, itemId: ITEM_ALFA }, d);
    expect(r).toMatchObject({ ok: true, accepted: false, reason: "protocol_incomplete" });
    if (r.ok && !r.accepted) expect(r.errors.length).toBeGreaterThan(0);
    expect(data.protocols[0]!.status).toBe("draft");
  });

  test("protocolo completo registra; depois só por nova revisão; a vigente continua valendo", async () => {
    const { store, data } = memoryStore();
    const d = deps(store);
    await registered(store, d);
    expect(data.protocols[0]).toMatchObject({ status: "registered", revision: 1 });
    expect(await saveEfficacyDraft({ accessToken: A, itemId: ITEM_ALFA, fields: { objective: "Outro objetivo bem descrito" } }, d)).toMatchObject({ accepted: false, reason: "protocol_registered_use_revision" });
    expect(await startEfficacyRevision({ accessToken: A, itemId: ITEM_ALFA }, d)).toMatchObject({ accepted: true });
    expect(data.protocols[1]).toMatchObject({ status: "draft", revision: 2, supersedesId: data.protocols[0]!.id });
    expect(await startEfficacyRevision({ accessToken: A, itemId: ITEM_ALFA }, d)).toMatchObject({ accepted: false, reason: "draft_already_open" });
    const view = await loadEfficacyForSession({ accessToken: A }, d);
    if (!view.ok) throw new Error("load falhou");
    expect(view.items[0]).toMatchObject({ state: "aguardando_observacao", stateLabel: "Aguardando observação" });
    expect(view.items[0]!.draft?.revision).toBe(2);
    expect(view.items[0]!.registered?.revision).toBe(1);
  });

  test("origem 'leitura publicada' nunca persiste valor: o servidor descarta e deriva só a referência", async () => {
    const { store, data } = memoryStore();
    const d = deps(store);
    const fields = { ...MEDIDA, indicatorOrigin: "leitura_publicada" as const, baselineValue: 2.4, comparisonRule: { sameCohort: true, sameInstrumentVersion: true, sameCalculationVersion: true } };
    expect(await saveEfficacyDraft({ accessToken: A, itemId: ITEM_ALFA, fields, useSourceAsBaseline: true }, d)).toMatchObject({ accepted: true });
    expect(data.protocols[0]!.baselineValue).toBeNull();
    expect(data.protocols[0]!.baselineRef).toMatchObject({ cohortKey: "operacoes", publicationState: "published" });
    expect(JSON.stringify(data.protocols[0]!.baselineRef)).not.toContain("value");
    expect(await registerEfficacyProtocol({ accessToken: A, itemId: ITEM_ALFA }, d)).toMatchObject({ accepted: true });
  });

  test("origem 'leitura publicada' de item de outra organização é recusada; o valor digitado é recusado no servidor", async () => {
    const { store, data } = memoryStore();
    const d = deps(store, TEST_APPROVED);
    const pub = { ...MEDIDA, indicatorOrigin: "leitura_publicada" as const, comparisonRule: { sameCohort: true, sameInstrumentVersion: true, sameCalculationVersion: true } };
    expect(await saveEfficacyDraft({ accessToken: A, itemId: ITEM_BETA, fields: pub, useSourceAsBaseline: true }, d)).toMatchObject({ accepted: false, reason: "item_not_found" });
    await saveEfficacyDraft({ accessToken: A, itemId: ITEM_ALFA, fields: pub, useSourceAsBaseline: true }, d);
    await registerEfficacyProtocol({ accessToken: A, itemId: ITEM_ALFA }, d);
    // Em leitura publicada o cliente não digita valor nem data: só o ciclo.
    const typed = await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, observedOn: "2026-11-15", value: 3.1 }, d);
    expect(typed).toMatchObject({ accepted: false, reason: "cycle_required" });
    expect(data.observations).toHaveLength(0);
  });
});

describe("C8 · observação e parecer (critérios fictícios explícitos)", () => {
  test("observação valida janela, data e valor; o estado passa a 'em avaliação'", async () => {
    const { store } = memoryStore();
    const d = deps(store);
    await registered(store, d);
    expect(await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, observedOn: "2027-02-01", value: 3.2 }, d)).toMatchObject({ accepted: false, reason: "invalid_date" });
    expect(await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, observedOn: "2026-09-01", value: 3.2 }, d)).toMatchObject({ accepted: false, reason: "observation_outside_window" });
    expect(await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, observedOn: "2026-11-15", value: Number.NaN }, d)).toMatchObject({ accepted: false, reason: "invalid_value" });
    expect(await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, observedOn: "2026-11-15", value: 3.2 }, d)).toMatchObject({ accepted: true });
    const view = await loadEfficacyForSession({ accessToken: A }, d);
    if (!view.ok) throw new Error("load falhou");
    expect(view.items[0]).toMatchObject({ state: "em_avaliacao" });
    expect(view.items[0]!.assessment).toMatchObject({ observedChange: "melhorou", targetReached: true, comparable: true });
  });

  test("com D9 pendente só 'inconclusiva' é aceita; conclusivo é recusado com motivo", async () => {
    const { store, data } = memoryStore();
    const d = deps(store, PENDING);
    await registered(store, d);
    await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, observedOn: "2026-11-15", value: 3.2 }, d);
    const blocked = await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d);
    expect(blocked).toMatchObject({ accepted: false, reason: "governance_pending" });
    const noReason = await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "inconclusiva", evidenceGrade: "descritiva" }, d);
    expect(noReason).toMatchObject({ accepted: false, reason: "verdict_invalid" });
    const ok = await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: "Critérios de D9 ainda não aprovados para concluir" }, d);
    expect(ok).toMatchObject({ accepted: true });
    expect(data.verdicts[0]).toMatchObject({ verdict: "inconclusiva", governanceState: "proposta", governanceSource: "registro_canonico" });
    const view = await loadEfficacyForSession({ accessToken: A }, d);
    if (!view.ok) throw new Error("load falhou");
    expect(view.governance).toMatchObject({ conclusiveAllowed: false, state: "proposta" });
    expect(view.items[0]).toMatchObject({ state: "inconclusiva" });
  });

  test("desfecho FAVORÁVEL (D9 de teste): mudança e meta vêm do cálculo, com marca de teste", async () => {
    const { store, data } = memoryStore();
    const d = deps(store, TEST_APPROVED);
    await registered(store, d);
    await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, observedOn: "2026-11-15", value: 3.2 }, d);
    const r = await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d);
    expect(r).toMatchObject({ accepted: true });
    expect(data.verdicts[0]).toMatchObject({ verdict: "meta_atingida", observedChange: "melhorou", targetReached: true, attributionStatus: "nao_avaliada", governanceSource: "teste_sintetico" });
    const view = await loadEfficacyForSession({ accessToken: A }, d);
    if (!view.ok) throw new Error("load falhou");
    expect(view.items[0]).toMatchObject({ state: "meta_atingida" });
    expect(view.items[0]!.verdict?.governance.source).toBe("teste_sintetico");
  });

  test("desfecho DESFAVORÁVEL: meta não atingida mesmo com melhora acima da diferença mínima", async () => {
    const { store, data } = memoryStore();
    const d = deps(store, TEST_APPROVED);
    await registered(store, d);
    await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, observedOn: "2026-11-15", value: 2.5 }, d);
    expect(await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d)).toMatchObject({ accepted: false, reason: "verdict_invalid" });
    const r = await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_nao_atingida", evidenceGrade: "pre_pos" }, d);
    expect(r).toMatchObject({ accepted: true });
    expect(data.verdicts[0]).toMatchObject({ verdict: "meta_nao_atingida", targetReached: false, observedChange: "melhorou" });
  });

  test("desfecho INCONCLUSIVO: conclusivo sem observação é recusado; inconclusivo com motivo é aceito", async () => {
    const { store } = memoryStore();
    const d = deps(store, TEST_APPROVED);
    await registered(store, d);
    expect(await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d)).toMatchObject({ accepted: false, reason: "verdict_invalid" });
    const r = await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: "Sem observação dentro da janela até agora" }, d);
    expect(r).toMatchObject({ accepted: true });
  });

  test("quem criou o protocolo não emite o parecer; atribuição causal exige desenho", async () => {
    const { store } = memoryStore();
    const d = deps(store, TEST_APPROVED);
    await registered(store, d);
    await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, observedOn: "2026-11-15", value: 3.2 }, d);
    expect(await rv({ accessToken: A, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d)).toMatchObject({ accepted: false, reason: "reviewer_not_independent" });
    const causal = await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos", attribution: { status: "sustentada_por_desenho" } }, d);
    expect(causal).toMatchObject({ accepted: false, reason: "verdict_invalid" });
  });

  test("o estado da avaliação não depende do estado da ação (ledger diz 'concluida')", async () => {
    const { store } = memoryStore();
    const d = deps(store);
    await registered(store, d);
    const view = await loadEfficacyForSession({ accessToken: A }, d);
    if (!view.ok) throw new Error("load falhou");
    // A ação do ledger está 'concluida' (ver deps.ledger) e, ainda assim, a avaliação aguarda observação.
    expect(view.items[0]!.state).toBe("aguardando_observacao");
    expect(view.items[0]!.verdict).toBeNull();
  });
});

describe("C8 · isolamento, autorização e contratos", () => {
  test("Beta não lê nem altera protocolos da Alfa", async () => {
    const { store, data } = memoryStore();
    const d = deps(store, TEST_APPROVED);
    await registered(store, d);
    const beta = await loadEfficacyForSession({ accessToken: "token-beta-admin" }, d);
    expect(beta).toMatchObject({ ok: true, items: [] });
    expect(await saveEfficacyDraft({ accessToken: "token-beta-admin", itemId: ITEM_ALFA, fields: { objective: "Invasão sintética do protocolo" } }, d)).toMatchObject({ accepted: false, reason: "item_not_found" });
    expect(await registerEfficacyProtocol({ accessToken: "token-beta-admin", itemId: ITEM_ALFA }, d)).toMatchObject({ accepted: false, reason: "item_not_found" });
    expect(await recordEfficacyObservation({ accessToken: "token-beta-admin", itemId: ITEM_ALFA, observedOn: "2026-11-15", value: 9 }, d)).toMatchObject({ accepted: false, reason: "item_not_found" });
    expect(data.observations).toHaveLength(0);
  });

  test("sessão ausente/inválida e capability desligada falham antes de tocar a store", async () => {
    const { store, writes } = memoryStore();
    const d = deps(store);
    expect(await loadEfficacyForSession({ accessToken: undefined }, d)).toMatchObject({ ok: false, category: "unauthenticated" });
    expect(await saveEfficacyDraft({ accessToken: "token-invalido-qualquer", itemId: ITEM_ALFA, fields: {} }, d)).toMatchObject({ ok: false });
    const off = deps(store, PENDING, { capability: () => ({ enabled: false, reason: "registry_disabled" }) });
    expect(await loadEfficacyForSession({ accessToken: A }, off)).toMatchObject({ ok: false, category: "unavailable" });
    expect(writes).toEqual([]);
  });

  test("schemas das server functions são estritos: orgId e baselineRef do cliente são recusados", () => {
    const base = { accessToken: "token-de-teste-123", itemId: "11111111-1111-4111-8111-111111111111", fields: {} };
    expect(ivoEfficacySchemas.saveDraft.safeParse(base).success).toBe(true);
    expect(ivoEfficacySchemas.saveDraft.safeParse({ ...base, orgId: "org-alfa" }).success).toBe(false);
    expect(ivoEfficacySchemas.saveDraft.safeParse({ ...base, fields: { baselineRef: { cohortKey: "x" } } }).success).toBe(false);
    expect(ivoEfficacySchemas.saveDraft.safeParse({ ...base, fields: { meaningfulDifference: -1 } }).success).toBe(false);
    expect(ivoEfficacySchemas.verdict.safeParse({ accessToken: "token-de-teste-123", itemId: base.itemId, verdict: "meta_atingida", evidenceGrade: "pre_pos", orgId: "x" }).success).toBe(false);
  });

  test("override de governança de TESTE só vale em runtime local descartável", () => {
    const local = {
      VITALOS_RUNTIME_ENV: "local", VITALOS_DB_TARGET: "local",
      SUPABASE_URL: "http://127.0.0.1:55421", VITE_SUPABASE_URL: "http://127.0.0.1:55421",
      VITALOS_IVO_TEST_GOVERNANCE: "D9_APROVADO_SINTETICO",
    };
    expect(resolveEfficacyGovernanceGate(local)).toMatchObject({ state: "aprovado_para_piloto", source: "teste_sintetico" });
    expect(resolveEfficacyGovernanceGate({ ...local, VITALOS_RUNTIME_ENV: "preview" })).toMatchObject({ state: "proposta", source: "registro_canonico" });
    expect(resolveEfficacyGovernanceGate({ ...local, SUPABASE_URL: "https://abcdefghijklmnopqrst.supabase.co", VITE_SUPABASE_URL: "https://abcdefghijklmnopqrst.supabase.co" })).toMatchObject({ source: "registro_canonico" });
    expect(resolveEfficacyGovernanceGate({ ...local, VITE_FIBT_HML_ENABLED: "true" })).toMatchObject({ source: "registro_canonico" });
    expect(resolveEfficacyGovernanceGate({})).toMatchObject({ state: "proposta", source: "registro_canonico" });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// PI-14 — leitura publicada de OUTRO ciclo, resolvida no servidor
// (publicações FICTÍCIAS e marcadas como teste; D9 de teste onde há parecer conclusivo)
// ─────────────────────────────────────────────────────────────────────────────
const WAVE_NEXT = "wave-next";
const WAVES = [
  { id: WAVE_BASE, createdAt: "2026-10-10T12:00:00.000Z" }, // 2026-T4
  { id: WAVE_NEXT, createdAt: "2027-01-20T12:00:00.000Z" }, // 2027-T1
];

type Group = "available" | "suppressed" | "pending_publication" | "collecting" | "no_data";
function fakeView(o: { cycleKey: string; waveId: string; group?: Group; mean?: number; publishedAt?: string; instrumentVersion?: string; calculationVersion?: string; sectorKey?: string; factorId?: string }): IvoQ2View {
  const group = o.group ?? "available";
  return {
    cycleKey: o.cycleKey,
    wave: { id: o.waveId },
    methodology: { waveInstrumentVersion: o.instrumentVersion ?? "1.0.0", calculationVersion: o.calculationVersion ?? "fibt-manifest/1.0.0" },
    sectors: [
      {
        key: o.sectorKey ?? "operacoes",
        group,
        publishedAt: group === "available" ? (o.publishedAt ?? "2026-11-18T15:00:00.000Z") : null,
        factors: group === "available" ? [{ id: o.factorId ?? "bem_estar", name: "Bem-Estar", mean: o.mean ?? 3.2 }] : null,
      },
    ],
  } as unknown as IvoQ2View;
}
const BASE_VIEW = () => fakeView({ cycleKey: "2026-T4", waveId: WAVE_BASE, mean: 2.0, publishedAt: "2026-10-12T12:00:00.000Z" });
const NEXT_VIEW = (o: Partial<Parameters<typeof fakeView>[0]> = {}) => fakeView({ cycleKey: "2027-T1", waveId: WAVE_NEXT, ...o });

function publishedDeps(views: Record<string, IvoQ2View>, calls: string[] = [], waves = WAVES): PublishedReadingDeps {
  return {
    waves: async (orgId) => {
      calls.push(`waves:${orgId}`);
      return waves;
    },
    q2: async (orgId, waveId) => {
      calls.push(`q2:${orgId}:${waveId}`);
      const view = views[waveId];
      return view ? { ok: true, state: "ready", view } : { ok: false, category: "validation", error: "onda não encontrada" };
    },
  };
}

const PUB_FIELDS: Partial<typeof EMPTY_FIELDS> = {
  ...MEDIDA,
  indicatorLabel: "Fator Bem-Estar — leitura publicada (referência)",
  indicatorOrigin: "leitura_publicada",
  unit: "escala 0–4",
  baselineValue: null,
  comparisonRule: { sameCohort: true, sameInstrumentVersion: true, sameCalculationVersion: true },
};
async function registeredPublished(d: EfficacyDeps) {
  expect(await saveEfficacyDraft({ accessToken: A, itemId: ITEM_ALFA, fields: PUB_FIELDS, useSourceAsBaseline: true }, d)).toMatchObject({ accepted: true });
  expect(await registerEfficacyProtocol({ accessToken: A, itemId: ITEM_ALFA }, d)).toMatchObject({ accepted: true });
}

describe("PI-14 · observação e parecer sobre leitura publicada de outro ciclo", () => {
  test("caminho completo (D9 de teste): observa o ciclo, resolve na leitura, parecer favorável; nenhum valor é gravado", async () => {
    const { store, data } = memoryStore();
    const calls: string[] = [];
    const d = deps(store, TEST_APPROVED, { published: publishedDeps({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW() }, calls) });
    await registeredPublished(d);

    const obs = await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, cycleKey: "2027-T1" }, d);
    expect(obs).toMatchObject({ ok: true, accepted: true });
    expect(data.observations[0]).toMatchObject({
      value: null,
      observedOn: "2026-11-18", // data da PUBLICAÇÃO, não digitada
      ref: { cohortKey: "operacoes", cycleKey: "2027-T1", instrumentVersion: "1.0.0", calculationVersion: "fibt-manifest/1.0.0", publicationState: "published" },
    });
    // Arquitetura: só referências. Nenhum valor resolvido (2 / 3.2) em protocolo nem observação.
    expect(data.protocols[0]!.baselineValue).toBeNull();
    expect(JSON.stringify(data.observations)).not.toContain("3.2");
    expect(JSON.stringify(data.protocols)).not.toMatch(/"(value|mean)"/);

    const view = await loadEfficacyForSession({ accessToken: A }, d);
    if (!view.ok) throw new Error("load falhou");
    const item = view.items[0]!;
    expect(item.published).toMatchObject({ factorId: "bem_estar", cohortKey: "operacoes", baseline: { state: "resolved", value: 2, cycleKey: "2026-T4" } });
    expect(item.published!.observationCycles).toEqual([{ cycleKey: "2027-T1", waves: 1 }]);
    expect(item.published!.observations[data.observations[0]!.id]).toMatchObject({ state: "resolved", value: 3.2 });
    expect(item.assessment).toMatchObject({ observedChange: "melhorou", targetReached: true, comparable: true });
    expect(item.state).toBe("em_avaliacao");

    const verdict = await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d);
    expect(verdict).toMatchObject({ accepted: true });
    expect(data.verdicts[0]).toMatchObject({ verdict: "meta_atingida", observedChange: "melhorou", targetReached: true, governanceSource: "teste_sintetico", observationId: data.observations[0]!.id });
    expect(JSON.stringify(data.verdicts)).not.toContain("3.2");
    // A resolução só consultou a organização da SESSÃO.
    expect(calls.every((c) => c.includes("org-alfa"))).toBe(true);
    expect(calls.some((c) => c.startsWith("q2:org-alfa:"))).toBe(true);
  });

  test("D9 continua controlando: com D9 em proposta o conclusivo é recusado e o inconclusivo passa; resolver não aprova eficácia", async () => {
    const { store, data } = memoryStore();
    const d = deps(store, PENDING, { published: publishedDeps({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW() }) });
    await registeredPublished(d);
    expect(await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, cycleKey: "2027-T1" }, d)).toMatchObject({ accepted: true });
    expect(await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d)).toMatchObject({ accepted: false, reason: "governance_pending" });
    expect(await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: "D9 ainda em proposta: sem parecer conclusivo" }, d)).toMatchObject({ accepted: true });
    expect(data.verdicts).toHaveLength(1);
    expect(data.verdicts[0]).toMatchObject({ verdict: "inconclusiva", governanceState: "proposta" });
  });

  const UNAVAILABLE: Array<[string, () => Record<string, IvoQ2View>, string, string]> = [
    ["setor suprimido", () => ({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW({ group: "suppressed" }) }), "2027-T1", "suppressed"],
    ["publicação em lote pendente", () => ({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW({ group: "pending_publication" }) }), "2027-T1", "not_published"],
    ["ainda em coleta", () => ({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW({ group: "collecting" }) }), "2027-T1", "collecting"],
    ["versão do instrumento diferente", () => ({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW({ instrumentVersion: "1.1.0" }) }), "2027-T1", "instrument_version_mismatch"],
    ["versão do cálculo diferente", () => ({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW({ calculationVersion: "fibt-manifest/1.1.0" }) }), "2027-T1", "calculation_version_mismatch"],
    ["setor inexistente na onda", () => ({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW({ sectorKey: "atendimento" }) }), "2027-T1", "cohort_not_found"],
    ["fator ausente da leitura", () => ({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW({ factorId: "padrao_de_vida" }) }), "2027-T1", "factor_not_in_reading"],
    ["ciclo sem onda", () => ({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW() }), "2027-T2", "cycle_without_wave"],
  ];
  for (const [label, views, cycleKey, reason] of UNAVAILABLE) {
    test(`indisponível — ${label}: nada é gravado, motivo explícito, sem número`, async () => {
      const { store, data } = memoryStore();
      const d = deps(store, TEST_APPROVED, { published: publishedDeps(views()) });
      await registeredPublished(d);
      const r = await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, cycleKey }, d);
      expect(r).toMatchObject({ ok: true, accepted: false, reason: "published_reading_unavailable", errors: [reason] });
      if (r.ok && !r.accepted) expect(r.message).not.toMatch(/\d\.\d/);
      expect(data.observations).toHaveLength(0);
    });
  }

  test("ciclo com mais de uma onda é ambíguo: nada é escolhido por conta própria", async () => {
    const { store, data } = memoryStore();
    const twoWaves = [...WAVES, { id: "wave-next-b", createdAt: "2027-02-10T12:00:00.000Z" }];
    const d = deps(store, TEST_APPROVED, { published: publishedDeps({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW() }, [], twoWaves) });
    await registeredPublished(d);
    expect(await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, cycleKey: "2027-T1" }, d)).toMatchObject({ accepted: false, errors: ["cycle_ambiguous"] });
    expect(data.observations).toHaveLength(0);
  });

  test("ciclo igual, anterior ou ilegível é recusado ANTES de consultar a publicação; medida da organização não aceita ciclo", async () => {
    const { store } = memoryStore();
    const calls: string[] = [];
    const d = deps(store, TEST_APPROVED, { published: publishedDeps({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW() }, calls) });
    await registeredPublished(d);
    const before = calls.length;
    expect(await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, cycleKey: "2026-T4" }, d)).toMatchObject({ accepted: false, reason: "same_cycle_as_baseline" });
    expect(await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, cycleKey: "2026-T3" }, d)).toMatchObject({ accepted: false, reason: "cycle_not_after_baseline" });
    expect(await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, cycleKey: "amanha" }, d)).toMatchObject({ accepted: false, reason: "invalid_cycle" });
    expect(calls.length).toBe(before);

    const other = memoryStore();
    const d2 = deps(other.store, TEST_APPROVED);
    await registered(other.store, d2);
    expect(await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, cycleKey: "2027-T1" }, d2)).toMatchObject({ accepted: false, reason: "cycle_not_applicable" });
  });

  test("publicação fora da janela do protocolo: a data citada é a da publicação", async () => {
    const { store, data } = memoryStore();
    const d = deps(store, TEST_APPROVED, { published: publishedDeps({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW({ publishedAt: "2027-03-01T15:00:00.000Z" }) }) });
    await registeredPublished(d);
    const r = await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, cycleKey: "2027-T1" }, d);
    expect(r).toMatchObject({ accepted: false, reason: "observation_outside_window" });
    if (r.ok && !r.accepted) expect(r.message).toContain("01/03/2027");
    expect(data.observations).toHaveLength(0);
  });

  test("reenvio e corrida: a mesma leitura por ciclo entra UMA vez (sucesso idempotente para o segundo envio)", async () => {
    const { store, data, arm } = memoryStore();
    const d = deps(store, TEST_APPROVED, { published: publishedDeps({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW() }) });
    await registeredPublished(d);
    arm(2); // os dois envios leem antes de qualquer um gravar
    const [x, y] = await Promise.all([
      recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, cycleKey: "2027-T1" }, d),
      recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, cycleKey: "2027-T1" }, d),
    ]);
    arm(0);
    expect(data.observations).toHaveLength(1);
    expect([x, y].every((r) => r.ok && r.accepted)).toBe(true);
    expect([x, y].filter((r) => r.ok && r.accepted && r.replayed).length).toBe(1);
    // Depois: reenvio simples também devolve o mesmo registro.
    const again = await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, cycleKey: "2027-T1" }, d);
    expect(again).toMatchObject({ accepted: true, replayed: true, id: data.observations[0]!.id });
  });

  test("conclusivo exige as DUAS leituras ainda elegíveis; se a do ciclo observado deixar de ser elegível, só o inconclusivo passa", async () => {
    const { store, data } = memoryStore();
    const views: Record<string, IvoQ2View> = { [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW() };
    const d = deps(store, TEST_APPROVED, { published: publishedDeps(views) });
    await registeredPublished(d);
    await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, cycleKey: "2027-T1" }, d);
    views[WAVE_NEXT] = NEXT_VIEW({ group: "suppressed" }); // a publicação deixa de estar elegível na leitura
    const blocked = await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d);
    expect(blocked).toMatchObject({ accepted: false, reason: "published_reading_unavailable", errors: ["suppressed"] });
    expect(data.verdicts).toHaveLength(0);
    const ok = await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: "Leitura do ciclo observado indisponível na leitura" }, d);
    expect(ok).toMatchObject({ accepted: true });
    const view = await loadEfficacyForSession({ accessToken: A }, d);
    if (!view.ok) throw new Error("load falhou");
    expect(view.items[0]!.published!.observations[data.observations[0]!.id]).toMatchObject({ state: "unavailable", reason: "suppressed" });
    expect(view.items[0]!.assessment).toMatchObject({ observedChange: "nao_comparavel", targetReached: null });
    expect(view.items[0]!.state).toBe("inconclusiva");
  });

  test("linha de base indisponível (onda-fonte sem leitura elegível): a visão mostra estado e motivo e não calcula", async () => {
    const { store, data } = memoryStore();
    const d = deps(store, TEST_APPROVED, { published: publishedDeps({ [WAVE_BASE]: fakeView({ cycleKey: "2026-T4", waveId: WAVE_BASE, group: "pending_publication" }), [WAVE_NEXT]: NEXT_VIEW() }) });
    await registeredPublished(d);
    await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, cycleKey: "2027-T1" }, d);
    const view = await loadEfficacyForSession({ accessToken: A }, d);
    if (!view.ok) throw new Error("load falhou");
    expect(view.items[0]!.published!.baseline).toMatchObject({ state: "unavailable", reason: "not_published" });
    expect(view.items[0]!.assessment).toMatchObject({ observedChange: "nao_comparavel", delta: null, targetReached: null });
    expect(await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d)).toMatchObject({ accepted: false, reason: "published_reading_unavailable", errors: ["not_published"] });
    expect(data.verdicts).toHaveLength(0);
  });

  test("outra organização não resolve leituras da Alfa: item alheio é recusado antes de qualquer consulta", async () => {
    const { store } = memoryStore();
    const calls: string[] = [];
    const d = deps(store, TEST_APPROVED, { published: publishedDeps({ [WAVE_BASE]: BASE_VIEW(), [WAVE_NEXT]: NEXT_VIEW() }, calls) });
    await registeredPublished(d);
    calls.length = 0;
    expect(await recordEfficacyObservation({ accessToken: "token-beta-admin", itemId: ITEM_ALFA, cycleKey: "2027-T1" }, d)).toMatchObject({ accepted: false, reason: "item_not_found" });
    const beta = await loadEfficacyForSession({ accessToken: "token-beta-admin" }, d);
    expect(beta).toMatchObject({ ok: true, items: [] });
    expect(calls).toEqual([]);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Regra do parecer vigente (spec C8 §3.1): cadeia imutável, vigência por posição
// ─────────────────────────────────────────────────────────────────────────────
const T = "token-alfa-terceiro";
async function withObservation(gate: GovernanceGate = TEST_APPROVED) {
  const m = memoryStore();
  const d = deps(m.store, gate);
  await registered(m.store, d);
  await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, observedOn: "2026-11-15", value: 3.2 }, d);
  return { ...m, d };
}

describe("C8 · parecer vigente: cadeia imutável, substituição e concorrência", () => {
  test("primeiro parecer é a sequência 1; substituir aponta o anterior, exige motivo e preserva o histórico", async () => {
    const { data, d } = await withObservation();
    const first = await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d);
    expect(first).toMatchObject({ accepted: true });
    expect(data.verdicts[0]).toMatchObject({ sequence: 1, supersedesId: null });

    const noReason = await rv({ accessToken: T, itemId: ITEM_ALFA, verdict: "inconclusiva", evidenceGrade: "descritiva" }, d);
    expect(noReason).toMatchObject({ accepted: false, reason: "replacement_needs_reason" });
    const second = await rv({ accessToken: T, itemId: ITEM_ALFA, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: "Revisão identificou dado faltante na fonte" }, d);
    expect(second).toMatchObject({ accepted: true });
    expect(data.verdicts).toHaveLength(2);
    expect(data.verdicts[1]).toMatchObject({ sequence: 2, supersedesId: data.verdicts[0]!.id });
    expect(data.verdicts[0]!.verdict).toBe("meta_atingida"); // imutável: continua lá

    const view = await loadEfficacyForSession({ accessToken: A }, d);
    if (!view.ok) throw new Error("load falhou");
    const item = view.items[0]!;
    expect(item.verdict).toMatchObject({ sequence: 2, verdict: "inconclusiva", current: true, supersedesId: data.verdicts[0]!.id });
    expect(item.verdictHistory.map((v) => [v.sequence, v.current])).toEqual([[1, false], [2, true]]);
    expect(item.state).toBe("inconclusiva");
  });

  test("a vigência não depende de horário nem de ordem de chegada: mesmo createdAt, linhas em ordem invertida", async () => {
    const { data, d } = await withObservation();
    await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d);
    await rv({ accessToken: T, itemId: ITEM_ALFA, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: "Substituição com motivo registrado" }, d);
    const same = "2026-11-20T15:00:00.000Z";
    data.verdicts.forEach((v) => (v.createdAt = same));
    data.verdicts.reverse(); // a leitura chega "fora de ordem"
    const view = await loadEfficacyForSession({ accessToken: A }, d);
    if (!view.ok) throw new Error("load falhou");
    expect(view.items[0]!.verdict).toMatchObject({ sequence: 2, verdict: "inconclusiva" });
    expect(view.items[0]!.verdictHistory.map((v) => v.sequence)).toEqual([1, 2]);
  });

  test("quem não leu o vigente não o substitui: envio sobre vigente desatualizado é recusado e nada é gravado", async () => {
    const { data, d } = await withObservation();
    await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d);
    const stale = await recordEfficacyVerdict({ accessToken: T, itemId: ITEM_ALFA, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: "Baseado no estado que eu via antes", requestId: randomUUID(), expectedVerdictId: null }, d);
    expect(stale).toMatchObject({ accepted: false, reason: "verdict_conflict" });
    expect(data.verdicts).toHaveLength(1);
  });

  test("reenvio com a MESMA tentativa devolve o mesmo parecer; a mesma chave em outro parecer é recusada", async () => {
    const { data, d } = await withObservation();
    const requestId = randomUUID();
    const base = { accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida" as const, evidenceGrade: "pre_pos" as const, requestId, expectedVerdictId: null };
    const a = await recordEfficacyVerdict(base, d);
    const b = await recordEfficacyVerdict(base, d);
    expect(a).toMatchObject({ accepted: true });
    expect(b).toMatchObject({ accepted: true, replayed: true, id: a.ok && a.accepted ? a.id : "?" });
    expect(data.verdicts).toHaveLength(1);
    const reused = await recordEfficacyVerdict({ ...base, accessToken: T, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: "Outro parecer usando a mesma chave" }, d);
    expect(reused).toMatchObject({ accepted: false, reason: "request_id_reused" });
    expect(data.verdicts).toHaveLength(1);
  });

  test("CORRIDA: dois revisores sobre o mesmo vigente — um grava, o outro recebe conflito; a cadeia fica linear", async () => {
    const { data, d, arm } = await withObservation();
    const common = { itemId: ITEM_ALFA, verdict: "meta_atingida" as const, evidenceGrade: "pre_pos" as const, expectedVerdictId: null };
    arm(2);
    const results = await Promise.all([
      recordEfficacyVerdict({ ...common, accessToken: REV, requestId: randomUUID() }, d),
      recordEfficacyVerdict({ ...common, accessToken: T, requestId: randomUUID() }, d),
    ]);
    arm(0);
    const accepted = results.filter((r) => r.ok && r.accepted);
    const conflicts = results.filter((r) => r.ok && !r.accepted && r.reason === "verdict_conflict");
    expect(accepted).toHaveLength(1);
    expect(conflicts).toHaveLength(1);
    expect(data.verdicts).toHaveLength(1);
    expect(data.verdicts[0]).toMatchObject({ sequence: 1, supersedesId: null });
  });

  test("CORRIDA: o mesmo pedido enviado duas vezes ao mesmo tempo grava um parecer; o outro envio é reconhecido como reenvio", async () => {
    const { data, d, arm } = await withObservation();
    const same = { accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida" as const, evidenceGrade: "pre_pos" as const, expectedVerdictId: null, requestId: randomUUID() };
    arm(2);
    const results = await Promise.all([recordEfficacyVerdict(same, d), recordEfficacyVerdict(same, d)]);
    arm(0);
    expect(data.verdicts).toHaveLength(1);
    expect(results.every((r) => r.ok && r.accepted)).toBe(true);
    expect(results.filter((r) => r.ok && r.accepted && r.replayed)).toHaveLength(1);
  });

  test("independência ampla: quem redigiu QUALQUER revisão do protocolo não emite nem substitui parecer", async () => {
    const { data, d } = await withObservation();
    // Revisão 2 redigida por outra pessoa: a autora da revisão 1 continua impedida.
    expect(await startEfficacyRevision({ accessToken: T, itemId: ITEM_ALFA }, d)).toMatchObject({ accepted: true });
    expect(await registerEfficacyProtocol({ accessToken: T, itemId: ITEM_ALFA }, d)).toMatchObject({ accepted: true });
    expect(data.protocols.map((p) => [p.revision, p.createdBy])).toEqual([[1, "user-alfa"], [2, "user-alfa-terceiro"]]);
    await recordEfficacyObservation({ accessToken: A, itemId: ITEM_ALFA, observedOn: "2026-11-16", value: 3.3 }, d);
    for (const token of [A, T]) {
      expect(await rv({ accessToken: token, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d)).toMatchObject({ accepted: false, reason: "reviewer_not_independent" });
    }
    expect(await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d)).toMatchObject({ accepted: true });
    // O parecer fica ligado à revisão em que foi emitido (a 2).
    expect(data.verdicts[0]!.protocolId).toBe(data.protocols[1]!.id);
  });

  test("pareceres da revisão anterior não valem para a nova; a cadeia da nova começa em 1", async () => {
    const { data, d } = await withObservation();
    await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos" }, d);
    await startEfficacyRevision({ accessToken: T, itemId: ITEM_ALFA }, d);
    await registerEfficacyProtocol({ accessToken: T, itemId: ITEM_ALFA }, d);
    const view = await loadEfficacyForSession({ accessToken: A }, d);
    if (!view.ok) throw new Error("load falhou");
    expect(view.items[0]!.verdict).toBeNull();
    expect(view.items[0]!.state).toBe("aguardando_observacao");
    expect(data.verdicts).toHaveLength(1); // o antigo continua no banco, ligado à revisão 1
  });

  test("com D9 pendente só se substitui por parecer inconclusivo; o conclusivo exige D9 também na substituição", async () => {
    const { data, store } = await withObservation(TEST_APPROVED);
    const d = deps(store, PENDING);
    const first = await rv({ accessToken: REV, itemId: ITEM_ALFA, verdict: "inconclusiva", evidenceGrade: "descritiva", reason: "Primeiro parecer sob D9 pendente" }, d);
    expect(first).toMatchObject({ accepted: true });
    const conclusive = await rv({ accessToken: T, itemId: ITEM_ALFA, verdict: "meta_atingida", evidenceGrade: "pre_pos", reason: "Tentativa conclusiva sob D9 pendente" }, d);
    expect(conclusive).toMatchObject({ accepted: false, reason: "governance_pending" });
    expect(data.verdicts).toHaveLength(1);
  });

  test("contrato das server functions: requestId e expectedVerdictId são obrigatórios; observação é uma OU outra forma", () => {
    const base = { accessToken: "token-de-teste-123", itemId: "11111111-1111-4111-8111-111111111111", verdict: "inconclusiva", evidenceGrade: "descritiva" };
    expect(ivoEfficacySchemas.verdict.safeParse(base).success).toBe(false);
    expect(ivoEfficacySchemas.verdict.safeParse({ ...base, requestId: "11111111-1111-4111-8111-111111111112", expectedVerdictId: null }).success).toBe(true);
    expect(ivoEfficacySchemas.verdict.safeParse({ ...base, requestId: "nao-e-uuid", expectedVerdictId: null }).success).toBe(false);
    const obsBase = { accessToken: "token-de-teste-123", itemId: base.itemId };
    expect(ivoEfficacySchemas.observation.safeParse({ ...obsBase, observedOn: "2026-11-15", value: 3.2 }).success).toBe(true);
    expect(ivoEfficacySchemas.observation.safeParse({ ...obsBase, cycleKey: "2027-T1" }).success).toBe(true);
    expect(ivoEfficacySchemas.observation.safeParse({ ...obsBase, cycleKey: "2027-T1", value: 3.2 }).success).toBe(false); // valor do cliente em leitura publicada
    expect(ivoEfficacySchemas.observation.safeParse({ ...obsBase, cycleKey: "2027-T5" }).success).toBe(false);
    expect(ivoEfficacySchemas.observation.safeParse({ ...obsBase, cycleKey: "2027-T1", orgId: "org-alfa" }).success).toBe(false);
  });
});
