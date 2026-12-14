// Cobertura por dimensão do IVO — engine PURO sobre a matriz 4×4.
//
// Responde, por dimensão, "o que podemos dizer?" sem nunca produzir número:
//   sem_medicao · suprimido · nao_coberto · mapeamento_pendente · metodo_pendente
//   · desatualizado · elegivel
// Nenhum desses estados equivale a zero. `elegivel` só existe com mapeamento
// APROVADO + evidência publicada + método em estado aprovado para piloto (ou além);
// hoje não há mapeamento aprovado nem método, logo nenhuma dimensão é elegível.
//
// Proposta: docs/vitalos/ivo-methodology-dossier.md §10. Os estados do método são
// propostas (ADR-005); aprovar método ≠ validar o índice.

import { IVO_LENS_IDS, IVO_DIMENSION_IDS, type IvoDimensionId } from "./lens-contract";
import type { IvoMatrix, IvoMatrixCell } from "./ivo-matrix";

export type IvoMethodState =
  "nenhum" | "rascunho" | "aprovado_para_piloto" | "validado_para_uso_definido" | "retirado";

export type DimensionCoverageState =
  | "sem_medicao"
  | "suprimido"
  | "nao_coberto"
  | "mapeamento_pendente"
  | "metodo_pendente"
  | "validade_incerta"
  | "desatualizado"
  | "elegivel";

export const DIMENSION_COVERAGE_LABEL: Record<DimensionCoverageState, string> = {
  sem_medicao: "Sem medição",
  suprimido: "Resultado protegido",
  nao_coberto: "Não coberto",
  mapeamento_pendente: "Mapeamento pendente",
  metodo_pendente: "Método pendente",
  validade_incerta: "Validade não confirmada",
  desatualizado: "Desatualizado",
  elegivel: "Elegível",
};

export interface DimensionCoverage {
  dimension: IvoDimensionId;
  label: string;
  state: DimensionCoverageState;
  reason: string;
  /** Lentes que sustentam a dimensão (mapeamento aprovado + evidência publicada). */
  contributingLenses: readonly string[];
  /** Sempre false fora de `elegivel`. Mesmo elegível, este motor não calcula valor. */
  numberAllowed: boolean;
}

export interface IvoCoverage {
  dimensions: readonly DimensionCoverage[];
  methodState: IvoMethodState;
  /** `nao_definida` enquanto a janela de validade (decisão D7) não existir: nada fica "desatualizado". */
  stalenessPolicy: "definida" | "nao_definida" | "invalida";
  indexEligible: boolean;
  /** Motivos legíveis pelos quais nenhum número pode ser mostrado. Vazio só se `indexEligible`. */
  indexBlockers: readonly string[];
}

export interface BuildCoverageOptions {
  /** Estado do método do índice. Padrão `nenhum` (não há método aprovado). */
  methodState?: IvoMethodState;
  /** Data civil AAAA-MM-DD de referência; usada só se `staleAfterDays` for definido. */
  asOf?: string;
  /** Janela de validade em dias. Sem default: a política é decisão metodológica (D7). */
  staleAfterDays?: number;
}

const METHOD_READY: readonly IvoMethodState[] = [
  "aprovado_para_piloto",
  "validado_para_uso_definido",
];

const functional = (cell: IvoMatrixCell) => cell.availability === "functional";

function civilDay(value: string | null | undefined): number | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
    ? date.getTime() / 86400000
    : null;
}

function completeDimensions(dimensions: readonly DimensionCoverage[]) {
  return (
    dimensions.length === IVO_DIMENSION_IDS.length &&
    IVO_DIMENSION_IDS.every((id) => dimensions.some((d) => d.dimension === id))
  );
}

export function canDescribeEligibility(coverage: IvoCoverage): boolean {
  return (
    coverage.indexEligible &&
    (coverage.stalenessPolicy === "definida" || coverage.stalenessPolicy === "nao_definida") &&
    coverage.indexBlockers.length === 0 &&
    METHOD_READY.includes(coverage.methodState) &&
    completeDimensions(coverage.dimensions) &&
    coverage.dimensions.every(
      (d) =>
        d.state === "elegivel" &&
        d.numberAllowed &&
        d.contributingLenses.length > 0 &&
        d.contributingLenses.every((lens) => IVO_LENS_IDS.some((id) => id === lens)),
    )
  );
}

export function buildIvoCoverage(
  matrix: IvoMatrix,
  options: BuildCoverageOptions = {},
): IvoCoverage {
  const methodState = options.methodState ?? "nenhum";
  const reference = civilDay(options.asOf);
  const windowDays = options.staleAfterDays;
  const stalenessPolicy =
    windowDays === undefined
      ? "nao_definida"
      : reference !== null && Number.isSafeInteger(windowDays) && windowDays >= 0
        ? "definida"
        : "invalida";
  const methodReady = METHOD_READY.includes(methodState);

  const dimensions = matrix.rows.map(({ dimension, cells }): DimensionCoverage => {
    const live = cells.filter(functional);
    const contributing = live.filter(
      (c) => c.resultState === "available" && c.mapping === "approved" && c.evidence.length > 0,
    );
    let sources = contributing;
    const make = (state: DimensionCoverageState, reason: string): DimensionCoverage => ({
      dimension: dimension.id,
      label: dimension.label,
      state,
      reason,
      contributingLenses: sources.map((c) => c.lens),
      numberAllowed: state === "elegivel",
    });

    if (contributing.length > 0) {
      if (windowDays !== undefined) {
        const ages = contributing.map((cell) => {
          const day = civilDay(cell.lastMeasuredAt);
          return reference === null || day === null || day > reference ? null : reference - day;
        });
        sources = contributing.filter((_, i) => {
          const age = ages[i];
          return stalenessPolicy === "definida" && age != null && age <= windowDays;
        });
        if (!sources.length) {
          if (stalenessPolicy === "invalida" || ages.includes(null))
            return make(
              "validade_incerta",
              "Confira a data da medição e a janela de validade. A data da consulta não confirma quando a medição ocorreu.",
            );
          return make(
            "desatualizado",
            "A última leitura está fora da janela de validade do método.",
          );
        }
      }
      return methodReady
        ? make("elegivel", "Mapeamento aprovado, leitura publicada e método aprovado para piloto.")
        : make(
            "metodo_pendente",
            "Há leitura publicada e mapeamento aprovado, mas não há método do índice aprovado: nenhum valor é calculado.",
          );
    }

    const available = live.filter((c) => c.resultState === "available");
    if (available.some((c) => c.mapping === "proposed")) {
      return make(
        "mapeamento_pendente",
        "A lente publicou resultado, mas a associação com esta dimensão ainda não foi aprovada.",
      );
    }
    if (available.some((c) => c.mapping === "approved")) {
      return make(
        "sem_medicao",
        "O construto associado ainda não tem leitura publicada nesta dimensão.",
      );
    }
    if (available.length > 0) {
      return make(
        "nao_coberto",
        "A lente publicou resultado nativo, mas nenhuma associação com esta dimensão foi aprovada.",
      );
    }
    if (live.some((c) => c.resultState === "protected")) {
      return make(
        "suprimido",
        "A leitura existe, mas está retida pela proteção de pequenos grupos: ausência não é zero.",
      );
    }
    return make("sem_medicao", "Nenhuma leitura publicada sustenta esta dimensão.");
  });

  const blockers: string[] = [];
  if (!completeDimensions(dimensions))
    blockers.push("a matriz precisa conter cada uma das quatro dimensões exatamente uma vez");
  if (!methodReady) blockers.push("não há método do índice aprovado");
  const notEligible = dimensions.filter((d) => d.state !== "elegivel");
  if (notEligible.length > 0) {
    blockers.push(
      `dimensões sem elegibilidade: ${notEligible.map((d) => `${d.label} (${DIMENSION_COVERAGE_LABEL[d.state].toLowerCase()})`).join(", ")}`,
    );
  }

  return {
    dimensions,
    methodState,
    stalenessPolicy,
    indexEligible: blockers.length === 0,
    indexBlockers: blockers,
  };
}
