import { expect, test } from "bun:test";
import { passportGuidance } from "./passport-guidance";
test("limites prevalecem sobre o papel", () => {
  for (const state of ["protected", "review", "collecting", "no_data"] as const) {
    const evidence = { state, measuredOn: null };
    expect(passportGuidance(evidence, "RH_ADMIN")).toEqual(passportGuidance(evidence));
    expect(passportGuidance(evidence).action).not.toContain("Escolha um fator");
  }
});
test("publicação orienta por perspectiva, sem prometer tendência", () => {
  const e = { state: "available", measuredOn: null } as const;
  expect(passportGuidance(e, "RH_ADMIN").action).toContain("fator publicado");
  expect(passportGuidance(e, "LIDER_EQUIPE").action).toContain("rotina");
  expect(passportGuidance(e, "SST_PROFISSIONAL").action).toContain("diagnóstico");
  expect(passportGuidance(e, "__proto__")).toEqual(passportGuidance(e));
  expect(passportGuidance(e).limit).toContain("pendente");
  expect(passportGuidance({ ...e, measuredOn: "2026-06-30" }).limit).toContain("população");
});

test("cada situação tem caso próprio e duas devolutivas distintas", () => {
  const cases = new Set<string>();
  for (const state of ["available", "review", "protected", "no_data", "collecting"] as const) {
    const lesson = passportGuidance({ state, measuredOn: null });
    cases.add(lesson.scenario);
    cases.add(lesson.transfer.scenario);
    expect(lesson.options[lesson.correct][1]).toStartWith("Boa decisão");
    const expected = {
      available: "Investigar",
      protected: "Criar",
      review: "Conferir",
      collecting: "Informar",
      no_data: "Marcar",
    };
    expect(lesson.transfer.options[lesson.transfer.correct][0]).toStartWith(expected[state]);
    expect(new Set(lesson.transfer.options.flat()).size).toBe(4);
    expect(
      lesson.options.filter(([, feedback]) => feedback.startsWith("Boa decisão")),
    ).toHaveLength(1);
    expect(new Set(lesson.options.map(([label]) => label)).size).toBe(2);
  }
  expect(cases.size).toBe(10);
});
