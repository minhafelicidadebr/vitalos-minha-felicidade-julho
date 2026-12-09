// Q1 · Onda 2 · Registro revisável de perigos FORA do catálogo de fatores do guia.
//
// Motor puro: aplica comandos a um estado reconstruído de eventos somente-acréscimo. Quem pode
// fazer o quê é decidido AQUI (o banco só anexa o evento se a sequência bater). O catálogo de
// fatores (rótulos) chega por parâmetro — o motor não importa domínio.
//
// Estados: proposto → em_revisao → validado | recusado; validado → arquivado. Só o SST
// designado move de em_revisao, sempre com justificativa; validar exige evidência na versão
// vigente. Edição de conteúdo cria versão n+1 e só ocorre antes da decisão. Nada é apagado.

export type HazardState = "proposto" | "em_revisao" | "validado" | "recusado" | "arquivado";
export type HazardOrigin = "observacao_trabalho" | "escuta_coletiva" | "documento" | "relato_canal";
/** Papel de quem age, já resolvido pelo servidor. `sst_designado` = perfil SST + designação ativa no ciclo. */
export type HazardActor = "rh" | "lideranca" | "sst_designado" | "sst_nao_designado" | "trabalhador";

export interface HazardContent {
  label: string;
  description: string;
  possibleConsequence: string;
  groupIds: string[];
  origin: HazardOrigin;
  evidenceRef: string | null;
}

export type HazardCommand =
  | ({ kind: "propose"; hazardId: string } & HazardContent)
  | ({ kind: "edit"; hazardId: string; baseVersion: number } & HazardContent)
  | { kind: "start_review"; hazardId: string }
  | { kind: "decide"; hazardId: string; decision: "validado" | "recusado"; rationale: string }
  | { kind: "archive"; hazardId: string; rationale: string };

export interface HazardEvent {
  sequence: number;
  actor: HazardActor;
  at: string;
  command: HazardCommand;
}

export interface HazardTransition {
  sequence: number;
  from: HazardState | null;
  to: HazardState;
  byRole: HazardActor | "escuta_coletiva";
  rationale: string | null;
  at: string;
}

export interface HazardRecord {
  hazardId: string;
  state: HazardState;
  version: number;
  content: HazardContent;
  /** Papel de quem propôs; escuta coletiva nunca tem autor. */
  proposedBy: HazardActor | "escuta_coletiva";
  history: HazardTransition[];
}

export interface HazardRegisterState {
  hazards: HazardRecord[];
  lastSequence: number;
}

export type HazardRefusal =
  | "role_not_allowed"
  | "not_designated"
  | "origin_not_allowed"
  | "duplicate_catalog"
  | "duplicate_hazard"
  | "personal_data"
  | "invalid_content"
  | "unknown_group"
  | "unknown_hazard"
  | "invalid_transition"
  | "stale_version"
  | "evidence_required"
  | "rationale_required";

export interface HazardContext {
  /** Rótulos dos fatores do catálogo oficial (comparação normalizada). */
  catalogLabels: readonly string[];
  /** Grupos declarados na preparação do ciclo. */
  declaredGroups: readonly string[];
}

export const EMPTY_HAZARD_REGISTER: HazardRegisterState = { hazards: [], lastSequence: 0 };

const PROPOSERS: ReadonlySet<HazardActor> = new Set(["rh", "lideranca", "sst_designado"]);

export function normalizeLabel(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Padrões de identificação pessoal recusados no texto livre (e-mail, CPF, telefone, matrícula). */
const PERSONAL_PATTERNS = [
  /[^\s@]+@[^\s@]+\.[^\s@]+/,
  /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/,
  /\(?\b\d{2}\)?\s?9?\d{4}-?\d{4}\b/,
  /\bmatr[ií]cula\s*:?\s*\d+/i,
];

export function hasPersonalData(text: string): boolean {
  return PERSONAL_PATTERNS.some((p) => p.test(text));
}

function validateContent(c: HazardContent, ctx: HazardContext): HazardRefusal | null {
  const label = c.label.trim();
  const description = c.description.trim();
  if (label.length < 3 || label.length > 120) return "invalid_content";
  if (description.length < 10 || description.length > 1500) return "invalid_content";
  if (c.possibleConsequence.trim().length > 200) return "invalid_content";
  if (c.groupIds.length === 0) return "invalid_content";
  if (c.evidenceRef !== null && (c.evidenceRef.trim().length < 3 || c.evidenceRef.length > 300)) return "invalid_content";
  if (c.groupIds.some((g) => !ctx.declaredGroups.includes(g))) return "unknown_group";
  const n = normalizeLabel(label);
  if (ctx.catalogLabels.some((l) => normalizeLabel(l) === n)) return "duplicate_catalog";
  if ([label, description, c.possibleConsequence, c.evidenceRef ?? ""].some(hasPersonalData)) return "personal_data";
  return null;
}

function content(c: HazardContent): HazardContent {
  return {
    label: c.label.trim(),
    description: c.description.trim(),
    possibleConsequence: c.possibleConsequence.trim(),
    groupIds: [...new Set(c.groupIds)].sort(),
    origin: c.origin,
    evidenceRef: c.evidenceRef === null ? null : c.evidenceRef.trim(),
  };
}

export type HazardApplyResult = { ok: true; state: HazardRegisterState } | { ok: false; reason: HazardRefusal };

export function applyHazardEvent(
  state: HazardRegisterState,
  event: HazardEvent,
  ctx: HazardContext,
): HazardApplyResult {
  const { command: cmd, actor } = event;
  const refuse = (reason: HazardRefusal): HazardApplyResult => ({ ok: false, reason });
  const replace = (rec: HazardRecord): HazardApplyResult => ({
    ok: true,
    state: { hazards: state.hazards.map((h) => (h.hazardId === rec.hazardId ? rec : h)), lastSequence: event.sequence },
  });
  const sstOnly = (): HazardRefusal | null =>
    actor === "sst_designado" ? null : actor === "sst_nao_designado" ? "not_designated" : "role_not_allowed";

  if (cmd.kind === "propose") {
    if (!PROPOSERS.has(actor)) return refuse(actor === "sst_nao_designado" ? "not_designated" : "role_not_allowed");
    // Escuta coletiva entra só pelo SST designado e nunca carrega autor.
    if (cmd.origin === "escuta_coletiva" && actor !== "sst_designado") return refuse("origin_not_allowed");
    if (state.hazards.some((h) => h.hazardId === cmd.hazardId)) return refuse("duplicate_hazard");
    const bad = validateContent(cmd, ctx);
    if (bad) return refuse(bad);
    const c = content(cmd);
    const n = normalizeLabel(c.label);
    if (state.hazards.some((h) => h.state !== "recusado" && h.state !== "arquivado" && normalizeLabel(h.content.label) === n))
      return refuse("duplicate_hazard");
    const proposedBy = cmd.origin === "escuta_coletiva" ? "escuta_coletiva" : actor;
    const rec: HazardRecord = {
      hazardId: cmd.hazardId,
      state: "proposto",
      version: 1,
      content: c,
      proposedBy,
      history: [{ sequence: event.sequence, from: null, to: "proposto", byRole: proposedBy, rationale: null, at: event.at }],
    };
    return { ok: true, state: { hazards: [...state.hazards, rec], lastSequence: event.sequence } };
  }

  const rec = state.hazards.find((h) => h.hazardId === cmd.hazardId);
  if (!rec) return refuse("unknown_hazard");
  const roleBad = sstOnly();
  if (roleBad) return refuse(roleBad);

  switch (cmd.kind) {
    case "edit": {
      if (rec.state !== "proposto" && rec.state !== "em_revisao") return refuse("invalid_transition");
      if (cmd.baseVersion !== rec.version) return refuse("stale_version");
      if (cmd.origin !== rec.content.origin) return refuse("origin_not_allowed");
      const bad = validateContent(cmd, ctx);
      if (bad) return refuse(bad);
      return replace({ ...rec, version: rec.version + 1, content: content(cmd) });
    }
    case "start_review": {
      if (rec.state !== "proposto") return refuse("invalid_transition");
      return replace({
        ...rec,
        state: "em_revisao",
        history: [...rec.history, { sequence: event.sequence, from: "proposto", to: "em_revisao", byRole: actor, rationale: null, at: event.at }],
      });
    }
    case "decide": {
      if (rec.state !== "em_revisao") return refuse("invalid_transition");
      const r = cmd.rationale.trim();
      if (r.length < 10 || r.length > 1500) return refuse("rationale_required");
      if (hasPersonalData(r)) return refuse("personal_data");
      if (cmd.decision === "validado" && !rec.content.evidenceRef) return refuse("evidence_required");
      return replace({
        ...rec,
        state: cmd.decision,
        history: [...rec.history, { sequence: event.sequence, from: "em_revisao", to: cmd.decision, byRole: actor, rationale: r, at: event.at }],
      });
    }
    case "archive": {
      if (rec.state !== "validado") return refuse("invalid_transition");
      const r = cmd.rationale.trim();
      if (r.length < 10 || r.length > 1500) return refuse("rationale_required");
      if (hasPersonalData(r)) return refuse("personal_data");
      return replace({
        ...rec,
        state: "arquivado",
        history: [...rec.history, { sequence: event.sequence, from: "validado", to: "arquivado", byRole: actor, rationale: r, at: event.at }],
      });
    }
  }
}

/** Reconstrói o registro a partir dos eventos gravados. Evento inválido gravado = registro corrompido. */
export function replayHazardEvents(
  events: readonly HazardEvent[],
  ctx: HazardContext,
): { ok: true; state: HazardRegisterState } | { ok: false; reason: "corrupted"; sequence: number } {
  let state = EMPTY_HAZARD_REGISTER;
  for (const e of [...events].sort((a, b) => a.sequence - b.sequence)) {
    if (e.sequence !== state.lastSequence + 1) return { ok: false, reason: "corrupted", sequence: e.sequence };
    const r = applyHazardEvent(state, e, ctx);
    if (!r.ok) return { ok: false, reason: "corrupted", sequence: e.sequence };
    state = r.state;
  }
  return { ok: true, state };
}

// ─── Projeções por papel ─────────────────────────────────────────────────────

/** Visão do SST designado: conteúdo, origem, evidência, papel de quem propôs e histórico (sem ids de pessoa). */
export type HazardSstView = HazardRecord;

/** Visão de RH e liderança: sem descrição, evidência, autor, justificativas nem grupo protegido nomeado. */
export interface HazardManagementView {
  hazardId: string;
  label: string;
  possibleConsequence: string;
  state: HazardState;
  version: number;
  /** Grupos visíveis nomeados; grupos protegidos viram um único marcador. */
  groups: string[];
  includesProtectedGroup: boolean;
}

export function projectHazardsForManagement(
  state: HazardRegisterState,
  protectedGroups: ReadonlySet<string>,
): HazardManagementView[] {
  return state.hazards.map((h) => ({
    hazardId: h.hazardId,
    label: h.content.label,
    possibleConsequence: h.content.possibleConsequence,
    state: h.state,
    version: h.version,
    groups: h.content.groupIds.filter((g) => !protectedGroups.has(g)),
    includesProtectedGroup: h.content.groupIds.some((g) => protectedGroups.has(g)),
  }));
}

/** Contagem por estado (perigos, nunca pessoas) para pendências do RH. */
export function hazardStateCounts(state: HazardRegisterState): Record<HazardState, number> {
  const out: Record<HazardState, number> = { proposto: 0, em_revisao: 0, validado: 0, recusado: 0, arquivado: 0 };
  for (const h of state.hazards) out[h.state]++;
  return out;
}
