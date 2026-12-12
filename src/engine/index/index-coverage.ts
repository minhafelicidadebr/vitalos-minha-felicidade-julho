import type { IVOResult } from "./ivo-engine";

// Somente para provas sintéticas. Cobertura completa não valida o método institucional.
export function completeSimulation(result: IVOResult): boolean {
  return (
    Number.isFinite(result.ivoScore) &&
    result.lenses.length > 0 &&
    result.lenses.every(
      (l) =>
        l.pillars.length > 0 &&
        Number.isFinite(l.score) &&
        l.pillars.every((p) => p.visible && Number.isFinite(p.mean) && Number.isFinite(p.score)),
    )
  );
}

/** Mantém o vínculo entre visibilidade e pontuação até a seleção das perguntas. */
export function visibleScores(result: IVOResult) {
  return new Map(
    result.lenses.flatMap((l) =>
      l.pillars.filter((p) => p.visible).map((p) => [p.pillarId, p.score] as const),
    ),
  );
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
