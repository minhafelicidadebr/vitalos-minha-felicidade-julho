import { expect, test } from "bun:test";
import { passportGuidance } from "./passport-guidance";
test("limites prevalecem sobre o papel", () => {
  for (const state of ["protected", "review", "collecting", "no_data"] as const) {
    const evidence = { state, measuredOn: null };
    expect(passportGuidance(evidence, "RH_ADMIN")).toEqual(passportGuidance(evidence));
    expect(passportGuidance(evidence)).toHaveLength(1);
  }
});
test("publicação orienta por perspectiva, sem prometer tendência", () => {
  const e = { state: "available", measuredOn: null } as const;
  expect(passportGuidance(e, "RH_ADMIN")[0]).toContain("fator publicado");
  expect(passportGuidance(e, "LIDER_EQUIPE")[0]).toContain("rotina");
  expect(passportGuidance(e, "SST_PROFISSIONAL")[0]).toContain("diagnóstico");
  expect(passportGuidance(e, "__proto__")).toEqual(passportGuidance(e));
  expect(passportGuidance(e)[1]).toContain("pendente");
  expect(passportGuidance({ ...e, measuredOn: "2026-06-30" })[1]).toContain("população");
});
