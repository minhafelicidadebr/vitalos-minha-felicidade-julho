import { expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { calculateIVO } from "@/engine/index/ivo-engine";
import { completeSimulation } from "@/engine/index/index-coverage";
import { ivoCurrentCycleCoberturaParcial } from "@/mocks/ivo-mock";
import framework from "@/domain/packs/enterprise/ivo-framework.json";
import type { ProprietaryIndex } from "@/engine/pack";
import { SimulationLimit } from "./SimulationLimit";

test("a simulação com proteção explica a cobertura sem expor nota, faixa ou média", () => {
  const result = calculateIVO(ivoCurrentCycleCoberturaParcial, framework as unknown as ProprietaryIndex);
  expect(completeSimulation(result)).toBe(false);
  const ui = render(<SimulationLimit cycles={[result]} />);
  const text = ui.container.textContent!;
  expect(text).not.toContain(String(result.ivoScore));
  expect(text).not.toContain(result.maturityLevel.name);
  expect(text).toContain("3 de 4 pilares visíveis");
  expect(ui.getByRole("link").getAttribute("href")).toBe("/ivo-integral");
});
