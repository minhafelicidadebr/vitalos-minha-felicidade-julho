// PI-14 — resolução, NO SERVIDOR e NA LEITURA, de uma REFERÊNCIA a leitura publicada
// (coorte, ciclo, versões) para o valor do fator naquela publicação.
//
// Fronteira reutilizada (nada novo é aberto):
//   · organização e permissão vêm da sessão (quem chama já passou por authorizeLedger);
//     este módulo nem aceita token — recebe o orgId JÁ autorizado e só consulta ESSA organização;
//   · a leitura passa por loadIvoQ2ForOrg → loadFibtManagerControlCenterAsAdmin, o mesmo
//     caminho da tela Q2, SEM advancePublication: só o que já foi publicado em lote (k≥5,
//     sem supressão complementar). Suprimido, pendente, em coleta ou vazio ⇒ "indisponível",
//     com estado e motivo. NUNCA há agregação ao vivo nem resposta individual como substituto;
//   · confere instrumento, versão do instrumento, versão do cálculo, fator e recorte;
//   · os motivos de indisponibilidade são GROSSOS (não revelam n, faltas nem células vizinhas).
//
// Resolver uma referência NÃO aprova comparabilidade nem eficácia: devolve o valor publicado
// (ou o motivo) e mais nada. Quem decide se há parecer conclusivo continua sendo D9 + o revisor.
// O valor devolvido é mostrado/usado na leitura e NÃO é gravado (a arquitetura guarda só a referência).
import { cycleOfInstant, formatCycleKey, normalizeCycleKey, parseCycleKey } from "@/domain/ivo/cycle-key";
import type { PublicationRef } from "@/engine/ivo/efficacy-protocol";
import { loadIvoQ2ForOrg } from "./ivo-q2-reading.server";
import type { IvoQ2Outcome, IvoQ2View, PublishedUnavailableReason } from "./ivo-views";

export interface PublishedReadingRequest {
  /** Organização JÁ autorizada pela sessão. */
  orgId: string;
  cohortKey: string;
  /** Canônico AAAA-Tn. */
  cycleKey: string;
  instrumentVersion: string;
  calculationVersion: string;
  factorId: string;
  /** Fixa a onda (baseline: a onda-fonte da ação). Sem isso, procura a única onda FIB-T do ciclo. */
  waveId?: string;
}

export type PublishedReadingOutcome =
  | { state: "resolved"; value: number; publishedAt: string; waveId: string; ref: PublicationRef }
  | { state: "unavailable"; reason: PublishedUnavailableReason; message: string };

export interface PublishedReadingDeps {
  /** Leitura Q2 publicada de uma onda da organização (padrão: loadIvoQ2ForOrg). */
  q2?: (orgId: string, waveId: string) => Promise<IvoQ2Outcome>;
  /** Ondas FIB-T da organização (id + abertura). */
  waves?: (orgId: string) => Promise<Array<{ id: string; createdAt: string }>>;
}

export const PUBLISHED_UNAVAILABLE_MESSAGE: Record<PublishedUnavailableReason, string> = {
  cycle_without_wave: "A organização não tem onda FIB-T nesse ciclo.",
  cycle_ambiguous: "Há mais de uma onda FIB-T nesse ciclo; a leitura de referência não é única e nada foi escolhido.",
  wave_not_found: "A onda da leitura não foi encontrada nesta organização.",
  cohort_not_found: "O setor da referência não existe nessa onda.",
  not_published: "A leitura desse setor ainda não foi publicada (publicação em lote pendente). Nenhum valor foi estimado.",
  suppressed: "A leitura desse setor está protegida (participação insuficiente ou supressão complementar). Nenhum valor é exibido nem inferido.",
  collecting: "A onda desse ciclo ainda está em coleta para esse setor; não há leitura publicada.",
  no_data: "Não há leitura publicada para esse setor nesse ciclo.",
  reading_unavailable: "A leitura publicada não pôde ser consultada agora. Nenhum valor foi estimado.",
  instrument_version_mismatch: "A leitura desse ciclo usa outra versão do instrumento; a regra do protocolo exige a mesma.",
  calculation_version_mismatch: "A leitura desse ciclo usa outra versão do cálculo; a regra do protocolo exige a mesma.",
  factor_not_in_reading: "O fator do indicador não consta nessa leitura publicada.",
  source_wave_mismatch: "A onda-fonte da ação não corresponde ao ciclo da referência.",
  backend_error: "Não foi possível resolver a leitura agora. Nenhum valor foi estimado.",
};

const unavailable = (reason: PublishedUnavailableReason): PublishedReadingOutcome => ({
  state: "unavailable",
  reason,
  message: PUBLISHED_UNAVAILABLE_MESSAGE[reason],
});

const GROUP_REASON: Record<string, PublishedUnavailableReason> = {
  pending_publication: "not_published",
  suppressed: "suppressed",
  collecting: "collecting",
  no_data: "no_data",
  unavailable: "reading_unavailable",
};

/**
 * Núcleo PURO: dada a leitura Q2 já autorizada de UMA onda, devolve o valor do fator do setor
 * se — e só se — o setor está `available` (publicado) e as versões conferem.
 */
export function resolveFromView(view: IvoQ2View, req: Pick<PublishedReadingRequest, "cohortKey" | "cycleKey" | "instrumentVersion" | "calculationVersion" | "factorId">): PublishedReadingOutcome {
  if (normalizeCycleKey(view.cycleKey) !== req.cycleKey) return unavailable("source_wave_mismatch");
  const sector = view.sectors.find((s) => s.key.toLowerCase() === req.cohortKey.toLowerCase());
  if (!sector) return unavailable("cohort_not_found");
  if (sector.group !== "available") return unavailable(GROUP_REASON[sector.group] ?? "reading_unavailable");
  if (view.methodology.waveInstrumentVersion !== req.instrumentVersion) return unavailable("instrument_version_mismatch");
  if (view.methodology.calculationVersion !== req.calculationVersion) return unavailable("calculation_version_mismatch");
  const factor = sector.factors?.find((f) => f.id === req.factorId);
  if (!factor || typeof factor.mean !== "number" || !Number.isFinite(factor.mean) || !sector.publishedAt) return unavailable("factor_not_in_reading");
  return {
    state: "resolved",
    value: factor.mean,
    publishedAt: sector.publishedAt,
    waveId: view.wave.id,
    ref: {
      cohortKey: sector.key,
      cycleKey: req.cycleKey,
      instrumentVersion: view.methodology.waveInstrumentVersion,
      calculationVersion: view.methodology.calculationVersion,
      publicationState: "published",
    },
  };
}

async function listFibtWaves(orgId: string): Promise<Array<{ id: string; createdAt: string }>> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const admin = supabaseAdmin as any;
  const { data, error } = await admin.from("waves").select("id, created_at").eq("org_id", orgId).eq("instrument", "FIB_T");
  if (error) throw new Error("IVO_PUBLISHED_WAVES_LOOKUP_FAILED");
  return ((data ?? []) as Array<{ id: unknown; created_at: unknown }>).map((w) => ({ id: String(w.id), createdAt: String(w.created_at) }));
}

const cycleOf = (createdAt: string): string | null => {
  try {
    return formatCycleKey(cycleOfInstant(createdAt));
  } catch {
    return null;
  }
};

/** Resolve UMA referência. Sem efeitos: não grava, não avança publicação, não agrega. */
export async function resolvePublishedReading(req: PublishedReadingRequest, deps: PublishedReadingDeps = {}): Promise<PublishedReadingOutcome> {
  try {
    if (!parseCycleKey(req.cycleKey)) return unavailable("cycle_without_wave");
    let waveId = req.waveId;
    if (!waveId) {
      const inCycle = (await (deps.waves ?? listFibtWaves)(req.orgId)).filter((w) => cycleOf(w.createdAt) === req.cycleKey);
      if (inCycle.length === 0) return unavailable("cycle_without_wave");
      if (inCycle.length > 1) return unavailable("cycle_ambiguous");
      waveId = inCycle[0]!.id;
    }
    const outcome = await (deps.q2 ?? ((orgId: string, id: string) => loadIvoQ2ForOrg(orgId, id)))(req.orgId, waveId);
    if (!outcome.ok) return unavailable(outcome.category === "validation" ? "wave_not_found" : "reading_unavailable");
    if (outcome.state !== "ready") return unavailable("cycle_without_wave");
    return resolveFromView(outcome.view, req);
  } catch {
    return unavailable("backend_error");
  }
}

/** Resolvedor com memória por requisição (vários itens compartilham a mesma onda). */
export function createPublishedReadingResolver(deps: PublishedReadingDeps = {}) {
  const memo = new Map<string, Promise<PublishedReadingOutcome>>();
  return (req: PublishedReadingRequest): Promise<PublishedReadingOutcome> => {
    const key = JSON.stringify([req.orgId, req.cohortKey.toLowerCase(), req.cycleKey, req.instrumentVersion, req.calculationVersion, req.factorId, req.waveId ?? null]);
    let hit = memo.get(key);
    if (!hit) {
      hit = resolvePublishedReading(req, deps);
      memo.set(key, hit);
    }
    return hit;
  };
}

const ordinal = (cycleKey: string): number | null => {
  const p = parseCycleKey(cycleKey);
  return p ? p.cycle.year * 4 + p.cycle.quarter : null;
};

/** O ciclo A é estritamente posterior ao B? (chaves canônicas; ilegível ⇒ false) */
export function isCycleAfter(a: string, b: string): boolean {
  const oa = ordinal(a);
  const ob = ordinal(b);
  return oa !== null && ob !== null && oa > ob;
}

/** Ciclos com onda FIB-T da organização posteriores a `afterCycleKey` (candidatos a observação). */
export async function listObservationCycles(orgId: string, afterCycleKey: string, deps: PublishedReadingDeps = {}): Promise<Array<{ cycleKey: string; waves: number }>> {
  const counts = new Map<string, number>();
  for (const w of await (deps.waves ?? listFibtWaves)(orgId)) {
    const key = cycleOf(w.createdAt);
    if (key && isCycleAfter(key, afterCycleKey)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()].map(([cycleKey, waves]) => ({ cycleKey, waves })).sort((a, b) => (ordinal(a.cycleKey)! - ordinal(b.cycleKey)!));
}
