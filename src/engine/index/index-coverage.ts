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
