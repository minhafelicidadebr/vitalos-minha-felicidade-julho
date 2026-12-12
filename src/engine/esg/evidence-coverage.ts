import type { EsgMapping, PillarScore } from "./esg-engine";

// Evidência completa no indicador exige todos os seus pilares, não só uma média disponível.
export function evidenceCoverage(mapping: EsgMapping, pillars: readonly PillarScore[]) {
  const visible = new Set(
    pillars
      .filter((p) => p.visible && Number.isFinite(p.score) && p.score >= 0 && p.score <= 1000)
      .map((p) => p.pillarId),
  );
  return mapping.frameworks.map((f) => {
    const total = f.datapoints.length;
    const complete = f.datapoints.filter(
      (d) => d.pillars.length > 0 && d.pillars.every((id) => visible.has(id)),
    ).length;
    return { id: f.id, name: f.name, complete, total };
  });
}
