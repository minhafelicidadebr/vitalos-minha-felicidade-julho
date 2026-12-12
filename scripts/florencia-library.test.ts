import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import registry from "../docs/ai/florencia-skills/registries/skill-registry.json";
import actions from "../src/domain/florencia/cta-registry.json";
import { compileLibrary, output } from "./florencia-library";

test("catálogo reproduzível com 15 avaliações e quatro vínculos de demonstração", () => {
  const library = compileLibrary();
  expect(JSON.parse(readFileSync(output, "utf8"))).toEqual(library);
  expect(new Set(library.cards.map((c) => c.evaluation.scenario)).size).toBe(15);
  const responses = library.cards.flatMap((c) => c.responses);
  expect(responses).toHaveLength(4);
  expect(new Set(responses.map((r) => r.studyId))).toEqual(new Set(["TRU-006", "LDR-007"]));
  for (const r of responses) {
    expect(r.doi).toBeTruthy();
    expect(r.claim.prohibited_claims.length).toBeGreaterThan(0);
  }
});
test("recusa edição divergente, duplicação e fase incompatível", () => {
  const skills = structuredClone(registry.skills);
  expect(() => compileLibrary([...skills, skills[0]])).toThrow("Inventário");
  skills[0].version = "9.9.9";
  expect(() => compileLibrary(skills)).toThrow("Identidade");
  skills[0].version = registry.skills[0].version;
  skills.find((s) => s.skill_id === "SKILL-EVOLVE-MONITOR")!.allowed_modes = ["LEARN"];
  expect(() => compileLibrary(skills)).toThrow("Escopo");
});
test("recusa troca da competência principal ou alegação de outra intenção", () => {
  const ctas = structuredClone(actions.ctas);
  const action = ctas.find((c) => c.intent === "prepare_conversation")!;
  action.candidateSkillIds.reverse();
  expect(() => compileLibrary(undefined, ctas)).toThrow("Vínculo");
  action.candidateSkillIds.reverse();
  action.requestedClaimIds = ["CLAIM-LDR007-VOICE-002"];
  expect(() => compileLibrary(undefined, ctas)).toThrow("Vínculo");
});
