/** @jsxImportSource react */
import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, render, screen, within } from "@testing-library/react";
import { buildIvoMatrix } from "@/engine/ivo/ivo-matrix";
import { buildIvoCoverage } from "@/engine/ivo/ivo-coverage";
import { getDimensionMappings } from "@/domain/ivo/dimension-mappings";
import { ivoDimensionsForPack, ivoLensCatalog } from "@/domain/ivo/lens-catalog";
import { IvoCoveragePanel } from "./IvoCoveragePanel";
afterEach(cleanup);

describe("IvoCoveragePanel", () => {
  test("com o registro real (vazio) mostra 4 dimensões sem valor e o índice sem número", () => {
    const matrix = buildIvoMatrix({
      organizationId: null,
      dimensions: ivoDimensionsForPack("enterprise"),
      lenses: ivoLensCatalog(),
      readings: [],
      mappings: getDimensionMappings(),
    });
    render(<IvoCoveragePanel coverage={buildIvoCoverage(matrix)} />);
    const section = screen.getByRole("region", { name: "Cobertura por dimensão" });
    expect(
      within(section)
        .getAllByRole("listitem")
        .filter((li) => li.textContent?.includes("Situação:")).length,
    ).toBe(4);
    expect(within(section).getAllByText("Sem medição").length).toBe(4);
    expect(within(section).getByText("Índice IVO: sem número")).toBeTruthy();
    expect(within(section).getByText(/não há método do índice aprovado/)).toBeTruthy();
    expect(
      within(section).getByText(/janela de validade das leituras ainda não foi definida/),
    ).toBeTruthy();
    // Nenhum dígito de pontuação: só rótulos de estado.
    expect(/\b\d{1,4}\s*\/\s*(100|1000)\b/.test(section.textContent ?? "")).toBe(false);
  });
});

test("um sinal inconsistente não libera classificação com dimensão protegida", () => {
  const base = buildIvoCoverage(
    buildIvoMatrix({
      organizationId: null,
      dimensions: ivoDimensionsForPack("enterprise"),
      lenses: ivoLensCatalog(),
      readings: [],
      mappings: getDimensionMappings(),
    }),
  );
  const coverage = {
    ...base,
    indexEligible: true,
    indexBlockers: [],
    dimensions: base.dimensions.map((d) => ({
      ...d,
      state: "suprimido" as const,
      reason: "Proteção do grupo",
    })),
  };
  render(<IvoCoveragePanel coverage={coverage} />);
  expect(screen.getByText("Índice IVO: sem número")).toBeTruthy();
  expect(screen.getByText(/Preserve o sigilo/)).toBeTruthy();
});

test("sem método vigente, uma indicação de elegibilidade isolada não basta", () => {
  const base = buildIvoCoverage(
    buildIvoMatrix({
      organizationId: null,
      dimensions: ivoDimensionsForPack("enterprise"),
      lenses: ivoLensCatalog(),
      readings: [],
      mappings: [],
    }),
  );
  const coverage = {
    ...base,
    indexEligible: true,
    indexBlockers: [],
    methodState: "retirado" as const,
    dimensions: base.dimensions.map((d) => ({
      ...d,
      state: "elegivel" as const,
      numberAllowed: true,
      contributingLenses: ["fibt"],
    })),
  };
  render(<IvoCoveragePanel coverage={coverage} />);
  expect(screen.getByText("Índice IVO: sem número")).toBeTruthy();
  expect(screen.getByText(/Direção · Combine/)).toBeTruthy();
});

test("validade inválida impede anunciar elegibilidade e a comparação continua sem verificação", () => {
  const base = buildIvoCoverage(
    buildIvoMatrix({
      organizationId: null,
      dimensions: ivoDimensionsForPack("enterprise"),
      lenses: ivoLensCatalog(),
      readings: [],
      mappings: [],
    }),
  );
  const complete = {
    ...base,
    methodState: "aprovado_para_piloto" as const,
    indexEligible: true,
    indexBlockers: [],
    dimensions: base.dimensions.map((d) => ({
      ...d,
      state: "elegivel" as const,
      reason: "Exemplo",
      numberAllowed: true,
      contributingLenses: ["fibt"],
    })),
  };
  const ui = render(<IvoCoveragePanel coverage={{ ...complete, stalenessPolicy: "invalida" }} />);
  expect(screen.getByText("Índice IVO: sem número")).toBeTruthy();
  expect(screen.getByText(/Não foi possível verificar a janela/)).toBeTruthy();
  const toggle = screen.getByText("Como as lentes compõem o IVO?");
  toggle.click();
  expect(toggle.closest("details")?.open).toBe(true);
  expect(screen.getByText(/A data da consulta não substitui/)).toBeTruthy();
  ui.rerender(<IvoCoveragePanel coverage={complete} />);
  expect(screen.getByText(/elegível para cálculo/)).toBeTruthy();
  expect(screen.getByText(/Comparação entre períodos não verificada/)).toBeTruthy();
});
