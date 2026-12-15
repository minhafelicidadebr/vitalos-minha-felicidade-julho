import type { IVOResult } from "../index/ivo-engine";
import { visibleScores } from "../index/index-coverage";
import { reconcileSignals, visibleSignals, type SignalAggregate } from "./signals-engine";

// O índice representa o conjunto especificado. Nunca mudar o denominador silenciosamente.
export function simulationSignals(
  current: IVOResult | null,
  consented: boolean,
  targets: readonly { pillarId: string; pillarName: string }[],
  signals: SignalAggregate[],
) {
  if (!consented || !current || !targets.length) return null;
  const scores = visibleScores(current);
  const shown = visibleSignals(signals);
  const pairs = [];
  const seen = new Set<string>();
  for (const { pillarId, pillarName } of targets) {
    const perceptionScore = scores.get(pillarId);
    const matches = shown.filter((s) => s.relatedPillarId === pillarId);
    if (seen.has(pillarId) || perceptionScore === undefined || matches.length !== 1) return null;
    seen.add(pillarId);
    const { value, n } = matches[0];
    if (!Number.isSafeInteger(n) || !Number.isFinite(value) || value < 0 || value > 100)
      return null;
    pairs.push({ pillarId, pillarName, perceptionScore, behaviorValue: value });
  }
  return reconcileSignals(pairs);
}
