// Mundo do Driver (W4) · cálculos puros sobre o MESMO crosswalk da /matriz e do catálogo. Sem texto
// de tela (os rótulos vêm do domínio); determinístico; desfechos nunca entram.
import {
  rankDriversByExposure,
  type CrosswalkCell,
  type CrosswalkRegistry,
  type DimensionExposure,
  type Instrument,
} from "./crosswalk-engine";

/** Células do driver num instrumento, da mais forte para a mais fraca (desfechos fora). */
export function driverCells(registry: CrosswalkRegistry, driverId: string, instrument: Instrument): CrosswalkCell[] {
  const dims = new Map(registry.dimensions.map((d) => [d.id, d]));
  return registry.cells
    .filter((c) => c.driverId === driverId && dims.get(c.dimensionId)?.instrument === instrument && !dims.get(c.dimensionId)?.isOutcome)
    .sort((a, b) => b.strength - a.strength || a.dimensionId.localeCompare(b.dimensionId));
}

export interface DriverSynergy {
  driverId: string;
  /** Σ min(força) nas dimensões COPSOQ que os dois drivers compartilham. */
  score: number;
  shared: string[];
}

/** Drivers que agem sobre as mesmas dimensões medidas (sinergia de intervenção, não causalidade). */
export function synergicDrivers(registry: CrosswalkRegistry, driverId: string, max = 3): DriverSynergy[] {
  const mine = new Map(driverCells(registry, driverId, "copsoq").map((c) => [c.dimensionId, c.strength]));
  return registry.drivers
    .filter((d) => d.id !== driverId)
    .map((d) => {
      let score = 0;
      const shared: string[] = [];
      for (const c of driverCells(registry, d.id, "copsoq")) {
        const s = mine.get(c.dimensionId);
        if (s === undefined) continue;
        score += Math.min(s, c.strength);
        shared.push(c.dimensionId);
      }
      return { driverId: d.id, score: Math.round(score * 100) / 100, shared };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.driverId.localeCompare(b.driverId))
    .slice(0, max);
}

export interface DriverNeedReading {
  measured: boolean;
  rank: number | null;
  total: number;
  score: number;
  priority: boolean;
  topDimension: { id: string; label: string; load: number } | null;
}

/** Posição do driver na ordem de atenção pela exposição publicada (null sem medição). */
export function driverNeed(registry: CrosswalkRegistry, driverId: string, exposures: readonly DimensionExposure[]): DriverNeedReading {
  const total = registry.drivers.length;
  const measured = exposures.some((e) => e.visible !== false);
  if (!measured) return { measured, rank: null, total, score: 0, priority: false, topDimension: null };
  const ranking = rankDriversByExposure(registry, [...exposures]);
  const i = ranking.findIndex((n) => n.driverId === driverId);
  const n = ranking[i];
  if (!n) return { measured, rank: null, total, score: 0, priority: false, topDimension: null };
  return { measured, rank: i + 1, total, score: n.score, priority: n.priority, topDimension: n.topDimension };
}
