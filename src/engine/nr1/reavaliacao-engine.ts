// Reavaliação NR-1 — engine PURO. Fecha o eixo EVOLUIR do M.E.T.E.: dada a exposição psicossocial
// medida ao longo de VÁRIOS ciclos (COPSOQ agregado por dimensão, k-anon a montante), mostra como
// o risco de cada driver evoluiu — a prova do "antes/depois" depois do PGR (Transformar).
//
// COMPOSIÇÃO (não acumulação): reusa `rankDriversByExposure` (exposição→driver, por ciclo),
// `probabilityFromLoad` + `driverSeverity` + `classifyRisk` (mesma matriz de risco NR-01 do
// pgr-engine). NÃO redefine severidade nem reinventa drivers — lê o registro canônico.
//
// HONESTIDADE (Fable 5 §8): a "eficácia" associa medidas de FONTE implementadas a quedas de
// exposição — é correlação orientativa, NUNCA prova de causalidade (sem grupo de controle, é
// associação). A severidade é estrutural (do registro); só a probabilidade (exposição medida) varia
// no tempo. Desfechos nunca entram (garantido pelo registro). Dimensões não-visíveis (k-anon)
// já chegam excluídas via rankDriversByExposure.

import { type CrosswalkRegistry, type DimensionExposure } from "./crosswalk-engine";
import {
  classifyRisk,
  driverSeverity,
  probabilityFromLoad,
  type PgrPlan,
  type RiskLevel,
} from "./pgr-engine";

export type RiskTrend = "melhorando" | "estavel" | "piorando";

/** Um ciclo de medição: exposição COPSOQ agregada por dimensão. */
export interface CycleExposure {
  cycleId: string;
  /** Rótulo do ciclo, ex.: "2025-Q3". */
  label: string;
  exposures: DimensionExposure[];
}

export interface ReavaliacaoInput {
  registry: CrosswalkRegistry;
  /** Série temporal de ciclos, do mais antigo ao mais recente (≥ 1). */
  cycles: CycleExposure[];
  /** PGR do período — para a leitura honesta de eficácia (medidas de fonte implementadas). */
  pgrPlan?: PgrPlan;
  /**
   * Manutenção das medidas no tempo (Guia MTE 2026, 11.4.4 ponto 2): driverId → a medida de fonte
   * implementada segue em funcionamento/manutenção (true) ou caiu em desuso/burla (false). Ausente
   * = assume mantida. Uma medida não-mantida NÃO é creditada como eficaz.
   */
  maintenanceByDriver?: Record<string, boolean>;
}

export interface EvolutionPoint {
  cycleId: string;
  label: string;
  /** Exposição medida (0..100; alto = pior) da dimensão-fonte do driver naquele ciclo. */
  load: number;
  riskLevel: RiskLevel;
  riskScore: number;
}

export interface DriverEvolution {
  driverId: string;
  label: string;
  macroLayer: string;
  /** Dimensão COPSOQ "assinatura" do driver, seguida fixa ao longo dos ciclos. */
  dimensionId: string;
  dimensionLabel: string;
  points: EvolutionPoint[];
  firstLoad: number;
  lastLoad: number;
  /** lastLoad − firstLoad (negativo = exposição caiu = melhora, pois alto = pior). */
  delta: number;
  /** Redução de exposição (−delta; positivo = melhora). */
  reduction: number;
  firstRisk: RiskLevel;
  lastRisk: RiskLevel;
  trend: RiskTrend;
  /** True se o nível de risco caiu entre o primeiro e o último ciclo. */
  improved: boolean;
}

export interface CycleAggregate {
  cycleId: string;
  label: string;
  /** Exposição média das dimensões visíveis do ciclo (0..100). */
  meanLoad: number;
  visibleDims: number;
}

export interface ReavaliacaoEfficacy {
  /** Drivers que receberam ≥1 medida de FONTE implementada no PGR. */
  withSourceMeasure: number;
  /** Desses, quantos seguem com a medida mantida no tempo (não caíram em desuso). */
  maintained: number;
  /** Implementadas mas em desuso/burla — NÃO creditadas como eficazes (11.4.4 ponto 2). */
  lapsed: number;
  /** Dos mantidos, quantos melhoraram de nível de risco (eficácia plena: hierarquia + manutenção). */
  ofWhichImproved: number;
  driverIds: string[];
  /** Drivers cuja medida caiu em desuso (alerta de eficácia comprometida). */
  lapsedDriverIds: string[];
}

export interface ReavaliacaoResult {
  cycles: CycleAggregate[];
  /** Drivers com exposição medida, ordenados por maior redução (maiores ganhos primeiro). */
  drivers: DriverEvolution[];
  meanFirst: number;
  meanLast: number;
  /** meanLast − meanFirst (negativo = melhora agregada). */
  meanDelta: number;
  overallTrend: RiskTrend;
  improvedCount: number;
  worsenedCount: number;
  efficacy: ReavaliacaoEfficacy | null;
  disclaimer: string;
}

const MEANINGFUL = 5; // pts de exposição para considerar variação relevante

function trendFromDelta(delta: number): RiskTrend {
  if (delta <= -MEANINGFUL) return "melhorando"; // exposição caiu
  if (delta >= MEANINGFUL) return "piorando"; // exposição subiu
  return "estavel";
}

const RISK_RANK: Record<RiskLevel, number> = { baixo: 0, moderado: 1, alto: 2, critico: 3 };

/** Mapa dimensão→load das dimensões COPSOQ visíveis e não-desfecho de um ciclo. */
function visibleLoadMap(
  registry: CrosswalkRegistry,
  exposures: DimensionExposure[],
): Map<string, number> {
  const outcomes = new Set(registry.dimensions.filter((d) => d.isOutcome).map((d) => d.id));
  const copsoq = new Set(
    registry.dimensions.filter((d) => d.instrument === "copsoq").map((d) => d.id),
  );
  return new Map(
    exposures
      .filter((e) => e.visible !== false && !outcomes.has(e.dimensionId) && copsoq.has(e.dimensionId))
      .map((e) => [e.dimensionId, e.load]),
  );
}

/**
 * Dimensão "assinatura" do driver: a célula COPSOQ de MAIOR força cuja dimensão está visível na
 * reavaliação mais recente. Fixa no tempo (segue a mesma dimensão em todos os ciclos), evitando o
 * artefato de comparar dimensões diferentes entre ciclos. Empate resolvido por id (determinístico).
 */
function signatureDimension(
  registry: CrosswalkRegistry,
  driverId: string,
  visibleNow: Map<string, number>,
): string | null {
  const copsoq = new Set(
    registry.dimensions.filter((d) => d.instrument === "copsoq").map((d) => d.id),
  );
  const candidates = registry.cells
    .filter((c) => c.driverId === driverId && copsoq.has(c.dimensionId) && visibleNow.has(c.dimensionId))
    .sort((a, b) => b.strength - a.strength || a.dimensionId.localeCompare(b.dimensionId));
  return candidates[0]?.dimensionId ?? null;
}

/** Exposição média das dimensões COPSOQ visíveis e não-desfecho de um ciclo. */
function meanVisibleLoad(
  registry: CrosswalkRegistry,
  exposures: DimensionExposure[],
): { mean: number; count: number } {
  const outcomes = new Set(registry.dimensions.filter((d) => d.isOutcome).map((d) => d.id));
  const copsoq = new Set(
    registry.dimensions.filter((d) => d.instrument === "copsoq").map((d) => d.id),
  );
  const visible = exposures.filter(
    (e) => e.visible !== false && !outcomes.has(e.dimensionId) && copsoq.has(e.dimensionId),
  );
  if (visible.length === 0) return { mean: 0, count: 0 };
  const sum = visible.reduce((s, e) => s + e.load, 0);
  return { mean: Math.round(sum / visible.length), count: visible.length };
}

export function buildReavaliacao(input: ReavaliacaoInput): ReavaliacaoResult {
  const { registry, cycles, pgrPlan, maintenanceByDriver } = input;

  const disclaimer =
    "Leitura longitudinal da exposição psicossocial medida (COPSOQ agregado, k-anonimato ≥ 5). A " +
    "associação entre medidas implementadas e queda de exposição é orientativa — sem grupo de " +
    "controle, é correlação, não prova de causalidade. A severidade é estrutural; só a exposição varia.";

  if (cycles.length === 0) {
    return {
      cycles: [],
      drivers: [],
      meanFirst: 0,
      meanLast: 0,
      meanDelta: 0,
      overallTrend: "estavel",
      improvedCount: 0,
      worsenedCount: 0,
      efficacy: null,
      disclaimer,
    };
  }

  // Agregado por ciclo (média de exposição visível).
  const cycleAggs: CycleAggregate[] = cycles.map((c) => {
    const { mean, count } = meanVisibleLoad(registry, c.exposures);
    return { cycleId: c.cycleId, label: c.label, meanLoad: mean, visibleDims: count };
  });

  // Mapa dimensão→load por ciclo (apenas dimensões COPSOQ visíveis, não-desfecho).
  const dimLabel = new Map(registry.dimensions.map((d) => [d.id, d.label]));
  const cycleLoadMaps = cycles.map((c) => visibleLoadMap(registry, c.exposures));
  // A assinatura é definida pela ÚLTIMA reavaliação (o que conseguimos enxergar agora).
  const latestVisible = cycleLoadMaps[cycleLoadMaps.length - 1]!;

  const drivers: DriverEvolution[] = [];
  for (const driver of registry.drivers) {
    const sig = signatureDimension(registry, driver.id, latestVisible);
    if (!sig) continue; // sem dimensão COPSOQ visível na reavaliação → fora do inventário

    const sevScore = driverSeverity(registry, driver.id).score;
    const points: EvolutionPoint[] = cycles.map((c, i) => {
      const load = cycleLoadMaps[i]!.get(sig) ?? 0;
      const { level, score } = classifyRisk(probabilityFromLoad(load).score, sevScore);
      return { cycleId: c.cycleId, label: c.label, load, riskLevel: level, riskScore: score };
    });

    const first = points[0]!;
    const last = points[points.length - 1]!;
    const delta = last.load - first.load;

    drivers.push({
      driverId: driver.id,
      label: driver.label,
      macroLayer: driver.macroLayer,
      dimensionId: sig,
      dimensionLabel: dimLabel.get(sig) ?? sig,
      points,
      firstLoad: first.load,
      lastLoad: last.load,
      delta,
      reduction: -delta,
      firstRisk: first.riskLevel,
      lastRisk: last.riskLevel,
      trend: trendFromDelta(delta),
      improved: RISK_RANK[last.riskLevel] < RISK_RANK[first.riskLevel],
    });
  }

  // Ordena por maior redução (melhoras primeiro), empate por id (determinístico).
  drivers.sort((a, b) => b.reduction - a.reduction || a.driverId.localeCompare(b.driverId));

  const meanFirst = cycleAggs[0]!.meanLoad;
  const meanLast = cycleAggs[cycleAggs.length - 1]!.meanLoad;
  const meanDelta = meanLast - meanFirst;

  // Eficácia honesta (Guia 11.4.4): exige DUAS condições — (1) atendimento à hierarquia (medida de
  // FONTE implementada) E (2) manutenção no tempo. Uma medida em desuso/burla NÃO é creditada,
  // mesmo que o risco tenha caído (a queda não pode ser atribuída a ela).
  let efficacy: ReavaliacaoEfficacy | null = null;
  if (pgrPlan) {
    const sourceTiers = new Set(["eliminacao", "organizacao"]);
    const improvedSet = new Set(drivers.filter((d) => d.improved).map((d) => d.driverId));
    const withSource = pgrPlan.risks
      .filter((r) =>
        r.measures.some((m) => sourceTiers.has(m.tier) && m.status === "implementada"),
      )
      .map((r) => r.driverId);
    const isMaintained = (id: string) => maintenanceByDriver?.[id] ?? true;
    const maintained = withSource.filter(isMaintained);
    const lapsedDriverIds = withSource.filter((id) => !isMaintained(id));
    efficacy = {
      withSourceMeasure: withSource.length,
      maintained: maintained.length,
      lapsed: lapsedDriverIds.length,
      // Só medidas MANTIDAS podem ser creditadas pela melhora.
      ofWhichImproved: maintained.filter((id) => improvedSet.has(id)).length,
      driverIds: withSource,
      lapsedDriverIds,
    };
  }

  return {
    cycles: cycleAggs,
    drivers,
    meanFirst,
    meanLast,
    meanDelta,
    overallTrend: trendFromDelta(meanDelta),
    improvedCount: drivers.filter((d) => d.improved).length,
    worsenedCount: drivers.filter((d) => d.trend === "piorando").length,
    efficacy,
    disclaimer,
  };
}

// ─── W6 · marca de eficácia por ação registrada (ciclo fechado) ───────────────────────────────
//
// Para cada medida gravada no plano (driver + dimensão + data), compara a exposição PUBLICADA da
// mesma dimensão no último ciclo fechado ATÉ a data da ação (linha de base) com o último ciclo
// fechado DEPOIS dela (reavaliação). É associação no tempo, nunca causa: sem grupo de controle,
// outras mudanças da organização podem explicar a variação. Dimensão protegida (n < 5) ou desfecho
// nunca entra; sem um dos dois ciclos, a marca é "inconclusiva" com o motivo.

export type MarcaEficacia = "eficaz" | "sem_efeito" | "inconclusiva";
export type MotivoInconclusiva = "sem_ciclo_posterior" | "sem_linha_de_base" | "dimensao_protegida";

export interface AcaoRegistrada {
  driverId: string;
  dimensionId: string;
  /** AAAA-MM-DD da primeira medida gravada para este driver e dimensão. */
  since: string;
}

export interface CicloPublicado {
  cycleId: string;
  /** AAAA-MM-DD em que a coorte foi fechada e publicada. */
  closedOn: string;
  exposures: DimensionExposure[];
}

export interface EficaciaDeAcao {
  driverId: string;
  dimensionId: string;
  marca: MarcaEficacia;
  /** Exposição depois − antes, em pontos (negativo = caiu). `null` quando inconclusiva. */
  delta: number | null;
  motivo: MotivoInconclusiva | null;
}

/** Variação mínima (pontos de exposição, 0..100) para ler mudança; a mesma régua da reavaliação. */
export const EFICACIA_LIMIAR = MEANINGFUL;

export function marcarEficaciaDeAcoes(
  registry: CrosswalkRegistry,
  acoes: readonly AcaoRegistrada[],
  ciclos: readonly CicloPublicado[],
): EficaciaDeAcao[] {
  // Uma marca por driver+dimensão, a partir da PRIMEIRA medida (o "antes" mais honesto).
  const primeira = new Map<string, AcaoRegistrada>();
  for (const a of acoes) {
    const k = `${a.driverId}|${a.dimensionId}`;
    const atual = primeira.get(k);
    if (!atual || a.since < atual.since) primeira.set(k, a);
  }
  const ordenados = [...ciclos].sort((x, y) => x.closedOn.localeCompare(y.closedOn) || x.cycleId.localeCompare(y.cycleId));
  const carga = (c: CicloPublicado | undefined, dim: string): number | null =>
    c ? (visibleLoadMap(registry, c.exposures).get(dim) ?? null) : null;

  return [...primeira.values()]
    .sort((x, y) => x.driverId.localeCompare(y.driverId) || x.dimensionId.localeCompare(y.dimensionId))
    .map((a) => {
      const base: EficaciaDeAcao = { driverId: a.driverId, dimensionId: a.dimensionId, marca: "inconclusiva", delta: null, motivo: null };
      const antes = ordenados.filter((c) => c.closedOn <= a.since).at(-1);
      const depois = ordenados.filter((c) => c.closedOn > a.since).at(-1);
      if (!depois) return { ...base, motivo: "sem_ciclo_posterior" };
      if (!antes) return { ...base, motivo: "sem_linha_de_base" };
      const l0 = carga(antes, a.dimensionId);
      const l1 = carga(depois, a.dimensionId);
      if (l0 === null || l1 === null) return { ...base, motivo: "dimensao_protegida" };
      const delta = Math.round(l1 - l0);
      return { ...base, marca: delta <= -EFICACIA_LIMIAR ? "eficaz" : "sem_efeito", delta };
    });
}
