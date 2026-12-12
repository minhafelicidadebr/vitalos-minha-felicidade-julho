import { test, expect } from "bun:test";
import { visibleScores, comparableSimulations } from "./index-coverage";
import { calculateIVO } from "./ivo-engine";
import { ivoCurrentCycle } from "@/mocks/ivo-mock";
import framework from "@/domain/packs/enterprise/ivo-framework.json";
import type { ProprietaryIndex } from "../pack/pack-types";
import { evidenceCoverage } from "../esg/evidence-coverage";
import { ESG_MAPPING } from "@/mocks/esg-mock";

const index = framework as unknown as ProprietaryIndex;
const partial = calculateIVO(ivoCurrentCycle, index);
const full = calculateIVO(
  {
    ...ivoCurrentCycle,
    aggregates: ivoCurrentCycle.aggregates.map((p) => ({ ...p, n: 12, mean: 3 })),
  },
  index,
);
test("não prioriza valores neutros imputados, mas aceita médias observadas de 500", () => {
  const hidden = partial.lenses.flatMap((l) => l.pillars).find((p) => !p.visible)!;
  expect(visibleScores(partial).has(hidden.pillarId)).toBe(false);
  expect(visibleScores(full).get(hidden.pillarId)).toBe(500);
});
test("a série exige ciclos distintos, mesma organização, estrutura e cobertura", () => {
  const next = { ...full, cycleId: "novo" };
  expect(comparableSimulations([full, next])).toBe(true);
  for (const bad of [
    full,
    { ...partial, cycleId: "outro" },
    { ...next, organizationId: "outra" },
    { ...next, lenses: next.lenses.slice(1) },
  ]) {
    expect(comparableSimulations([full, bad])).toBe(false);
  }
  expect(comparableSimulations([])).toBe(false);
});
test("ESG conta somente indicadores com todos os pilares visíveis", () => {
  const source = ESG_MAPPING.frameworks[0];
  const mapping = {
    frameworks: [{ ...source, datapoints: [{ ...source.datapoints[0], pillars: ["a", "b"] }] }],
  };
  const a = { pillarId: "a", visible: true, score: 500, name: "a" };
  const b = { ...a, pillarId: "b" };
  expect(evidenceCoverage(mapping, [a, b])[0].complete).toBe(1);
  for (const pillars of [[a], [a, { ...b, visible: false }], [a, { ...b, score: NaN }]])
    expect(evidenceCoverage(mapping, pillars)[0].complete).toBe(0);
});
