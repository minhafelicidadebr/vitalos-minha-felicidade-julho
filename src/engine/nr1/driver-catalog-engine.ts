// Catálogo de drivers (W3): os 12 drivers canônicos do crosswalk, agrupados por macrocamada e
// ordenados pela exposição COPSOQ publicada (o MESMO ranking da /matriz). Puro e determinístico.
// Sem exposição medida, a ordem é a do registro (nunca uma ordem inventada).
import { rankDriversByExposure, type CrosswalkRegistry, type DimensionExposure, type MeteAxis } from "./crosswalk-engine";

export interface CatalogDriver {
  driverId: string;
  label: string;
  description: string;
  macroLayer: string;
  meteAxis: MeteAxis;
  /** Posição na ordem geral (1 = maior necessidade coletiva medida). */
  rank: number;
  score: number;
  priority: boolean;
  topDimension: { id: string; label: string; load: number } | null;
}

export interface DriverCatalog {
  measured: boolean;
  matrixVersion: string;
  /** Na ordem geral. */
  drivers: CatalogDriver[];
  /** Macrocamadas ordenadas pelo melhor driver de cada uma; drivers na ordem geral. */
  groups: Array<{ macroLayer: string; drivers: CatalogDriver[] }>;
}

export function buildDriverCatalog(registry: CrosswalkRegistry, exposures: readonly DimensionExposure[]): DriverCatalog {
  const measured = exposures.some((e) => e.visible !== false);
  const byId = new Map(registry.drivers.map((d) => [d.id, d]));
  const ordered = measured
    ? rankDriversByExposure(registry, [...exposures])
    : registry.drivers.map((d) => ({ driverId: d.id, label: d.label, score: 0, topDimension: null, priority: false }));
  const drivers: CatalogDriver[] = ordered.map((n, i) => {
    const d = byId.get(n.driverId)!;
    return {
      driverId: d.id,
      label: d.label,
      description: d.description,
      macroLayer: d.macroLayer,
      meteAxis: d.meteAxis,
      rank: i + 1,
      score: n.score,
      priority: n.priority,
      topDimension: n.topDimension,
    };
  });
  const groups: DriverCatalog["groups"] = [];
  for (const d of drivers) {
    let g = groups.find((x) => x.macroLayer === d.macroLayer);
    if (!g) groups.push((g = { macroLayer: d.macroLayer, drivers: [] }));
    g.drivers.push(d);
  }
  return { measured, matrixVersion: registry.version, drivers, groups };
}
