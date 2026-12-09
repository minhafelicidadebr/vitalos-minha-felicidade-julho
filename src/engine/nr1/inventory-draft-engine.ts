// E4 · Inventário RASCUNHO de riscos psicossociais (NR-1 1.5.4.3.1; 1.5.7.3) + quadro de fatores.
//
// Cada linha do inventário tem os três elementos — perigo (e possíveis agravos), fontes ou
// circunstâncias, grupo exposto — e cada elemento declara DE ONDE veio, em quatro camadas que
// nunca se confundem:
//   sinal               dado agregado da dimensão no recorte (k ≥ 5, a montante);
//   hipotese            driver/crosswalk que PODE explicar o sinal (não é achado);
//   evidencia_observada lacuna conferida na preparação Q1 (escuta, observação, documento);
//   perigo_validado     SOMENTE após revisão registrada pelo SST designado.
// Só `perigo_validado` é achado. Todas as dimensões entram, inclusive as de carga baixa
// (triviais), e todo recorte declarado aparece — protegido quando n < k.
//
// Quadro de fatores (rascunho): por fator, Identificado / Indícios / Não identificado /
// Sem dados. "Sem dados" abre tarefa de escuta. "Identificado" exige validação do SST.
// Desfechos (burnout, comportamentos ofensivos) não são perigo aqui; ofensivos seguem a
// triagem sentinela (E1). Engine ≠ Domínio: só códigos; o mapeamento fator→dimensão e os
// rótulos chegam por parâmetro.

import { driversForDimension, type CrosswalkRegistry } from "./crosswalk-engine";
import { probabilityByCriteria, Q1_CRITERIA_V1, type Q1Criteria } from "./q1-criteria";

export type InventoryLayer = "sinal" | "hipotese" | "evidencia_observada" | "perigo_validado";

export interface InventoryGroupInput {
  groupId: string;
  /** false quando o recorte tem n < k: nenhuma carga chega aqui. */
  visible: boolean;
  dimensions: Array<{ dimensionId: string; load: number }>;
}

export interface ObservedEvidence {
  groupId: string;
  controlKey: string;
  coverage: "partial" | "uncovered" | "covered";
  source: "dialogue" | "observation" | "document";
  gap: string | null;
}

export interface SstReview {
  groupId: string;
  factorId: string;
  decision: "validado" | "nao_identificado";
  /** Descrição do perigo e possíveis agravos — redigida pelo SST, nunca gerada. */
  hazardDescription: string | null;
  reviewedAt: string;
}

export interface FactorMapping {
  id: string;
  dimensionIds: string[];
  controlKeys: string[];
}

export interface InventoryInput {
  groups: InventoryGroupInput[];
  /** Dimensões de exposição a listar (todas, inclusive triviais). */
  dimensionIds: string[];
  registry: CrosswalkRegistry;
  evidence: ObservedEvidence[];
  reviews: SstReview[];
  factors: FactorMapping[];
  criteria?: Q1Criteria;
}

export interface InventoryLine {
  groupId: string;
  dimensionId: string;
  factorIds: string[];
  signal: { state: "protected" } | { state: "ausente" } | { state: "medido"; load: number; probability: string };
  hypotheses: Array<{ driverId: string; priority: string | null }>;
  evidence: ObservedEvidence[];
  validated: SstReview | null;
  /** Camada mais alta alcançada pela linha. */
  layer: InventoryLayer | "sem_dados";
  elements: {
    perigo: { status: "validado_sst"; description: string | null } | { status: "a_descrever_pelo_sst" };
    fontes: { status: "evidencia_observada" | "hipotese" | "sem_dados"; controlKeys: string[]; driverIds: string[] };
    grupo: { groupId: string };
  };
}

export type FactorState = "identificado" | "indicios" | "nao_identificado" | "sem_dados";

export interface FactorCell {
  factorId: string;
  groupId: string;
  state: FactorState;
  basis: InventoryLayer[];
  reviewedBySst: boolean;
  listeningTask: boolean;
}

export interface InventoryDraft {
  status: "rascunho";
  criteriaId: string;
  lines: InventoryLine[];
  factors: FactorCell[];
  listeningTasks: Array<{ factorId: string; groupId: string }>;
}

const GAP = new Set(["partial", "uncovered"]);

export function buildInventoryDraft(input: InventoryInput): InventoryDraft {
  const criteria = input.criteria ?? Q1_CRITERIA_V1;
  const outcomeIds = new Set(input.registry.dimensions.filter((d) => d.isOutcome).map((d) => d.id));
  const dims = input.dimensionIds.filter((d) => !outcomeIds.has(d));
  const factorsOfDim = (dimId: string) => input.factors.filter((f) => f.dimensionIds.includes(dimId)).map((f) => f.id);
  const lowestBand = [...criteria.probability].sort((a, b) => a.score - b.score)[0]!.band;

  const lines: InventoryLine[] = [];
  for (const g of input.groups) {
    for (const dimensionId of dims) {
      const factorIds = factorsOfDim(dimensionId);
      const factorControls = new Set(input.factors.filter((f) => factorIds.includes(f.id)).flatMap((f) => f.controlKeys));
      const measured = g.visible ? g.dimensions.find((d) => d.dimensionId === dimensionId) : undefined;
      const signal: InventoryLine["signal"] = !g.visible
        ? { state: "protected" }
        : measured
          ? { state: "medido", load: measured.load, probability: probabilityByCriteria(measured.load, criteria).band }
          : { state: "ausente" };
      const hypotheses = driversForDimension(input.registry, dimensionId).map((l) => ({
        driverId: l.driver.id,
        priority: l.cell.priority ?? null,
      }));
      const evidence = input.evidence.filter((e) => e.groupId === g.groupId && factorControls.has(e.controlKey) && GAP.has(e.coverage));
      const validated =
        input.reviews.find((r) => r.groupId === g.groupId && r.decision === "validado" && factorIds.includes(r.factorId)) ?? null;
      const hasSignal = signal.state === "medido";
      const layer: InventoryLine["layer"] = validated
        ? "perigo_validado"
        : evidence.length > 0
          ? "evidencia_observada"
          : hasSignal && signal.probability !== lowestBand && hypotheses.length > 0
            ? "hipotese"
            : hasSignal
              ? "sinal"
              : "sem_dados";
      lines.push({
        groupId: g.groupId,
        dimensionId,
        factorIds,
        signal,
        hypotheses,
        evidence,
        validated,
        layer,
        elements: {
          perigo: validated ? { status: "validado_sst", description: validated.hazardDescription } : { status: "a_descrever_pelo_sst" },
          fontes:
            evidence.length > 0
              ? { status: "evidencia_observada", controlKeys: evidence.map((e) => e.controlKey), driverIds: [] }
              : hasSignal && hypotheses.length > 0
                ? { status: "hipotese", controlKeys: [], driverIds: hypotheses.map((h) => h.driverId) }
                : { status: "sem_dados", controlKeys: [], driverIds: [] },
          grupo: { groupId: g.groupId },
        },
      });
    }
  }

  const factors: FactorCell[] = [];
  for (const g of input.groups) {
    for (const f of input.factors) {
      const review = input.reviews.find((r) => r.groupId === g.groupId && r.factorId === f.id) ?? null;
      const linked = lines.filter((l) => l.groupId === g.groupId && f.dimensionIds.includes(l.dimensionId));
      const evidenceAny = input.evidence.filter((e) => e.groupId === g.groupId && f.controlKeys.includes(e.controlKey));
      const basis = new Set<InventoryLayer>();
      if (linked.some((l) => l.signal.state === "medido")) basis.add("sinal");
      if (linked.some((l) => l.layer === "hipotese")) basis.add("hipotese");
      if (evidenceAny.some((e) => GAP.has(e.coverage))) basis.add("evidencia_observada");
      const hasData = basis.size > 0 || evidenceAny.length > 0;
      let state: FactorState;
      if (review?.decision === "validado") {
        state = "identificado";
        basis.add("perigo_validado");
      } else if (review?.decision === "nao_identificado" && hasData) state = "nao_identificado";
      else if (basis.has("hipotese") || basis.has("evidencia_observada")) state = "indicios";
      else if (hasData) state = "nao_identificado";
      else state = "sem_dados";
      factors.push({
        factorId: f.id,
        groupId: g.groupId,
        state,
        basis: [...basis],
        reviewedBySst: review !== null && state !== "sem_dados",
        listeningTask: state === "sem_dados",
      });
    }
  }

  return {
    status: "rascunho",
    criteriaId: criteria.id,
    lines,
    factors,
    listeningTasks: factors.filter((f) => f.listeningTask).map((f) => ({ factorId: f.factorId, groupId: f.groupId })),
  };
}
