import { describe, expect, test } from "bun:test";
import { NR1_CROSSWALK as R } from "@/mocks/nr1-crosswalk-mock";
import { driverCells, driverNeed, synergicDrivers } from "./driver-world-engine";

describe("driver-world-engine", () => {
  test("células do driver: só COPSOQ, sem desfechos, da mais forte para a mais fraca", () => {
    const outcomes = new Set(R.dimensions.filter((d) => d.isOutcome).map((d) => d.id));
    for (const d of R.drivers) {
      const cells = driverCells(R, d.id, "copsoq");
      expect(cells.length).toBeGreaterThan(0);
      expect(cells.every((c) => !outcomes.has(c.dimensionId))).toBe(true);
      for (let i = 1; i < cells.length; i++) expect(cells[i - 1]!.strength).toBeGreaterThanOrEqual(cells[i]!.strength);
    }
  });

  test("sinérgicos: nunca o próprio driver, compartilham dimensão e são simétricos no escore", () => {
    for (const d of R.drivers) {
      const syn = synergicDrivers(R, d.id, 12);
      expect(syn.some((s) => s.driverId === d.id)).toBe(false);
      for (const s of syn) {
        expect(s.shared.length).toBeGreaterThan(0);
        const back = synergicDrivers(R, s.driverId, 12).find((x) => x.driverId === d.id);
        expect(back?.score).toBe(s.score);
      }
    }
  });

  test("sem medição publicada não há posição; com medição a posição segue o dado", () => {
    expect(driverNeed(R, "carga", []).rank).toBeNull();
    expect(driverNeed(R, "carga", [{ dimensionId: "demands_quant", load: 80, visible: false }]).rank).toBeNull();
    const cargaAlta = driverNeed(R, "carga", [{ dimensionId: "demands_quant", load: 90 }, { dimensionId: "insecurity", load: 10 }]);
    const futuroAlto = driverNeed(R, "carga", [{ dimensionId: "demands_quant", load: 10 }, { dimensionId: "insecurity", load: 90 }]);
    expect(cargaAlta.rank).toBe(1);
    expect(futuroAlto.rank!).toBeGreaterThan(1);
    expect(driverNeed(R, "futuro", [{ dimensionId: "demands_quant", load: 10 }, { dimensionId: "insecurity", load: 90 }]).rank).toBe(1);
  });
});
