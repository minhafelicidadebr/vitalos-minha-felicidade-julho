import { describe, expect, test } from "bun:test";
import { COVERAGE_PARAMS_V1, computeCoverage, type CoverageRecorteInput } from "./coverage-engine";

const cell = (r: ReturnType<typeof computeCoverage>, key: string) => r.recortes.find((x) => x.key === key)!.cell;

describe("E3 · cobertura por recorte", () => {
  test("taxa usa o quadro informado como denominador e 60% é só parâmetro demonstrativo", () => {
    const r = computeCoverage([
      { key: "A", responses: 6, headcount: 10 },
      { key: "B", responses: 5, headcount: 20 },
    ]);
    expect(r.referencePct).toBe(60);
    expect(r.referenceStatus).toBe("parametro_demonstrativo");
    expect(cell(r, "A")).toEqual({ state: "visible", ratePct: 60, warning: null });
    expect(cell(r, "B")).toEqual({ state: "visible", ratePct: 25, warning: "below_reference" });
    expect(r.total).toEqual({ state: "visible", ratePct: 37, warning: "below_reference" });
  });

  test("abaixo da referência é aviso, nunca bloqueio, quando k ≥ 5", () => {
    const r = computeCoverage([{ key: "A", responses: 5, headcount: 100 }]);
    expect(r.blocking).toBe(false);
    expect(cell(r, "A")).toMatchObject({ state: "visible", warning: "below_reference" });
  });

  test("n = 4 protege; n = 5 aparece", () => {
    const r4 = computeCoverage([{ key: "A", responses: 4, headcount: 5 }]);
    expect(cell(r4, "A")).toEqual({ state: "protected", reason: "below_k" });
    expect(r4.total).toEqual({ state: "protected", reason: "below_k" });
    const r5 = computeCoverage([{ key: "A", responses: 5, headcount: 5 }]);
    expect(cell(r5, "A")).toEqual({ state: "visible", ratePct: 100, warning: null });
  });

  test("supressão secundária: total − visíveis nunca isola um grupo menor que k", () => {
    const r = computeCoverage([
      { key: "A", responses: 9, headcount: 10 },
      { key: "B", responses: 6, headcount: 10 },
      { key: "C", responses: 2, headcount: 3 },
    ]);
    expect(cell(r, "C")).toEqual({ state: "protected", reason: "below_k" });
    expect(cell(r, "B")).toEqual({ state: "protected", reason: "secondary" });
    expect(cell(r, "A").state).toBe("visible");
  });

  test("propriedade em 500 cenários: soma dos protegidos é 0 ou ≥ k", () => {
    let s = 7;
    const rand = () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    for (let i = 0; i < 500; i++) {
      const recortes: CoverageRecorteInput[] = Array.from({ length: 1 + Math.floor(rand() * 5) }, (_, j) => {
        const responses = Math.floor(rand() * 12);
        return { key: `R${j}`, responses, headcount: responses + Math.floor(rand() * 10) };
      });
      const r = computeCoverage(recortes);
      if (r.total.state === "protected") continue;
      const prot = r.recortes.filter((x) => x.cell.state === "protected").map((x) => x.key);
      const sum = recortes.filter((x) => prot.includes(x.key)).reduce((a, x) => a + x.responses, 0);
      if (prot.length > 0) expect(sum).toBeGreaterThanOrEqual(COVERAGE_PARAMS_V1.k);
    }
  });

  test("recorte em branco (0 respostas) fica protegido e não vira 0%", () => {
    const r = computeCoverage([
      { key: "A", responses: 8, headcount: 10 },
      { key: "B", responses: 7, headcount: 10 },
      { key: "C", responses: 0, headcount: 4 },
    ]);
    expect(cell(r, "C")).toEqual({ state: "protected", reason: "below_k" });
    expect(JSON.stringify(r)).not.toContain('"ratePct":0');
  });

  test("controle sem recorte: um único grupo com quadro informado", () => {
    const r = computeCoverage([{ key: "todos", responses: 12, headcount: 30 }]);
    expect(r.total).toEqual({ state: "visible", ratePct: 40, warning: "below_reference" });
  });

  test("quadro não informado ou menor que as respostas vira aviso, não taxa inventada", () => {
    const r = computeCoverage([
      { key: "A", responses: 6, headcount: null },
      { key: "B", responses: 8, headcount: 5 },
    ]);
    expect(cell(r, "A")).toEqual({ state: "no_headcount" });
    expect(cell(r, "B")).toEqual({ state: "inconsistent", warning: "headcount_below_responses" });
    expect(r.total).toEqual({ state: "no_headcount" });
  });

  test("recorte que some entre ciclos: ciclo 2 com n = 3 fica protegido e arrasta a supressão secundária", () => {
    const c1 = computeCoverage([{ key: "A", responses: 8, headcount: 10 }, { key: "B", responses: 6, headcount: 8 }]);
    const c2 = computeCoverage([{ key: "A", responses: 8, headcount: 10 }, { key: "B", responses: 3, headcount: 8 }]);
    expect(cell(c1, "B").state).toBe("visible");
    expect(cell(c2, "B")).toEqual({ state: "protected", reason: "below_k" });
    expect(cell(c2, "A")).toEqual({ state: "protected", reason: "secondary" });
  });

  test("versão dos parâmetros acompanha o resultado", () => {
    expect(computeCoverage([]).paramsId).toBe("q1-coverage.v1");
  });
});

describe("E3 · referência de cobertura não afeta a classificação de risco", () => {
  test("nenhum motor de risco importa o motor de cobertura", async () => {
    const { readFileSync } = await import("node:fs");
    for (const f of ["pgr-engine.ts", "inventory-draft-engine.ts", "reavaliacao-engine.ts", "q1-criteria.ts", "sentinel-triage-engine.ts"])
      expect(readFileSync(`src/engine/nr1/${f}`, "utf8")).not.toContain("coverage-engine");
  });

  test("trocar a referência (10%, 60%, 99%) muda só o aviso, nunca o risco do plano nem o inventário", async () => {
    const { NR1_CROSSWALK, DEMO_COPSOQ_EXPOSURE } = await import("@/mocks/nr1-crosswalk-mock");
    const { buildPgrPlan } = await import("./pgr-engine");
    const { buildInventoryDraft } = await import("./inventory-draft-engine");
    const fx = await import("@/domain/nr1/q1-nr1-onda1.fixtures");
    const { MTE_FACTORS_DRAFT } = await import("@/domain/nr1/mte-factors.draft");
    const risk = () => [
      buildPgrPlan({ registry: NR1_CROSSWALK, exposures: DEMO_COPSOQ_EXPOSURE, measures: [], generatedAt: "2027-01-01" }),
      buildInventoryDraft({ groups: fx.ONDA1_GROUPS, dimensionIds: fx.ONDA1_DIMENSIONS, registry: NR1_CROSSWALK, evidence: fx.ONDA1_EVIDENCE, reviews: fx.ONDA1_REVIEWS, factors: MTE_FACTORS_DRAFT }),
    ];
    const before = JSON.stringify(risk());
    const warnings = [0.1, 0.6, 0.99].map((value) => {
      const cov = computeCoverage(fx.ONDA1_COVERAGE, { ...COVERAGE_PARAMS_V1, reference: { value, status: "parametro_demonstrativo" } });
      expect(JSON.stringify(risk())).toBe(before);
      return cov.total;
    });
    expect(warnings.map((w) => (w.state === "visible" ? w.warning : w.state))).toEqual([null, "below_reference", "below_reference"]);
  });
});
