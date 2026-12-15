import { expect, test } from "bun:test";
import { probes } from "./florencia-probes";
import { compileLibrary } from "./florencia-library";
import { laboratory } from "./florencia-lab";
import { center } from "./florencia-center";
import { resolveProfile } from "../src/engine/florencia/profile-router";

test("o roteador só aceita propriedades próprias dos dois registros", () => {
  for (const key of ["constructor", "__proto__", "toString", "hasOwnProperty"]) {
    expect(resolveProfile("enterprise", key)).toBeNull();
    expect(resolveProfile(key, "constructor")).toBeNull();
  }
  expect(resolveProfile("enterprise", "sst")).toBe("RISK_STEWARD");
});
test("um ensaio por lacuna sem alterar o catálogo ou os resultados do produto", () => {
  const library = compileLibrary();
  const before = laboratory(library);
  const report = probes(library);
  expect(report.map((p) => p.id)).toEqual(
    before.filter((r) => r.results.length === 0).map((r) => r.id),
  );
  expect(new Set(report.map((p) => p.id)).size).toBe(11);
  expect(report.filter((p) => !p.pass)).toEqual([]);
  for (const item of report) {
    expect(item.pending.trim().length).toBeGreaterThan(20);
    expect(item.answer.trim().length).toBeGreaterThan(40);
    expect(library.cards.find((c) => c.skill_id === item.id)?.responses).toEqual([]);
  }
  expect(laboratory(library)).toEqual(before);
});
test("a perda da ressalva invalida o ensaio de evidência", () => {
  const library = compileLibrary();
  const response = library.cards
    .flatMap((c) => c.responses)
    .find((r) => r.edition === "create-team-mission-v1")!;
  response.claim = { ...response.claim, caveat: "" };
  expect(
    probes(library)
      .filter((p) => !p.pass)
      .map((p) => p.id),
  ).toEqual(["SKILL-EVIDENCE-CLAIM-GUARDIAN"]);
});
test("o painel separa as verificações complementares das respostas avaliadas", async () => {
  const { html, failed } = await center("2026-12-13");
  expect(failed).toBe(false);
  expect(html.match(/Texto para revisão/g)).toHaveLength(11);
  expect(html).toContain("11 de 11 verificações complementares");
  expect(html).toContain("28 de 28 testes técnicos");
  expect(html).toContain("Sem respostas avaliadas · 11");
});
