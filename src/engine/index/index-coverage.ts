import type { IVOResult } from "./ivo-engine";

// Somente para provas sintéticas. Cobertura completa não valida o método institucional.
export function completeSimulation(result: IVOResult): boolean {
  const pillars = result.lenses.flatMap((l) => l.pillars);
  return (
    visibleScores(result).size === pillars.length &&
    new Set(result.lenses.map((l) => l.lensId)).size === result.lenses.length &&
    Number.isFinite(result.ivoScore) &&
    result.ivoScore >= 0 &&
    result.ivoScore <= 1000 &&
    result.lenses.length > 0 &&
    result.lenses.every(
      (l) => l.pillars.length > 0 && Number.isFinite(l.score) && l.score >= 0 && l.score <= 1000,
    )
  );
}

/** Mantém o vínculo entre visibilidade e pontuação até a seleção das perguntas. */
export function visibleScores(result: IVOResult) {
  const scores = new Map<string, number>();
  const seen = new Set<string>();
  for (const p of result.lenses.flatMap((l) => l.pillars)) {
    if (seen.has(p.pillarId)) scores.delete(p.pillarId);
    else if (
      p.visible &&
      Number.isFinite(p.mean) &&
      Number.isFinite(p.score) &&
      p.score >= 0 &&
      p.score <= 1000
    )
      scores.set(p.pillarId, p.score);
    seen.add(p.pillarId);
  }
  return scores;
}

export function comparableSimulations(cycles: readonly IVOResult[]) {
  if (cycles.length < 2 || new Set(cycles.map((c) => c.cycleId)).size !== cycles.length)
    return false;
  const first = cycles[0];
  const structure = (r: IVOResult) =>
    JSON.stringify(r.lenses.map((l) => [l.lensId, l.pillars.map((p) => [p.pillarId, p.weight])]));
  const reference = structure(first);
  return cycles.every(
    (c) =>
      c.organizationId === first.organizationId &&
      completeSimulation(c) &&
      structure(c) === reference,
  );
}

export function comparablePair(current: IVOResult | null, previous: IVOResult | null) {
  return !!current && !!previous && comparableSimulations([current, previous]);
}
