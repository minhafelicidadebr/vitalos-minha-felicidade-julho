// Q1 · projeção de PUBLICAÇÃO dos recortes (rodadas S1, T e N, 09–10/12/2026).
//
// Os motores de cobertura e de triagem calculam, internamente, quais recortes são protegidos e
// por quê (n < k, supressão secundária, retenção do total, configuração desligada, sem dados).
// Nada disso sai para a tela nem para o payload: a publicação remove os recortes protegidos (chave
// e motivo) e representa TODA indisponibilidade com um único estado neutro, `{ state: "indisponivel" }`
// (rodada N). Assim, nem o texto nem a forma do payload distinguem a causa.

import type { CoverageCell, CoverageResult } from "./coverage-engine";
import type { InventoryDraft, InventoryLine } from "./inventory-draft-engine";
import type { SentinelCalibration, SentinelResult } from "./sentinel-triage-engine";

/** Estado único de indisponibilidade publicado — o mesmo objeto para qualquer causa. */
export type Unavailable = { state: "indisponivel" };
export const UNAVAILABLE: Unavailable = Object.freeze({ state: "indisponivel" }) as Unavailable;
const unavailable = (): Unavailable => ({ state: "indisponivel" });

/** Célula publicada: nunca carrega motivo; protegido vira o estado neutro. */
export type PublishedCell = Exclude<CoverageCell, { state: "protected" }> | Unavailable;

export interface PublishedCoverage {
  paramsId: string;
  referencePct: number;
  referenceStatus: CoverageResult["referenceStatus"];
  total: PublishedCell;
  /** Só recortes publicáveis; recortes suprimidos não aparecem (nem a chave). */
  recortes: Array<{ key: string; cell: Exclude<CoverageCell, { state: "protected" }> }>;
  blocking: false;
}

const neutral = (c: CoverageCell): PublishedCell => (c.state === "protected" ? unavailable() : c);

/**
 * Regra T (`q1-total-retencao.v1`): o TOTAL da partição só é publicado quando nenhum recorte foi
 * suprimido (e o total tem n ≥ k). Havendo qualquer recorte suprimido, o total é retido POR PADRÃO
 * para todos os papéis: total + quadro declarado + recortes publicados permitiriam estimar a soma
 * (ou a adesão) dos ocultos por diferença.
 */
export const TOTAL_RETENTION_RULE_ID = "q1-total-retencao.v1";

export function totalAtRisk(c: CoverageResult): boolean {
  return c.recortes.some((r) => r.cell.state === "protected");
}

export function publishCoverage(c: CoverageResult): PublishedCoverage {
  return {
    paramsId: c.paramsId,
    referencePct: c.referencePct,
    referenceStatus: c.referenceStatus,
    total: totalAtRisk(c) ? unavailable() : neutral(c.total),
    recortes: c.recortes.flatMap((r) => (r.cell.state === "protected" ? [] : [{ key: r.key, cell: r.cell }])),
    blocking: false,
  };
}

/** Chaves publicadas (o resto é suprimido e não pode ser nomeado em nenhuma outra superfície). */
export function publishedKeys(c: CoverageResult): Set<string> {
  return new Set(c.recortes.filter((r) => r.cell.state !== "protected").map((r) => r.key));
}

/** Disclosure publicado da triagem: só os dois estados com conteúdo, ou o neutro. */
export type PublishedDisclosure = { state: "triage_required" } | { state: "no_triage_signal" } | Unavailable;

export type PublishedSentinel =
  | Unavailable
  | {
      state: "computed";
      configId: string;
      calibration: SentinelCalibration;
      total: PublishedDisclosure;
      partitions: Array<{ partitionId: string; recortes: Array<{ key: string; disclosure: PublishedDisclosure }> }>;
    };

const disclosureOf = (d: { state: string }): PublishedDisclosure =>
  d.state === "triage_required" || d.state === "no_triage_signal" ? { state: d.state } : unavailable();

/**
 * Regra TT (`q1-triagem-retencao.v1`, rodada N): com qualquer recorte protegido na partição
 * divulgada, nenhum recorte É listado e o TOTAL da triagem também é retido. Configuração desligada,
 * calibração pendente ou triagem não publicada viram o mesmo estado neutro, sem motivo.
 */
export const TRIAGE_RETENTION_RULE_ID = "q1-triagem-retencao.v1";

export function publishSentinel(r: SentinelResult | null): PublishedSentinel {
  if (!r || r.status !== "computed") return unavailable();
  const anyProtected = r.partitions.some((p) => p.recortes.some((x) => x.disclosure.state === "protected"));
  return {
    state: "computed",
    configId: r.configId,
    calibration: r.calibration,
    total: anyProtected ? unavailable() : disclosureOf(r.total),
    partitions: r.partitions.map((p) => ({
      partitionId: p.partitionId,
      recortes: anyProtected
        ? []
        : p.recortes.filter((x) => x.disclosure.state !== "not_disclosed").map((x) => ({ key: x.key, disclosure: disclosureOf(x.disclosure) })),
    })),
  };
}

/** Inventário: sinal protegido e sinal ausente (sem dados) saem com o mesmo estado neutro. */
export type PublishedInventoryLine = Omit<InventoryLine, "signal"> & {
  signal: Extract<InventoryLine["signal"], { state: "medido" }> | Unavailable;
};
export type PublishedInventoryDraft = Omit<InventoryDraft, "lines"> & { lines: PublishedInventoryLine[] };

export function publishInventory(d: InventoryDraft): PublishedInventoryDraft {
  return { ...d, lines: d.lines.map((l) => ({ ...l, signal: l.signal.state === "medido" ? l.signal : unavailable() })) };
}
