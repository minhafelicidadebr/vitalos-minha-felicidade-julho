import { describe, expect, test } from "bun:test";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { buildDriverCatalog } from "./driver-catalog-engine";

const exp = (pairs: Record<string, number>) => Object.entries(pairs).map(([dimensionId, load]) => ({ dimensionId, load, visible: true }));

describe("catálogo de drivers (W3)", () => {
  test("12 drivers, cada um uma vez, agrupados por macrocamada", () => {
    const c = buildDriverCatalog(NR1_CROSSWALK, []);
    expect(c.drivers).toHaveLength(12);
    expect(c.groups.flatMap((g) => g.drivers)).toHaveLength(12);
    expect(new Set(c.groups.map((g) => g.macroLayer))).toEqual(new Set(NR1_CROSSWALK.drivers.map((d) => d.macroLayer)));
  });

  test("sem exposição medida: ordem do registro, nada priorizado", () => {
    const c = buildDriverCatalog(NR1_CROSSWALK, []);
    expect(c.measured).toBe(false);
    expect(c.drivers.map((d) => d.driverId)).toEqual(NR1_CROSSWALK.drivers.map((d) => d.id));
    expect(c.drivers.every((d) => !d.priority && d.topDimension === null)).toBe(true);
  });

  test("a ordem muda com o dado publicado", () => {
    const carga = buildDriverCatalog(NR1_CROSSWALK, exp({ demands_quant: 90, work_pace: 85, social_support: 10, community: 10 }));
    const apoio = buildDriverCatalog(NR1_CROSSWALK, exp({ demands_quant: 10, work_pace: 10, social_support: 90, community: 88 }));
    expect(carga.drivers[0]!.driverId).toBe("carga");
    expect(apoio.drivers[0]!.driverId).toBe("apoio");
    expect(carga.groups[0]!.macroLayer).toBe("Condições");
    expect(apoio.groups[0]!.macroLayer).toBe("Relações");
  });

  test("dimensão protegida (visible:false) e desfecho não pesam", () => {
    const base = buildDriverCatalog(NR1_CROSSWALK, exp({ social_support: 70 }));
    const comProtegida = buildDriverCatalog(NR1_CROSSWALK, [...exp({ social_support: 70 }), { dimensionId: "demands_quant", load: 99, visible: false }, { dimensionId: "burnout", load: 99, visible: true }]);
    expect(comProtegida.drivers.map((d) => d.driverId)).toEqual(base.drivers.map((d) => d.driverId));
  });
});
