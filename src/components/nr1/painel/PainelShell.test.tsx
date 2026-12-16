/** @jsxImportSource react */
import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, render, within } from "@testing-library/react";
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import enterprisePack from "@/domain/packs/enterprise/enterprise.pack.json";
import type { NavItemDef } from "@/engine/rbac/rbac";
import { PAINEL_MODULES, PAINEL_PHASES, type PainelModule } from "@/domain/nr1/painel-copy";
import { PainelShell } from "./PainelShell";
import { PainelTodoModule } from "./PainelTodoModule";
import { visiblePainelModules } from "./use-painel-modules";

afterEach(cleanup);
const navigation = enterprisePack.navigation as unknown as NavItemDef[];

function open(modules: PainelModule[], activeId: string) {
  const root = createRootRoute();
  const todo = modules.find((m) => m.id === activeId);
  const page = createRoute({
    getParentRoute: () => root,
    path: "/nr1/painel",
    component: () => (
      <PainelShell modules={modules} activeId={activeId} orgName="Organização Exemplo">
        {todo?.destination.kind === "a_fazer" ? <PainelTodoModule module={todo} /> : <p>visão</p>}
      </PainelShell>
    ),
  });
  const router = createRouter({ routeTree: root.addChildren([page]), history: createMemoryHistory({ initialEntries: ["/nr1/painel"] }) });
  return within(render(<RouterProvider router={router} />).container);
}

describe("PainelShell", () => {
  test("RH vê as 4 fases e os 14 módulos na barra lateral, com o selo k≥5 e o cartão da organização", async () => {
    const mods = visiblePainelModules(navigation, "RH_ADMIN");
    expect(mods).toHaveLength(14);
    const ui = open(mods, "visao");
    const nav = await ui.findByRole("navigation", { name: "Módulos do Painel do Ciclo GRO" });
    for (const p of PAINEL_PHASES) expect(within(nav).getByText(`${p.code} · ${p.label}`)).toBeTruthy();
    expect(within(nav).getAllByRole("link")).toHaveLength(14);
    expect(within(nav).getByRole("link", { name: /Visão geral/ }).getAttribute("aria-current")).toBe("page");
    expect(ui.getAllByText("Organização Exemplo").length).toBeGreaterThan(0);
    expect(ui.getByText(/recortes com menos de 5 pessoas ficam protegidos/)).toBeTruthy();
    // Visão geral não mostra a trilha.
    expect(ui.queryByRole("navigation", { name: "Trilha" })).toBeNull();
  });

  test("módulo 'a fazer' abre dentro do painel, com trilha e a folha da árvore, sem número", async () => {
    const mods = visiblePainelModules(navigation, "RH_ADMIN");
    const ui = open(mods, "aet");
    const nav = await ui.findByRole("navigation", { name: "Módulos do Painel do Ciclo GRO" });
    expect(within(nav).getByRole("link", { name: /Ergonomia \(AET\)/ }).getAttribute("href")).toBe("/nr1/painel?modulo=aet");
    const trail = ui.getByRole("navigation", { name: "Trilha" });
    expect(within(trail).getByText("Ergonomia (AET)")).toBeTruthy();
    expect(ui.getByText(/Folha 5\.2 da árvore GRO/)).toBeTruthy();
    expect(ui.getByText("Fecha com: G7")).toBeTruthy();
  });

  test("colaborador, liderança e CIPA não recebem módulo nenhum; sem papel resolvido, nada", () => {
    for (const r of ["COLABORADOR", "LIDER_EQUIPE", "CIPA_MEMBRO"]) expect(visiblePainelModules(navigation, r)).toEqual([]);
    expect(visiblePainelModules(navigation, null)).toEqual([]);
    expect(visiblePainelModules(undefined, "RH_ADMIN")).toEqual([]);
  });

  test("C-level só vê os módulos cujas rotas o pack libera para C-level", () => {
    const mods = visiblePainelModules(navigation, "C_LEVEL");
    expect(mods.some((m) => m.id === "visao")).toBe(true);
    expect(mods.length).toBeLessThanOrEqual(PAINEL_MODULES.length);
    expect(mods.some((m) => m.id === "trilhas")).toBe(false); // /drivers não é de C-level no pack
  });
});
