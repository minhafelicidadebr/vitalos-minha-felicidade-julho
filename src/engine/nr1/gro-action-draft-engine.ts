// Painel do Ciclo GRO · rascunho de ação a partir de uma frente de risco (P4). Motor PURO.
//
// Monta, SEM gravar, a ação pré-preenchida: driver, dimensão, nível, prazo-teto pelo critério da
// versão e medidas na hierarquia NR-01 começando pela FONTE (eliminação e organização do trabalho,
// I8) — nunca pela pessoa exposta. Gravar exige vínculo novo no banco (origem GRO no item do
// plano); isso está descrito em PAINEL_GRO_DECISOES.md (P4) e aguarda autorização.

import type { ControlTier, PgrMeasureSeed } from "./pgr-engine";
import type { RiskLevelName } from "./painel-gro-engine";

export const TIER_ORDER: readonly ControlTier[] = ["eliminacao", "organizacao", "administrativa", "monitoramento"];

export interface GroActionDraft {
  driverId: string;
  dimensionId: string;
  riskLevel: RiskLevelName;
  deadline: { kind: "imediato" | "teto_meses" | "continuo"; months: number | null };
  measures: Array<{ tier: ControlTier; action: string; responsible: string }>;
  /** True quando a primeira medida age na fonte (eliminação ou organização do trabalho). */
  startsAtSource: boolean;
}

export function buildGroActionDraft(
  frente: { driverId: string; dimensionId: string; riskLevel: RiskLevelName },
  seeds: readonly PgrMeasureSeed[],
  deadlineByLevel: Readonly<Record<RiskLevelName, { months: number | null; kind: "imediato" | "teto_meses" | "continuo" }>>,
): GroActionDraft {
  const measures = seeds
    .filter((s) => s.driverId === frente.driverId)
    .map((s, i) => ({ s, i }))
    .sort((a, b) => TIER_ORDER.indexOf(a.s.tier) - TIER_ORDER.indexOf(b.s.tier) || a.i - b.i)
    .map(({ s }) => ({ tier: s.tier, action: s.action, responsible: s.responsible }));
  const first = measures[0]?.tier;
  return {
    ...frente,
    deadline: deadlineByLevel[frente.riskLevel],
    measures,
    startsAtSource: first === "eliminacao" || first === "organizacao",
  };
}
