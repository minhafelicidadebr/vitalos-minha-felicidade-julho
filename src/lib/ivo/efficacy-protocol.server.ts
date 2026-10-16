// IVO C8 — protocolo de eficácia: rascunho → registrado → observação → parecer.
//
// Spec: docs/vitalos/specs/efficacy-protocol-c8.md. Persistência: migration
// 20261005120000 (tabelas efficacy_*; escrita somente por service_role).
//
// Regras desta camada (todas no servidor):
//   · mesma autorização do ledger (capability + sessão + papel + organização);
//   · nenhum orgId do cliente; posse do item conferida antes de qualquer escrita;
//   · protocolo INCOMPLETO permanece em rascunho (persistível); registrar exige
//     o contrato completo (validateEfficacyProtocol) — e o banco repete a regra;
//   · NUNCA persiste valor de leitura publicada: só referência; valores ausentes
//     continuam ausentes (nada vira zero);
//   · o estado da AÇÃO não é entrada da avaliação;
//   · parecer CONCLUSIVO exige D9 aprovada (registro canônico, ou override de
//     teste identificado em runtime local descartável); sem isso só "inconclusiva";
//   · resolução de valores de leituras publicadas de outros ciclos ainda não
//     existe: pareceres conclusivos e observações sobre `leitura_publicada` ficam
//     indisponíveis com motivo explícito (PI do roadmap).
import { authorizeLedger, ledgerOf, type FibtActionLoopDeps } from "./fibt-action-loop.server";
import {
  PUBLISHED_UNAVAILABLE_MESSAGE,
  createPublishedReadingResolver,
  isCycleAfter,
  listObservationCycles,
  type PublishedReadingDeps,
  type PublishedReadingOutcome,
} from "./published-reading.server";
import { isConclusiveAllowed, resolveEfficacyGovernanceGate, type GovernanceGate } from "./ivo-governance-gate.server";
import { efficacyIssueLabel } from "./efficacy-labels";
import { todayInSaoPaulo } from "./local-date";
import {
  EFFICACY_PROTOCOL_CONTRACT,
  EFFICACY_STATE_LABEL,
  assessObservation,
  checkComparability,
  deriveEfficacyState,
  isIsoDate,
  validateEfficacyProtocol,
  validateVerdict,
  windowStatus,
  type Assessment,
  type EfficacyObservation,
  type EfficacyProtocol,
  type EvidenceGrade,
  type PublicationRef,
  type VerdictInput,
} from "@/engine/ivo/efficacy-protocol";
import { normalizeCycleKey } from "@/domain/ivo/cycle-key";
import { getFibtManifest } from "@/domain/instruments/fibt/fibt-instrument";
import type {
  EfficacyAssessmentView,
  EfficacyGovernanceView,
  EfficacyItemView,
  EfficacyObservationView,
  EfficacyProtocolFields,
  EfficacyProtocolView,
  EfficacyVerdictView,
  EfficacyWriteOutcome,
  LoadEfficacyOutcome,
  PublishedItemView,
  PublishedResolutionView,
} from "./ivo-views";
import { FIBT_SCALE_MAX, FIBT_SCALE_MIN } from "@/domain/instruments/fibt/fibt-instrument-types";

// ─── Linhas e store ─────────────────────────────────────────────────────────
export interface EfficacyProtocolRow extends EfficacyProtocolFields {
  id: string;
  orgId: string;
  itemId: string;
  revision: number;
  status: "draft" | "registered";
  supersedesId: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  registeredAt: string | null;
}
export interface EfficacyObservationRow {
  id: string;
  orgId: string;
  protocolId: string;
  observedOn: string;
  value: number | null;
  ref: PublicationRef | null;
  note: string;
  recordedBy: string;
  createdAt: string;
}
export interface EfficacyVerdictRow {
  id: string;
  orgId: string;
  protocolId: string;
  /** Posição na cadeia do protocolo (1, 2, 3…): define o parecer vigente. */
  sequence: number;
  /** Parecer substituído por este (null no primeiro). */
  supersedesId: string | null;
  /** Chave de idempotência da tentativa. */
  requestId: string;
  observationId: string | null;
  verdict: "meta_atingida" | "meta_nao_atingida" | "inconclusiva";
  claimScope: "execucao" | "resultado";
  evidenceGrade: EvidenceGrade;
  observedChange: "melhorou" | "piorou" | "sem_mudanca" | "nao_comparavel";
  targetReached: boolean | null;
  attributionStatus: "nao_avaliada" | "nao_sustentada" | "sustentada_por_desenho";
  attributionDesign: string | null;
  reason: string;
  limitations: string[];
  reviewerUserId: string;
  reviewerRole: string;
  governanceDecision: string;
  governanceState: string;
  governanceSource: "registro_canonico" | "teste_sintetico";
  createdAt: string;
}
export interface EfficacyData {
  protocols: EfficacyProtocolRow[];
  observations: EfficacyObservationRow[];
  verdicts: EfficacyVerdictRow[];
}
export interface StoreWrite {
  accepted: boolean;
  reason: string | null;
  id: string | null;
}
export type NewProtocol = Omit<EfficacyProtocolRow, "id" | "createdAt" | "updatedAt" | "registeredAt">;
export interface EfficacyStore {
  load(orgId: string): Promise<EfficacyData>;
  insertProtocol(row: NewProtocol): Promise<StoreWrite>;
  updateProtocol(orgId: string, id: string, patch: Partial<EfficacyProtocolFields> | { status: "registered" }): Promise<StoreWrite>;
  insertObservation(row: Omit<EfficacyObservationRow, "id" | "createdAt">): Promise<StoreWrite>;
  insertVerdict(row: Omit<EfficacyVerdictRow, "id" | "createdAt">): Promise<StoreWrite>;
  /** Leitura publicada que originou a ação: REFERÊNCIA + onda e fator-fonte (nunca valor). */
  sourceOf(orgId: string, itemId: string): Promise<ActionSource | null>;
}
/** Origem FIB-T da ação, derivada do banco (nunca do cliente). */
export interface ActionSource {
  ref: PublicationRef;
  waveId: string;
  factorId: string;
}
export interface EfficacyDeps extends FibtActionLoopDeps {
  efficacy?: EfficacyStore;
  governance?: () => GovernanceGate;
  /** Resolução de leituras publicadas (PI-14): consulta Q2 e ondas da organização. */
  published?: PublishedReadingDeps;
}

export const EMPTY_FIELDS: EfficacyProtocolFields = {
  objective: null,
  indicatorLabel: null,
  indicatorKind: null,
  indicatorOrigin: null,
  unit: null,
  direction: null,
  baselineObservedOn: null,
  baselinePopulation: null,
  baselineSource: null,
  baselineValue: null,
  baselineRef: null,
  targetKind: null,
  targetValue: null,
  targetCriterion: null,
  meaningfulDifference: null,
  windowStart: null,
  windowEnd: null,
  source: null,
  comparisonRule: null,
  responsibleRole: null,
  reviewerRole: null,
  limitations: [],
};

const REASON_MESSAGE: Record<string, string> = {
  item_not_found: "Ação não encontrada nesta organização.",
  protocol_not_found: "Esta ação ainda não tem protocolo registrado.",
  protocol_registered_use_revision: "O protocolo já foi registrado. Inicie uma nova revisão para alterá-lo.",
  draft_not_found: "Não há rascunho de protocolo para esta ação.",
  draft_already_open: "Já existe um rascunho aberto para esta ação.",
  nothing_to_revise: "Só é possível revisar um protocolo já registrado.",
  protocol_incomplete: "O protocolo está incompleto. Ele permanece em rascunho.",
  source_reference_unavailable: "Não foi possível derivar a referência da leitura publicada que originou a ação.",
  published_reading_unavailable: "Não há leitura publicada elegível para esta referência. Nada foi gravado.",
  invalid_cycle: "Informe o ciclo no formato AAAA-Tn (por exemplo, 2027-T1).",
  cycle_required: "Escolha o ciclo da leitura publicada a observar.",
  cycle_not_applicable: "Este protocolo usa medida da organização: informe data e valor, não um ciclo.",
  same_cycle_as_baseline: "A leitura observada precisa ser de um ciclo diferente do da linha de base.",
  cycle_not_after_baseline: "A leitura observada precisa ser de um ciclo posterior ao da linha de base.",
  observation_not_comparable: "A leitura desse ciclo não é comparável com a linha de base segundo a regra do protocolo. Nada foi gravado.",
  observation_already_recorded: "Já existe observação da leitura publicada desse ciclo neste protocolo.",
  verdict_conflict: "Outro parecer foi emitido para este protocolo enquanto você preparava o seu. Recarregue, leia o parecer vigente e decida de novo.",
  request_id_reused: "Este identificador de envio já foi usado em outro parecer.",
  replacement_needs_reason: "Para substituir um parecer, registre o motivo (pelo menos 10 caracteres).",
  governance_pending:
    "A decisão D9 (parâmetros do protocolo de eficácia) ainda não foi aprovada. Nesta fase só o parecer 'inconclusiva' é aceito; o protocolo pode ser preparado e registrado.",
  invalid_date: "Data inválida ou no futuro.",
  invalid_value: "Informe um valor numérico.",
  observation_outside_window: "A observação está fora da janela do protocolo.",
  observation_not_found: "Observação não encontrada neste protocolo.",
  reviewer_not_independent: "O parecer deve ser emitido por pessoa diferente de quem criou o protocolo.",
  verdict_invalid: "O parecer não é coerente com o protocolo e o cálculo.",
  protocol_registered_is_immutable: "O protocolo registrado não pode ser alterado.",
  db_error: "O registro não pôde ser gravado agora. Nada foi alterado.",
};
function rejected(reason: string, errors: readonly string[] = []): EfficacyWriteOutcome {
  const detail = errors.length > 0 ? ` ${errors.map(efficacyIssueLabel).join(" ")}` : "";
  return { ok: true, accepted: false, reason, message: `${REASON_MESSAGE[reason] ?? REASON_MESSAGE.db_error}${detail}`, errors: [...errors] };
}

/** Traduz erros do banco (gatilhos/CHECKs da migration) em motivos estáveis. */
export function mapEfficacyDbError(error: { code?: string; message?: string } | null | undefined): string {
  const message = error?.message ?? "";
  if (message.includes("efficacy_protocol_registered_is_immutable")) return "protocol_registered_is_immutable";
  if (message.includes("efficacy_observation_outside_window")) return "observation_outside_window";
  if (message.includes("efficacy_verdict_reviewer_must_be_independent")) return "reviewer_not_independent";
  if (message.includes("efficacy_protocols_registered_complete")) return "protocol_incomplete";
  if (message.includes("efficacy_observation_reference_not_comparable")) return "observation_not_comparable";
  if (message.includes("efficacy_observation_cycle_not_after_baseline")) return "cycle_not_after_baseline";
  if (message.includes("efficacy_observations_one_reading_per_cycle")) return "observation_already_recorded";
  // Cadeia de pareceres: qualquer disputa pela mesma posição (sequence/request_id/sucessor) é conflito de vigência.
  if (
    message.includes("efficacy_verdicts_protocol_sequence_key") ||
    message.includes("efficacy_verdicts_protocol_request_key") ||
    message.includes("efficacy_verdict_sequence_conflict") ||
    message.includes("efficacy_verdict_chain_invalid")
  ) {
    return "verdict_conflict";
  }
  if (error?.code === "23505") return "draft_already_open";
  return "db_error";
}

/** Rejeição com mensagem própria (ex.: motivo de indisponibilidade da leitura publicada). */
function rejectedWith(reason: string, message: string, errors: readonly string[] = []): EfficacyWriteOutcome {
  return { ok: true, accepted: false, reason, message, errors: [...errors] };
}

// ─── Conversões puras ───────────────────────────────────────────────────────
const clean = (v: string | null | undefined): string | null => {
  const t = v?.trim();
  return t ? t : null;
};

/** Monta o protocolo do motor a partir de um rascunho (campos ausentes viram pendências). */
export function draftToEngine(row: EfficacyProtocolFields & { revision: number }): { protocol: EfficacyProtocol; missing: string[] } {
  const missing: string[] = [];
  if (!row.indicatorKind) missing.push("tipo_de_indicador_ausente");
  if (!row.indicatorOrigin) missing.push("origem_ausente");
  if (!row.comparisonRule) missing.push("regra_de_comparacao_ausente");
  const protocol: EfficacyProtocol = {
    contractVersion: EFFICACY_PROTOCOL_CONTRACT,
    revision: row.revision,
    objective: row.objective ?? "",
    indicator: {
      label: row.indicatorLabel ?? "",
      kind: row.indicatorKind ?? "resultado",
      origin: row.indicatorOrigin ?? "medida_da_organizacao",
      unit: row.unit ?? "",
      direction: row.direction,
    },
    baseline:
      row.baselineObservedOn || row.baselinePopulation || row.baselineSource || row.baselineValue !== null || row.baselineRef
        ? {
          observedOn: row.baselineObservedOn ?? "",
          population: row.baselinePopulation ?? "",
          source: row.baselineSource ?? "",
          value: row.baselineValue,
          ref: row.baselineRef,
        }
        : null,
    target:
      row.targetKind === "numerico" && row.targetValue !== null
        ? { kind: "numerico", value: row.targetValue }
        : row.targetKind === "qualitativo"
          ? { kind: "qualitativo", criterion: row.targetCriterion ?? "" }
          : null,
    meaningfulDifference: row.meaningfulDifference,
    window: { start: row.windowStart ?? "", end: row.windowEnd ?? "" },
    source: row.source ?? "",
    comparisonRule: {
      sameCohort: row.comparisonRule?.sameCohort ?? false,
      sameInstrumentVersion: row.comparisonRule?.sameInstrumentVersion ?? false,
      sameCalculationVersion: row.comparisonRule?.sameCalculationVersion ?? false,
      requirePublished: true,
    },
    responsibleRole: row.responsibleRole ?? "",
    reviewerRole: row.reviewerRole ?? "",
    limitations: row.limitations,
  };
  return { protocol, missing };
}

/** O que falta para registrar o rascunho (vazio ⇒ pode registrar). Nunca inventa valor. */
export function registrationIssues(row: EfficacyProtocolFields & { revision: number }): string[] {
  const { protocol, missing } = draftToEngine(row);
  const result = validateEfficacyProtocol(protocol);
  const errors = result.ok ? [] : [...result.errors];
  if (protocol.indicator.kind === "resultado" && row.targetKind === "numerico" && row.targetValue === null) {
    errors.push("meta_numerica_invalida");
  }
  return [...new Set([...missing, ...errors])];
}

function fieldsOf(row: EfficacyProtocolRow): EfficacyProtocolFields {
  const { objective, indicatorLabel, indicatorKind, indicatorOrigin, unit, direction, baselineObservedOn, baselinePopulation, baselineSource, baselineValue, baselineRef, targetKind, targetValue, targetCriterion, meaningfulDifference, windowStart, windowEnd, source, comparisonRule, responsibleRole, reviewerRole, limitations } = row;
  return { objective, indicatorLabel, indicatorKind, indicatorOrigin, unit, direction, baselineObservedOn, baselinePopulation, baselineSource, baselineValue, baselineRef, targetKind, targetValue, targetCriterion, meaningfulDifference, windowStart, windowEnd, source, comparisonRule, responsibleRole, reviewerRole, limitations };
}
const protocolView = (row: EfficacyProtocolRow): EfficacyProtocolView => ({
  ...fieldsOf(row),
  id: row.id,
  itemId: row.itemId,
  revision: row.revision,
  status: row.status,
  supersedesId: row.supersedesId,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
  registeredAt: row.registeredAt,
});
const observationView = (o: EfficacyObservationRow): EfficacyObservationView => ({
  id: o.id,
  protocolId: o.protocolId,
  observedOn: o.observedOn,
  value: o.value,
  ref: o.ref,
  note: o.note,
  recordedAt: o.createdAt,
});
const verdictView = (v: EfficacyVerdictRow, current: boolean): EfficacyVerdictView => ({
  id: v.id,
  protocolId: v.protocolId,
  sequence: v.sequence,
  supersedesId: v.supersedesId,
  current,
  observationId: v.observationId,
  verdict: v.verdict,
  claimScope: v.claimScope,
  evidenceGrade: v.evidenceGrade,
  observedChange: v.observedChange,
  targetReached: v.targetReached,
  attribution: { status: v.attributionStatus, design: v.attributionDesign },
  reason: v.reason,
  limitations: v.limitations,
  reviewerRole: v.reviewerRole,
  governance: { decision: v.governanceDecision, state: v.governanceState, source: v.governanceSource },
  createdAt: v.createdAt,
});

const byRecency = <T extends { createdAt: string }>(a: T, b: T) => a.createdAt.localeCompare(b.createdAt);
/** Observação mais recente: data do fato, depois registro, depois id (desempate determinístico; nunca "chegou por último"). */
const latestObservation = (list: EfficacyObservationRow[]): EfficacyObservationRow | null =>
  [...list].sort((a, b) => a.observedOn.localeCompare(b.observedOn) || byRecency(a, b) || a.id.localeCompare(b.id)).at(-1) ?? null;

/** Cadeia de pareceres de UM protocolo, em ordem de sequence. O último é o VIGENTE. */
const verdictChain = (verdicts: EfficacyVerdictRow[], orgId: string, protocolId: string): EfficacyVerdictRow[] =>
  verdicts.filter((v) => v.orgId === orgId && v.protocolId === protocolId).sort((a, b) => a.sequence - b.sequence);

function engineObservation(o: EfficacyObservationRow): EfficacyObservation {
  return { id: o.id, observedOn: o.observedOn, value: o.value, ref: o.ref };
}

/** Valores de leitura publicada resolvidos NA LEITURA para um item (nunca persistidos). */
export interface PublishedContext {
  view: PublishedItemView;
  baselineValue: number | null;
  observedValues: Record<string, number | null>;
}

/** Cálculo da observação mais recente. Em leitura publicada só com os valores resolvidos na leitura. */
function assessLatest(registered: EfficacyProtocolRow, observations: EfficacyObservationRow[], ctx: PublishedContext | null): EfficacyAssessmentView | null {
  const latest = latestObservation(observations);
  if (!latest) return null;
  let baselineValue: number | null;
  let observedValue: number | null;
  if (registered.indicatorOrigin === "medida_da_organizacao") {
    baselineValue = registered.baselineValue;
    observedValue = latest.value;
  } else {
    if (!ctx) return null;
    baselineValue = ctx.baselineValue;
    observedValue = ctx.observedValues[latest.id] ?? null;
  }
  const { protocol } = draftToEngine(registered);
  const a = assessObservation({ protocol, observation: engineObservation(latest), baselineValue, observedValue });
  return {
    observationId: latest.id,
    observedChange: a.observedChange,
    delta: a.delta,
    changeIsDescriptiveOnly: a.changeIsDescriptiveOnly,
    targetReached: a.targetReached,
    // "Comparável" só quando as referências conferem E os dois valores foram resolvidos na leitura.
    comparable: a.comparability.comparable && !a.reasons.includes("baseline_sem_valor_resolvido") && !a.reasons.includes("valor_observado_ausente"),
    reasons: [...a.reasons],
  };
}

export function buildEfficacyItemViews(
  data: EfficacyData,
  orgId: string,
  today: string,
  published: ReadonlyMap<string, PublishedContext> = new Map(),
): EfficacyItemView[] {
  const protocols = data.protocols.filter((p) => p.orgId === orgId);
  const itemIds = [...new Set(protocols.map((p) => p.itemId))];
  return itemIds.map((itemId): EfficacyItemView => {
    const own = protocols.filter((p) => p.itemId === itemId).sort((a, b) => a.revision - b.revision);
    const draft = own.find((p) => p.status === "draft") ?? null;
    const registeredList = own.filter((p) => p.status === "registered");
    const registered = registeredList.at(-1) ?? null;
    const observations = registered ? data.observations.filter((o) => o.orgId === orgId && o.protocolId === registered.id) : [];
    // Vigência: último da CADEIA (sequence) do protocolo vigente — não o "mais recente por horário".
    const chain = registered ? verdictChain(data.verdicts, orgId, registered.id) : [];
    const verdictRow = chain.at(-1) ?? null;
    const ctx = published.get(itemId) ?? null;
    const engine = registered ? draftToEngine(registered).protocol : null;
    const state = deriveEfficacyState({
      protocol: engine,
      observations,
      verdict: verdictRow && registered ? { verdict: verdictRow.verdict, protocolRevision: registered.revision } : null,
    });
    return {
      itemId,
      draft: draft ? protocolView(draft) : null,
      registered: registered ? protocolView(registered) : null,
      previousRevisions: Math.max(0, registeredList.length - 1),
      observations: observations.sort((a, b) => a.observedOn.localeCompare(b.observedOn) || byRecency(a, b)).map(observationView),
      verdict: verdictRow ? verdictView(verdictRow, true) : null,
      verdictHistory: chain.map((v) => verdictView(v, v.id === verdictRow?.id)),
      published: ctx ? ctx.view : null,
      state,
      stateLabel: EFFICACY_STATE_LABEL[state],
      windowStatus: engine ? windowStatus(engine, today) : null,
      registrationIssues: draft ? registrationIssues(draft) : [],
      assessment: registered ? assessLatest(registered, observations, ctx) : null,
    };
  });
}

const toResolutionView = (r: PublishedReadingOutcome, cycleKey: string): PublishedResolutionView =>
  r.state === "resolved"
    ? { state: "resolved", value: r.value, publishedAt: r.publishedAt, cycleKey }
    : { state: "unavailable", reason: r.reason, message: r.message };

/**
 * Resolve, NA LEITURA, as referências de cada protocolo registrado sobre leitura publicada.
 * Os valores vivem só nesta estrutura (resposta e cálculo); nada volta ao banco.
 */
async function buildPublishedContexts(data: EfficacyData, orgId: string, store: EfficacyStore, deps: EfficacyDeps): Promise<Map<string, PublishedContext>> {
  const out = new Map<string, PublishedContext>();
  const resolve = createPublishedReadingResolver(deps.published);
  const latestByItem = new Map<string, EfficacyProtocolRow>();
  for (const p of data.protocols) {
    if (p.orgId !== orgId || p.status !== "registered") continue;
    const cur = latestByItem.get(p.itemId);
    if (!cur || p.revision > cur.revision) latestByItem.set(p.itemId, p);
  }
  const manifestFactors = getFibtManifest().factors;
  await Promise.all(
    [...latestByItem.values()]
      .filter((p) => p.indicatorOrigin === "leitura_publicada" && p.baselineRef)
      .map(async (p) => {
        const ref = p.baselineRef!;
        const source = await store.sourceOf(orgId, p.itemId);
        if (!source) return;
        const base = { orgId, instrumentVersion: ref.instrumentVersion, calculationVersion: ref.calculationVersion, factorId: source.factorId };
        const [baseline, cycles] = await Promise.all([
          resolve({ ...base, cohortKey: ref.cohortKey, cycleKey: ref.cycleKey, waveId: source.waveId }),
          listObservationCycles(orgId, ref.cycleKey, deps.published).catch(() => []),
        ]);
        const observedValues: Record<string, number | null> = {};
        const observations: Record<string, PublishedResolutionView> = {};
        for (const o of data.observations.filter((x) => x.orgId === orgId && x.protocolId === p.id && x.ref)) {
          const r = await resolve({ ...base, cohortKey: o.ref!.cohortKey, cycleKey: o.ref!.cycleKey, instrumentVersion: o.ref!.instrumentVersion, calculationVersion: o.ref!.calculationVersion });
          observations[o.id] = toResolutionView(r, o.ref!.cycleKey);
          observedValues[o.id] = r.state === "resolved" ? r.value : null;
        }
        out.set(p.itemId, {
          view: {
            factorId: source.factorId,
            factorName: manifestFactors.find((f) => f.id === source.factorId)?.name ?? source.factorId,
            cohortKey: ref.cohortKey,
            scale: { min: FIBT_SCALE_MIN, max: FIBT_SCALE_MAX },
            baseline: toResolutionView(baseline, ref.cycleKey),
            observationCycles: cycles,
            observations,
          },
          baselineValue: baseline.state === "resolved" ? baseline.value : null,
          observedValues,
        });
      }),
  );
  return out;
}

function governanceView(gate: GovernanceGate): EfficacyGovernanceView {
  const allowed = isConclusiveAllowed(gate);
  return {
    decisionId: "D9",
    state: gate.state,
    source: gate.source,
    conclusiveAllowed: allowed,
    reason: allowed ? null : REASON_MESSAGE.governance_pending!,
  };
}

// ─── Leituras e escritas ────────────────────────────────────────────────────
const storeOf = (deps: EfficacyDeps): EfficacyStore => deps.efficacy ?? createSupabaseEfficacyStore();
const gateOf = (deps: EfficacyDeps): GovernanceGate => (deps.governance ?? (() => resolveEfficacyGovernanceGate()))();
const todayOf = (deps: EfficacyDeps): string => todayInSaoPaulo((deps.now ?? (() => new Date()))());

export async function loadEfficacyForSession(input: { accessToken?: string }, deps: EfficacyDeps = {}): Promise<LoadEfficacyOutcome> {
  const auth = await authorizeLedger(input.accessToken, deps);
  if (!auth.ok) return auth;
  try {
    const store = storeOf(deps);
    const data = await store.load(auth.orgId);
    const published = await buildPublishedContexts(data, auth.orgId, store, deps);
    return { ok: true, items: buildEfficacyItemViews(data, auth.orgId, todayOf(deps), published), governance: governanceView(gateOf(deps)) };
  } catch {
    return { ok: false, category: "backend", error: "Os protocolos de eficácia não puderam ser carregados agora." };
  }
}

async function authorizeItem(accessToken: string | undefined, itemId: string, deps: EfficacyDeps) {
  const auth = await authorizeLedger(accessToken, deps);
  if (!auth.ok) return { fail: auth as EfficacyWriteOutcome, auth: null, item: null } as const;
  const item = await ledgerOf(deps).findItem(auth.orgId, itemId);
  if (!item || item.orgId !== auth.orgId || item.sourceLensId !== "fibt") return { fail: rejected("item_not_found"), auth: null, item: null } as const;
  return { fail: null, auth, item } as const;
}

const toWrite = (r: StoreWrite): EfficacyWriteOutcome =>
  r.accepted ? { ok: true, accepted: true, id: r.id } : rejected(r.reason ?? "db_error");
const replayOf = (id: string): EfficacyWriteOutcome => ({ ok: true, accepted: true, id, replayed: true });

/** Normaliza o rascunho: valor de leitura publicada nunca é mantido; referência só em leitura publicada. */
export function normalizeDraftFields(fields: EfficacyProtocolFields): EfficacyProtocolFields {
  const next: EfficacyProtocolFields = {
    ...fields,
    objective: clean(fields.objective),
    indicatorLabel: clean(fields.indicatorLabel),
    unit: clean(fields.unit),
    baselinePopulation: clean(fields.baselinePopulation),
    baselineSource: clean(fields.baselineSource),
    targetCriterion: clean(fields.targetCriterion),
    source: clean(fields.source),
    responsibleRole: clean(fields.responsibleRole),
    reviewerRole: clean(fields.reviewerRole),
    limitations: fields.limitations.map((l) => l.trim()).filter(Boolean),
  };
  if (next.indicatorOrigin === "leitura_publicada") next.baselineValue = null;
  if (next.indicatorOrigin === "medida_da_organizacao") next.baselineRef = null;
  if (next.targetKind === "numerico") next.targetCriterion = null;
  if (next.targetKind === "qualitativo") next.targetValue = null;
  return next;
}

export async function saveEfficacyDraft(
  input: { accessToken?: string; itemId: string; fields: Partial<EfficacyProtocolFields>; useSourceAsBaseline?: boolean },
  deps: EfficacyDeps = {},
): Promise<EfficacyWriteOutcome> {
  const a = await authorizeItem(input.accessToken, input.itemId, deps);
  if (a.fail) return a.fail;
  const store = storeOf(deps);
  try {
    const data = await store.load(a.auth.orgId);
    const own = data.protocols.filter((p) => p.itemId === input.itemId && p.orgId === a.auth.orgId);
    const draft = own.find((p) => p.status === "draft");
    if (!draft && own.some((p) => p.status === "registered")) return rejected("protocol_registered_use_revision");
    const merged = normalizeDraftFields({ ...(draft ? fieldsOf(draft) : EMPTY_FIELDS), ...input.fields });
    if (input.useSourceAsBaseline && merged.indicatorOrigin === "leitura_publicada") {
      const source = await store.sourceOf(a.auth.orgId, input.itemId);
      if (!source) return rejected("source_reference_unavailable");
      merged.baselineRef = source.ref;
      merged.baselineValue = null;
    }
    if (draft) return toWrite(await store.updateProtocol(a.auth.orgId, draft.id, merged));
    return toWrite(
      await store.insertProtocol({ ...merged, orgId: a.auth.orgId, itemId: input.itemId, revision: 1, status: "draft", supersedesId: null, createdBy: a.auth.userId }),
    );
  } catch {
    return rejected("db_error");
  }
}

export async function startEfficacyRevision(input: { accessToken?: string; itemId: string }, deps: EfficacyDeps = {}): Promise<EfficacyWriteOutcome> {
  const a = await authorizeItem(input.accessToken, input.itemId, deps);
  if (a.fail) return a.fail;
  try {
    const data = await storeOf(deps).load(a.auth.orgId);
    const own = data.protocols.filter((p) => p.itemId === input.itemId && p.orgId === a.auth.orgId).sort((x, y) => x.revision - y.revision);
    if (own.some((p) => p.status === "draft")) return rejected("draft_already_open");
    const latest = own.at(-1);
    if (!latest || latest.status !== "registered") return rejected("nothing_to_revise");
    return toWrite(
      await storeOf(deps).insertProtocol({ ...fieldsOf(latest), orgId: a.auth.orgId, itemId: input.itemId, revision: latest.revision + 1, status: "draft", supersedesId: latest.id, createdBy: a.auth.userId }),
    );
  } catch {
    return rejected("db_error");
  }
}

export async function registerEfficacyProtocol(input: { accessToken?: string; itemId: string }, deps: EfficacyDeps = {}): Promise<EfficacyWriteOutcome> {
  const a = await authorizeItem(input.accessToken, input.itemId, deps);
  if (a.fail) return a.fail;
  const store = storeOf(deps);
  try {
    const data = await store.load(a.auth.orgId);
    const draft = data.protocols.find((p) => p.itemId === input.itemId && p.orgId === a.auth.orgId && p.status === "draft");
    if (!draft) return rejected("draft_not_found");
    const issues = registrationIssues(draft);
    if (issues.length > 0) return rejected("protocol_incomplete", issues);
    return toWrite(await store.updateProtocol(a.auth.orgId, draft.id, { status: "registered" }));
  } catch {
    return rejected("db_error");
  }
}

function registeredOf(data: EfficacyData, orgId: string, itemId: string): EfficacyProtocolRow | null {
  return data.protocols.filter((p) => p.orgId === orgId && p.itemId === itemId && p.status === "registered").sort((x, y) => x.revision - y.revision).at(-1) ?? null;
}

/**
 * Observação de um protocolo registrado. Duas formas, nunca misturadas:
 *   · `medida_da_organizacao`: `{ observedOn, value }` informados pela organização;
 *   · `leitura_publicada`: `{ cycleKey }` — o SERVIDOR resolve a publicação elegível desse ciclo
 *     (PI-14), deriva a data do fato da publicação e grava SÓ a referência (nenhum valor).
 */
export interface ObservationRequest {
  accessToken?: string;
  itemId: string;
  observedOn?: string;
  value?: number;
  note?: string;
  cycleKey?: string;
}

async function recordPublishedObservation(
  input: ObservationRequest,
  registered: EfficacyProtocolRow,
  data: EfficacyData,
  auth: { orgId: string; userId: string },
  store: EfficacyStore,
  deps: EfficacyDeps,
): Promise<EfficacyWriteOutcome> {
  const baseline = registered.baselineRef;
  if (!baseline || !registered.comparisonRule) return rejected("source_reference_unavailable");
  if (input.value !== undefined || input.observedOn !== undefined) return rejected("cycle_required");
  if (!input.cycleKey) return rejected("cycle_required");
  const cycleKey = normalizeCycleKey(input.cycleKey);
  if (!cycleKey) return rejected("invalid_cycle");
  if (cycleKey === baseline.cycleKey) return rejected("same_cycle_as_baseline");
  if (!isCycleAfter(cycleKey, baseline.cycleKey)) return rejected("cycle_not_after_baseline");

  // Reenvio: a leitura desse ciclo já foi registrada neste protocolo ⇒ sucesso idempotente, sem duplicar.
  const existing = data.observations.find((o) => o.orgId === auth.orgId && o.protocolId === registered.id && o.ref?.cycleKey === cycleKey);
  if (existing) return replayOf(existing.id);

  const source = await store.sourceOf(auth.orgId, input.itemId);
  if (!source) return rejected("source_reference_unavailable");
  const resolved = await createPublishedReadingResolver(deps.published)({
    orgId: auth.orgId,
    cohortKey: baseline.cohortKey,
    cycleKey,
    instrumentVersion: baseline.instrumentVersion,
    calculationVersion: baseline.calculationVersion,
    factorId: source.factorId,
  });
  if (resolved.state === "unavailable") return rejectedWith("published_reading_unavailable", resolved.message, [resolved.reason]);

  // Resolver não aprova comparabilidade: a regra DO PROTOCOLO é conferida sobre as referências.
  const comparability = checkComparability(baseline, resolved.ref, { ...registered.comparisonRule, requirePublished: true });
  if (!comparability.comparable) return rejected("observation_not_comparable", comparability.reasons);

  // A data do fato é a da PUBLICAÇÃO (civil, America/Sao_Paulo) — nunca digitada.
  const observedOn = todayInSaoPaulo(new Date(resolved.publishedAt));
  if (observedOn < (registered.windowStart ?? "") || observedOn > (registered.windowEnd ?? "")) {
    return rejectedWith("observation_outside_window", `A leitura de ${cycleKey} foi publicada em ${observedOn.split("-").reverse().join("/")}, fora da janela do protocolo.`);
  }
  const write = await store.insertObservation({
    orgId: auth.orgId, protocolId: registered.id, observedOn, value: null, ref: resolved.ref, note: (input.note ?? "").trim(), recordedBy: auth.userId,
  });
  if (!write.accepted && write.reason === "observation_already_recorded") {
    // Corrida entre dois envios do mesmo ciclo: o índice único decidiu; devolve o que ficou.
    const again = (await store.load(auth.orgId)).observations.find((o) => o.protocolId === registered.id && o.ref?.cycleKey === cycleKey);
    if (again) return replayOf(again.id);
  }
  return toWrite(write);
}

export async function recordEfficacyObservation(input: ObservationRequest, deps: EfficacyDeps = {}): Promise<EfficacyWriteOutcome> {
  const a = await authorizeItem(input.accessToken, input.itemId, deps);
  if (a.fail) return a.fail;
  const store = storeOf(deps);
  try {
    const data = await store.load(a.auth.orgId);
    const registered = registeredOf(data, a.auth.orgId, input.itemId);
    if (!registered) return rejected("protocol_not_found");
    if (registered.indicatorOrigin === "leitura_publicada") return recordPublishedObservation(input, registered, data, a.auth, store, deps);
    if (input.cycleKey !== undefined) return rejected("cycle_not_applicable");
    if (input.observedOn === undefined || input.value === undefined) return rejected("invalid_value");
    if (!isIsoDate(input.observedOn) || input.observedOn > todayOf(deps)) return rejected("invalid_date");
    if (!Number.isFinite(input.value)) return rejected("invalid_value");
    if (input.observedOn < (registered.windowStart ?? "") || input.observedOn > (registered.windowEnd ?? "")) return rejected("observation_outside_window");
    return toWrite(
      await store.insertObservation({ orgId: a.auth.orgId, protocolId: registered.id, observedOn: input.observedOn, value: input.value, ref: null, note: (input.note ?? "").trim(), recordedBy: a.auth.userId }),
    );
  } catch {
    return rejected("db_error");
  }
}

export interface VerdictRequest {
  accessToken?: string;
  itemId: string;
  verdict: "meta_atingida" | "meta_nao_atingida" | "inconclusiva";
  evidenceGrade: EvidenceGrade;
  attribution?: { status: "nao_avaliada" | "nao_sustentada" | "sustentada_por_desenho"; design?: string };
  reason?: string;
  limitations?: string[];
  /** Só para meta QUALITATIVA: o revisor declara se foi atingida. */
  qualitativeTargetReached?: boolean | null;
  /**
   * Chave de idempotência DESTA tentativa (uuid gerado pelo cliente). Reenvio com a mesma chave
   * devolve o mesmo parecer (`replayed`), sem duplicar; a mesma chave em outro parecer é recusada.
   */
  requestId: string;
  /**
   * Parecer vigente que o revisor VIU (null = nenhum). Se o vigente for outro, nada é gravado
   * (`verdict_conflict`): ninguém substitui um parecer que não leu, e dois envios concorrentes
   * sobre o mesmo vigente não produzem dois sucessores.
   */
  expectedVerdictId: string | null;
}

/**
 * REGRA DE VIGÊNCIA (spec C8 §3.1): pareceres são imutáveis e formam uma cadeia por protocolo
 * (sequence 1,2,3…; supersedes_id aponta o substituído). O vigente é o último da cadeia do
 * protocolo vigente. Quem pode emitir/substituir: administrador da organização que NÃO redigiu
 * nenhuma revisão do protocolo deste item; substituir exige motivo (≥10 caracteres) e, se
 * conclusivo, D9 aprovada. O banco repete tudo (gatilho + UNIQUE), então a corrida é decidida por
 * posição na cadeia, não por horário de chegada.
 */
export async function recordEfficacyVerdict(input: VerdictRequest, deps: EfficacyDeps = {}): Promise<EfficacyWriteOutcome> {
  const a = await authorizeItem(input.accessToken, input.itemId, deps);
  if (a.fail) return a.fail;
  const store = storeOf(deps);
  try {
    const data = await store.load(a.auth.orgId);
    const registered = registeredOf(data, a.auth.orgId, input.itemId);
    if (!registered) return rejected("protocol_not_found");
    // Independência: quem redigiu QUALQUER revisão do protocolo deste item não emite parecer.
    if (data.protocols.some((p) => p.orgId === a.auth.orgId && p.itemId === input.itemId && p.createdBy === a.auth.userId)) {
      return rejected("reviewer_not_independent");
    }
    const chain = verdictChain(data.verdicts, a.auth.orgId, registered.id);
    const sameRequest = chain.find((v) => v.requestId === input.requestId);
    if (sameRequest) {
      return sameRequest.reviewerUserId === a.auth.userId && sameRequest.verdict === input.verdict ? replayOf(sameRequest.id) : rejected("request_id_reused");
    }
    const current = chain.at(-1) ?? null;
    if ((current?.id ?? null) !== (input.expectedVerdictId ?? null)) return rejected("verdict_conflict");
    if (current && (input.reason ?? "").trim().length < 10) return rejected("replacement_needs_reason");

    const gate = gateOf(deps);
    const conclusive = input.verdict !== "inconclusiva";
    if (conclusive && !isConclusiveAllowed(gate)) return rejected("governance_pending");

    const { protocol } = draftToEngine(registered);
    const observation = latestObservation(data.observations.filter((o) => o.orgId === a.auth.orgId && o.protocolId === registered.id));
    let assessment: Assessment | null = null;
    if (observation && registered.indicatorOrigin === "medida_da_organizacao") {
      assessment = assessObservation({ protocol, observation: engineObservation(observation), baselineValue: registered.baselineValue, observedValue: observation.value });
    } else if (observation && registered.indicatorOrigin === "leitura_publicada" && observation.ref && registered.baselineRef) {
      // PI-14: os dois valores são resolvidos AGORA, pela fronteira de publicação; nenhum é persistido.
      const source = await store.sourceOf(a.auth.orgId, input.itemId);
      if (!source) return rejected("source_reference_unavailable");
      const resolve = createPublishedReadingResolver(deps.published);
      const base = { orgId: a.auth.orgId, factorId: source.factorId };
      const [b, o] = await Promise.all([
        resolve({ ...base, cohortKey: registered.baselineRef.cohortKey, cycleKey: registered.baselineRef.cycleKey, instrumentVersion: registered.baselineRef.instrumentVersion, calculationVersion: registered.baselineRef.calculationVersion, waveId: source.waveId }),
        resolve({ ...base, cohortKey: observation.ref.cohortKey, cycleKey: observation.ref.cycleKey, instrumentVersion: observation.ref.instrumentVersion, calculationVersion: observation.ref.calculationVersion }),
      ]);
      if (b.state === "resolved" && o.state === "resolved") {
        assessment = assessObservation({ protocol, observation: engineObservation(observation), baselineValue: b.value, observedValue: o.value });
      } else if (conclusive) {
        const why = b.state === "unavailable" ? b : (o as Extract<PublishedReadingOutcome, { state: "unavailable" }>);
        return rejectedWith("published_reading_unavailable", why.message, [why.reason]);
      }
    }

    const attribution = { status: input.attribution?.status ?? "nao_avaliada", design: input.attribution?.design };
    const targetReached = !conclusive
      ? null
      : protocol.target?.kind === "qualitativo"
        ? (input.qualitativeTargetReached ?? null)
        : (assessment?.targetReached ?? null);
    const verdictInput: VerdictInput = {
      protocolRevision: registered.revision,
      verdict: input.verdict,
      evidenceGrade: input.evidenceGrade,
      observedChange: assessment?.observedChange ?? "nao_comparavel",
      targetReached,
      attribution,
      reason: input.reason ?? "",
      reviewerRole: registered.reviewerRole ?? "",
      limitations: input.limitations ?? [],
    };
    const errors = validateVerdict(protocol, assessment, verdictInput);
    if (errors.length > 0) return rejected("verdict_invalid", errors);

    const write = await store.insertVerdict({
      orgId: a.auth.orgId,
      protocolId: registered.id,
      sequence: (current?.sequence ?? 0) + 1,
      supersedesId: current?.id ?? null,
      requestId: input.requestId,
      observationId: observation?.id ?? null,
      verdict: input.verdict,
      claimScope: protocol.indicator.kind,
      evidenceGrade: input.evidenceGrade,
      observedChange: verdictInput.observedChange,
      targetReached,
      attributionStatus: attribution.status,
      attributionDesign: attribution.design?.trim() || null,
      reason: (input.reason ?? "").trim(),
      limitations: (input.limitations ?? []).map((l) => l.trim()).filter(Boolean),
      reviewerUserId: a.auth.userId,
      reviewerRole: registered.reviewerRole ?? "",
      governanceDecision: gate.decisionId,
      governanceState: gate.state,
      governanceSource: gate.source,
    });
    if (!write.accepted && write.reason === "verdict_conflict") {
      // Perdeu a corrida pela posição na cadeia. Se o vencedor é o MESMO pedido (reenvio concorrente),
      // é sucesso idempotente; se é outro parecer, o revisor precisa reler o vigente.
      const winner = verdictChain((await store.load(a.auth.orgId)).verdicts, a.auth.orgId, registered.id).find((v) => v.requestId === input.requestId);
      if (winner && winner.reviewerUserId === a.auth.userId && winner.verdict === input.verdict) return replayOf(winner.id);
    }
    return toWrite(write);
  } catch {
    return rejected("db_error");
  }
}

// ─── Store Supabase (service_role, sempre filtrada pela organização da sessão) ─
export function createSupabaseEfficacyStore(): EfficacyStore {
  async function admin() {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return supabaseAdmin as any;
  }
  const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));
  const protocolFromDb = (r: Record<string, unknown>): EfficacyProtocolRow => ({
    id: String(r.id),
    orgId: String(r.org_id),
    itemId: String(r.item_id),
    revision: Number(r.revision),
    status: r.status as "draft" | "registered",
    supersedesId: (r.supersedes_id as string | null) ?? null,
    objective: (r.objective as string | null) ?? null,
    indicatorLabel: (r.indicator_label as string | null) ?? null,
    indicatorKind: (r.indicator_kind as EfficacyProtocolRow["indicatorKind"]) ?? null,
    indicatorOrigin: (r.indicator_origin as EfficacyProtocolRow["indicatorOrigin"]) ?? null,
    unit: (r.unit as string | null) ?? null,
    direction: (r.direction as EfficacyProtocolRow["direction"]) ?? null,
    baselineObservedOn: (r.baseline_observed_on as string | null) ?? null,
    baselinePopulation: (r.baseline_population as string | null) ?? null,
    baselineSource: (r.baseline_source as string | null) ?? null,
    baselineValue: num(r.baseline_value),
    baselineRef: (r.baseline_ref as PublicationRef | null) ?? null,
    targetKind: (r.target_kind as EfficacyProtocolRow["targetKind"]) ?? null,
    targetValue: num(r.target_value),
    targetCriterion: (r.target_criterion as string | null) ?? null,
    meaningfulDifference: num(r.meaningful_difference),
    windowStart: (r.window_start as string | null) ?? null,
    windowEnd: (r.window_end as string | null) ?? null,
    source: (r.source as string | null) ?? null,
    comparisonRule: (r.comparison_rule as EfficacyProtocolRow["comparisonRule"]) ?? null,
    responsibleRole: (r.responsible_role as string | null) ?? null,
    reviewerRole: (r.reviewer_role as string | null) ?? null,
    limitations: ((r.limitations as string[] | null) ?? []).map(String),
    createdBy: String(r.created_by),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    registeredAt: (r.registered_at as string | null) ?? null,
  });
  const fieldsToDb = (f: Partial<EfficacyProtocolFields>): Record<string, unknown> => {
    const map: Record<string, string> = {
      objective: "objective", indicatorLabel: "indicator_label", indicatorKind: "indicator_kind", indicatorOrigin: "indicator_origin",
      unit: "unit", direction: "direction", baselineObservedOn: "baseline_observed_on", baselinePopulation: "baseline_population",
      baselineSource: "baseline_source", baselineValue: "baseline_value", baselineRef: "baseline_ref", targetKind: "target_kind",
      targetValue: "target_value", targetCriterion: "target_criterion", meaningfulDifference: "meaningful_difference",
      windowStart: "window_start", windowEnd: "window_end", source: "source", comparisonRule: "comparison_rule",
      responsibleRole: "responsible_role", reviewerRole: "reviewer_role", limitations: "limitations",
    };
    const out: Record<string, unknown> = {};
    for (const [key, column] of Object.entries(map)) {
      if (key in f) {
        const value = (f as Record<string, unknown>)[key];
        out[column] = key === "comparisonRule" && value ? { ...(value as object), requirePublished: true } : value;
      }
    }
    return out;
  };
  const written = (data: { id?: string } | null, error: { code?: string; message?: string } | null): StoreWrite =>
    error ? { accepted: false, reason: mapEfficacyDbError(error), id: null } : { accepted: true, reason: null, id: data?.id ? String(data.id) : null };

  return {
    async load(orgId) {
      const db = await admin();
      const [p, o, v] = await Promise.all([
        db.from("efficacy_protocols").select("*").eq("org_id", orgId).order("revision", { ascending: true }),
        db.from("efficacy_observations").select("*").eq("org_id", orgId).order("observed_on", { ascending: true }),
        db.from("efficacy_verdicts").select("*").eq("org_id", orgId).order("sequence", { ascending: true }),
      ]);
      if (p.error || o.error || v.error) throw new Error("IVO_EFFICACY_READ_FAILED");
      return {
        protocols: (p.data as Array<Record<string, unknown>>).map(protocolFromDb),
        observations: (o.data as Array<Record<string, unknown>>).map((r) => ({
          id: String(r.id), orgId: String(r.org_id), protocolId: String(r.protocol_id), observedOn: String(r.observed_on),
          value: num(r.value), ref: (r.ref as PublicationRef | null) ?? null, note: String(r.note ?? ""),
          recordedBy: String(r.recorded_by), createdAt: String(r.created_at),
        })),
        verdicts: (v.data as Array<Record<string, unknown>>).map((r) => ({
          id: String(r.id), orgId: String(r.org_id), protocolId: String(r.protocol_id), observationId: (r.observation_id as string | null) ?? null,
          sequence: Number(r.sequence), supersedesId: (r.supersedes_id as string | null) ?? null, requestId: String(r.request_id),
          verdict: r.verdict as EfficacyVerdictRow["verdict"], claimScope: r.claim_scope as EfficacyVerdictRow["claimScope"],
          evidenceGrade: r.evidence_grade as EvidenceGrade, observedChange: r.observed_change as EfficacyVerdictRow["observedChange"],
          targetReached: (r.target_reached as boolean | null) ?? null, attributionStatus: r.attribution_status as EfficacyVerdictRow["attributionStatus"],
          attributionDesign: (r.attribution_design as string | null) ?? null, reason: String(r.reason ?? ""),
          limitations: ((r.limitations as string[] | null) ?? []).map(String), reviewerUserId: String(r.reviewer_user_id),
          reviewerRole: String(r.reviewer_role), governanceDecision: String(r.governance_decision), governanceState: String(r.governance_state),
          governanceSource: r.governance_source as EfficacyVerdictRow["governanceSource"], createdAt: String(r.created_at),
        })),
      };
    },
    async insertProtocol(row) {
      const db = await admin();
      const { data, error } = await db
        .from("efficacy_protocols")
        .insert({ org_id: row.orgId, item_id: row.itemId, revision: row.revision, status: "draft", supersedes_id: row.supersedesId, created_by: row.createdBy, ...fieldsToDb(fieldsOf(row as EfficacyProtocolRow)) })
        .select("id")
        .single();
      return written(data, error);
    },
    async updateProtocol(orgId, id, patch) {
      const db = await admin();
      const body = "status" in patch ? { status: "registered" } : fieldsToDb(patch);
      const { data, error } = await db.from("efficacy_protocols").update(body).eq("id", id).eq("org_id", orgId).select("id").single();
      return written(data, error);
    },
    async insertObservation(row) {
      const db = await admin();
      const { data, error } = await db
        .from("efficacy_observations")
        .insert({ org_id: row.orgId, protocol_id: row.protocolId, observed_on: row.observedOn, value: row.value, ref: row.ref, note: row.note, recorded_by: row.recordedBy })
        .select("id")
        .single();
      return written(data, error);
    },
    async insertVerdict(row) {
      const db = await admin();
      const { data, error } = await db
        .from("efficacy_verdicts")
        .insert({
          org_id: row.orgId, protocol_id: row.protocolId, sequence: row.sequence, supersedes_id: row.supersedesId, request_id: row.requestId,
          observation_id: row.observationId, verdict: row.verdict, claim_scope: row.claimScope,
          evidence_grade: row.evidenceGrade, observed_change: row.observedChange, target_reached: row.targetReached,
          attribution_status: row.attributionStatus, attribution_design: row.attributionDesign, reason: row.reason, limitations: row.limitations,
          reviewer_user_id: row.reviewerUserId, reviewer_role: row.reviewerRole, governance_decision: row.governanceDecision,
          governance_state: row.governanceState, governance_source: row.governanceSource,
        })
        .select("id")
        .single();
      return written(data, error);
    },
    async sourceOf(orgId, itemId) {
      const db = await admin();
      const { data: item } = await db
        .from("action_items")
        .select("plan_id, source_wave_id, source_factor_id, source_cohort_id, source_instrument_version")
        .eq("id", itemId)
        .eq("org_id", orgId)
        .maybeSingle();
      if (!item?.source_cohort_id || !item.source_instrument_version || !item.source_wave_id || !item.source_factor_id) return null;
      const [{ data: cohort }, { data: plan }] = await Promise.all([
        db.from("wave_cohorts").select("key").eq("id", item.source_cohort_id).eq("org_id", orgId).maybeSingle(),
        db.from("action_plans").select("cycle_key").eq("id", item.plan_id).eq("org_id", orgId).maybeSingle(),
      ]);
      const cycleKey = normalizeCycleKey(plan?.cycle_key ? String(plan.cycle_key) : null);
      if (!cohort?.key || !cycleKey) return null;
      return {
        waveId: String(item.source_wave_id),
        factorId: String(item.source_factor_id),
        ref: {
          cohortKey: String(cohort.key),
          cycleKey,
          instrumentVersion: String(item.source_instrument_version),
          calculationVersion: `fibt-manifest/${item.source_instrument_version}`,
          publicationState: "published",
        },
      };
    },
  };
}
