import { test, expect } from "bun:test";
import { visibleScores, comparablePair, comparableSimulations } from "./index-coverage";
import { calculateIVO } from "./ivo-engine";
import { ivoCurrentCycle, ivoCurrentCycleCoberturaParcial, ivoPreviousCycle } from "@/mocks/ivo-mock";
import framework from "@/domain/packs/enterprise/ivo-framework.json";
import type { ProprietaryIndex } from "../pack/pack-types";
import { assessEsg, evidenceCoverage } from "../esg/evidence-coverage";
import { ESG_MAPPING } from "@/mocks/esg-mock";

const index = framework as unknown as ProprietaryIndex;
const partial = calculateIVO(ivoCurrentCycleCoberturaParcial, index);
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

import { coveredLevers } from "../priority/priority-engine";
import { FORECAST_LEVERS, pillarsFromIvo } from "@/mocks/forecast-mock";

test("prontidão ESG exige cobertura única de cada evidência declarada", () => {
  const valid = pillarsFromIvo(full);
  expect(assessEsg(valid, ESG_MAPPING).readiness?.overallScore).toBe(500);
  const partialBase = pillarsFromIvo(partial);
  const protectedItem = partialBase.find((p) => !p.visible)!;
  const observed = valid.find((p) => p.pillarId === protectedItem.pillarId)!;
  for (const p of [
    partialBase,
    [...valid, observed],
    valid.filter((x) => x !== observed),
    [...valid, protectedItem],
  ]) {
    expect(assessEsg(p, ESG_MAPPING).readiness).toBeNull();
  }
  expect(assessEsg(valid, { frameworks: [] }).readiness).toBeNull();
});

test("a retirada de um alvo afeta apenas as intervenções dependentes", () => {
  const valid = pillarsFromIvo(full);
  const supported = coveredLevers(valid, FORECAST_LEVERS);
  expect(supported).toHaveLength(7);
  const partialBase = pillarsFromIvo(partial);
  const before = coveredLevers(partialBase, FORECAST_LEVERS);
  expect(before).toHaveLength(6);
  expect(before.map((x) => x.id)).not.toContain("inclusao");
  const hidden = partialBase.find((p) => !p.visible)!;
  const removed = partialBase.filter((p) => p !== hidden);
  expect(coveredLevers(removed, FORECAST_LEVERS)).toEqual(before);
  expect(
    coveredLevers([...removed, { ...hidden, visible: true, score: NaN }], FORECAST_LEVERS),
  ).toEqual(before);
  expect(coveredLevers([...valid, hidden], FORECAST_LEVERS)).toEqual(before);
  expect(coveredLevers(valid, [{ ...supported[0], targetPillarIds: [] }])).toEqual([]);
});

import { simulationSignals } from "../signals/simulation-signals";
import { SIGNALS, PERCEPTION_BEHAVIOR_INPUT } from "@/mocks/signals-mock";
import { completeSimulation } from "./index-coverage";

test("Sinais e copiloto usam apenas pares observados, consentidos e inequívocos", () => {
  const read = (signals = SIGNALS) =>
    simulationSignals(full, true, PERCEPTION_BEHAVIOR_INPUT, signals);
  expect(read()?.pairs.map((p) => p.perceptionScore)).toEqual([500, 500, 500, 500]);
  expect(simulationSignals(full, false, PERCEPTION_BEHAVIOR_INPUT, SIGNALS)).toBeNull();
  expect(simulationSignals(null, true, PERCEPTION_BEHAVIOR_INPUT, SIGNALS)).toBeNull();
  const [first, ...rest] = SIGNALS;
  for (const signals of [
    rest,
    [...SIGNALS, first],
    [{ ...first, n: 4 }, ...rest],
    [{ ...first, value: NaN }, ...rest],
  ])
    expect(read(signals)).toBeNull();
  const bad = {
    ...full,
    lenses: full.lenses.map((l) => ({
      ...l,
      pillars: l.pillars.map((p) =>
        p.pillarId === first.relatedPillarId ? { ...p, visible: false } : p,
      ),
    })),
  };
  expect(simulationSignals(bad, true, PERCEPTION_BEHAVIOR_INPUT, SIGNALS)).toBeNull();
});
test("duplicação e valores fora da escala suspendem a classificação", () => {
  const [lens, ...rest] = full.lenses;
  const [first, ...others] = lens.pillars;
  for (const pillars of [
    [...lens.pillars, { ...first, visible: false }],
    [{ ...first, score: 1001 }, ...others],
    [{ ...first, score: NaN }, ...others],
  ]) {
    const bad = { ...full, lenses: [{ ...lens, pillars }, ...rest] };
    expect(completeSimulation(bad)).toBe(false);
    expect(visibleScores(bad).has(first.pillarId)).toBe(false);
  }
});

test("copiloto, fechamento e prévia de privacidade exigem o mesmo par", () => {
  const previous = { ...full, cycleId: "anterior" };
  expect(comparablePair(full, previous)).toBe(true);
  expect(comparablePair(null, previous)).toBe(false);
  expect(comparablePair(full, null)).toBe(false);
  expect(comparablePair(partial, previous)).toBe(false);
  expect(comparablePair(full, { ...partial, cycleId: "anterior" })).toBe(false);
});
test("a massa da demonstração tem cobertura completa e série comparável; o cenário parcial continua bloqueado", () => {
  const atual = calculateIVO(ivoCurrentCycle, index);
  const anterior = calculateIVO(ivoPreviousCycle, index);
  expect(atual.lenses.flatMap((l) => l.pillars).every((p) => p.visible)).toBe(true);
  expect(atual.ivoScore).toBe(627);
  expect(comparableSimulations([atual, anterior])).toBe(true);
  expect(comparableSimulations([partial, anterior])).toBe(false);
});
