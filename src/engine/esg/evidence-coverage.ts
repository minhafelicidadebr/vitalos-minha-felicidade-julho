import { deriveEsgReadiness, type EsgMapping, type PillarScore } from "./esg-engine";

// Um identificador duplicado é ambíguo mesmo que um dos valores seja publicável.
export function evidenceCoverage(mapping: EsgMapping, pillars: readonly PillarScore[]) {
  const seen = new Set<string>();
  const visible = new Set<string>();
  for (const p of pillars) {
    if (
      !seen.has(p.pillarId) &&
      p.visible === true &&
      Number.isFinite(p.score) &&
      p.score >= 0 &&
      p.score <= 1000
    )
      visible.add(p.pillarId);
    else visible.delete(p.pillarId);
    seen.add(p.pillarId);
  }
  return mapping.frameworks.map((f) => {
    const total = f.datapoints.length;
    const complete = f.datapoints.filter(
      (d) =>
        d.pillars.length > 0 &&
        new Set(d.pillars).size === d.pillars.length &&
        d.pillars.every((id) => visible.has(id)),
    ).length;
    return { id: f.id, name: f.name, complete, total };
  });
}

export function assessEsg(pillars: PillarScore[], mapping: EsgMapping) {
  const coverage = evidenceCoverage(mapping, pillars);
  const ready = coverage.length > 0 && coverage.every((f) => f.total > 0 && f.complete === f.total);
  return { coverage, readiness: ready ? deriveEsgReadiness(pillars, mapping) : null };
}
