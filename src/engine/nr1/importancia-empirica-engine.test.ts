import { describe, expect, test } from "bun:test";
import { NR1_CROSSWALK as R } from "@/mocks/nr1-crosswalk-mock";
import {
  blendWeight,
  confidenceStamp,
  controlGap,
  correlationMatrix,
  dimensionImportance,
  driverImportance,
  driverPriorities,
  IMPORTANCIA_N_MIN,
  mulberry32,
  rankTransform,
  shapleyR2,
} from "./importancia-empirica-engine";

const DIMS = R.dimensions.filter((d) => d.instrument === "copsoq" && !d.isOutcome).map((d) => d.id);

/** Linhas sintéticas: o desfecho depende de `driverDim` (+ ruído). */
function rows(n: number, seed: number, driverDim = "demands_quant", noise = 0.5) {
  const r = mulberry32(seed);
  return Array.from({ length: n }, () => {
    const row: Record<string, number> = {};
    for (const d of DIMS) row[d] = Math.round(r() * 40) / 10;
    row.burnout = row[driverDim]! + (r() - 0.5) * noise * 4;
    return row;
  });
}

describe("camada empírica · motor", () => {
  test("postos médios nos empates (Spearman)", () => {
    expect(rankTransform([10, 20, 20, 5])).toEqual([2, 3.5, 3.5, 1]);
  });

  test("dominância: as fatias de Shapley somam o R² do modelo completo", () => {
    const rand = mulberry32(7);
    const cols = Array.from({ length: 5 }, () => Array.from({ length: 80 }, () => rand()));
    cols[4] = cols[4]!.map((v, i) => v + cols[0]![i]! * 2 + cols[1]![i]!);
    const { phi, r2 } = shapleyR2(correlationMatrix(cols), 4);
    expect(phi.reduce((a, b) => a + b, 0)).toBeCloseTo(r2, 8);
    expect(phi[0]!).toBeGreaterThan(phi[1]!);
    expect(phi[1]!).toBeGreaterThan(phi[2]!);
  });

  test("porta de amostra: abaixo de 50 respondentes não há estimativa", () => {
    const r = dimensionImportance({ rows: rows(IMPORTANCIA_N_MIN - 1, 1), dimensionIds: DIMS, outcomeId: "burnout", bootstrap: 10 });
    expect(r).toEqual({ ok: false, reason: "n_insuficiente", n: 49 });
    expect(dimensionImportance({ rows: rows(50, 1), dimensionIds: DIMS, outcomeId: "burnout", bootstrap: 10 }).ok).toBe(true);
  });

  test("linha incompleta não conta para n; desfecho constante → sem sinal", () => {
    const base = rows(55, 2);
    for (const r of base.slice(0, 6)) delete r.influence;
    expect(dimensionImportance({ rows: base, dimensionIds: DIMS, outcomeId: "burnout", bootstrap: 5 })).toMatchObject({ ok: false, reason: "n_insuficiente", n: 49 });
    const flat = rows(60, 3).map((r) => ({ ...r, burnout: 3 }));
    expect(dimensionImportance({ rows: flat, dimensionIds: DIMS, outcomeId: "burnout", bootstrap: 5 })).toMatchObject({ ok: false, reason: "sem_sinal" });
  });

  test("reprodutível: mesma entrada e semente → mesmo resultado; semente diferente muda só o IC", () => {
    const data = rows(120, 4);
    const a = dimensionImportance({ rows: data, dimensionIds: DIMS, outcomeId: "burnout", bootstrap: 40, seed: 11 });
    const b = dimensionImportance({ rows: data, dimensionIds: DIMS, outcomeId: "burnout", bootstrap: 40, seed: 11 });
    const c = dimensionImportance({ rows: data, dimensionIds: DIMS, outcomeId: "burnout", bootstrap: 40, seed: 12 });
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    if (!a.ok || !c.ok) throw new Error("esperava estimativa");
    expect(c.value.share).toEqual(a.value.share);
    expect(JSON.stringify(c.value.replicates)).not.toBe(JSON.stringify(a.value.replicates));
  });

  test("recupera a estrutura: o desfecho que depende de Exig. quantitativas põe Carga no topo, com IC", () => {
    const d = dimensionImportance({ rows: rows(200, 5), dimensionIds: DIMS, outcomeId: "burnout", bootstrap: 60 });
    if (!d.ok) throw new Error(d.reason);
    const top = d.value.dimensionIds[d.value.share.indexOf(Math.max(...d.value.share))];
    expect(top).toBe("demands_quant");
    const reading = driverImportance(R, d.value);
    const best = [...reading.drivers].sort((a, b) => b.empirica! - a.empirica!)[0]!;
    expect(best.driverId).toBe("carga");
    expect(best.ic![0]).toBeLessThanOrEqual(best.empirica!);
    expect(best.ic![1]).toBeGreaterThanOrEqual(best.empirica!);
    expect(reading.drivers.reduce((s, x) => s + x.empirica!, 0)).toBeCloseTo(1, 6);
    expect(reading.drivers.reduce((s, x) => s + x.combinada, 0)).toBeCloseTo(1, 6);
  });

  test("desfecho nunca é driver nem preditor; sem medida empírica vale só a referência", () => {
    const ref = driverImportance(R, null);
    expect(ref.drivers.map((d) => d.driverId)).toEqual(R.drivers.map((d) => d.id));
    expect(ref.selo).toBe("referencia");
    expect(ref.drivers.every((d) => d.empirica === null && d.ic === null && d.combinada === d.referencia)).toBe(true);
    expect(DIMS).not.toContain("burnout");
    expect(DIMS).not.toContain("offensive_behaviors");
  });

  test("mistura w = n/(n+100) e selo de confiança", () => {
    expect(blendWeight(49)).toBe(0);
    expect(blendWeight(50)).toBeCloseTo(1 / 3, 10);
    expect(blendWeight(300)).toBeCloseTo(0.75, 10);
    expect(confidenceStamp(0)).toBe("referencia");
    expect(confidenceStamp(blendWeight(100))).toBe("mista");
    expect(confidenceStamp(blendWeight(400))).toBe("empirica");
  });

  test("lacuna de controle e prioridade = exposição × importância × lacuna", () => {
    expect(controlGap(["eliminacao", "organizacao"], [])).toBe(1);
    expect(controlGap(["eliminacao", "organizacao"], ["eliminacao", "organizacao"])).toBe(0);
    expect(controlGap(["eliminacao", "monitoramento"], ["monitoramento"])).toBe(0.8);
    const reading = driverImportance(R, null);
    const pr = driverPriorities(R, [{ dimensionId: "demands_quant", load: 80 }], reading, { carga: 0.5 });
    const carga = pr.find((p) => p.driverId === "carga")!;
    expect(carga.exposicao).toBe(0.8);
    expect(carga.prioridade).toBe(Math.round(0.8 * carga.importancia * 0.5 * 100));
    expect(pr.find((p) => p.driverId === "proposito")!.prioridade).toBeNull();
    expect(driverPriorities(R, [{ dimensionId: "demands_quant", load: 80, visible: false }], reading, {}).every((p) => p.prioridade === null)).toBe(true);
  });
});
