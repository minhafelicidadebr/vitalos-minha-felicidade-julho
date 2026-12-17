/** @jsxImportSource react */
import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, render, within } from "@testing-library/react";
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import enterprisePack from "@/domain/packs/enterprise/enterprise.pack.json";
import type { NavItemDef } from "@/engine/rbac/rbac";
import { PAINEL_MODULES, PAINEL_PHASES, type PainelModule } from "@/domain/nr1/painel-copy";
import { PainelShell } from "./PainelShell";
import { PainelTodoModule } from "./PainelTodoModule";
import { PAINEL_MODULE_PAGES } from "./painel-module-content";
import { AppShell, EmbeddedInShell } from "@/app/shell/AppShell";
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
  test("RH vê as 4 fases e os 15 módulos na barra lateral, com o selo k≥5 e o cartão da organização", async () => {
    const mods = visiblePainelModules(navigation, "RH_ADMIN");
    expect(mods).toHaveLength(15);
    const ui = open(mods, "visao");
    const nav = await ui.findByRole("navigation", { name: "Módulos do Painel do Ciclo GRO" });
    for (const p of PAINEL_PHASES) expect(within(nav).getByText(`${p.code} · ${p.label}`)).toBeTruthy();
    expect(within(nav).getAllByRole("link")).toHaveLength(15);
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
    expect(within(nav).getByRole("link", { name: /Ergonomia \(AET\)/ }).getAttribute("href")).toBe("/nr1/painel/aet");
    const trail = ui.getByRole("navigation", { name: "Trilha" });
    expect(within(trail).getByText("Ergonomia (AET)")).toBeTruthy();
    expect(ui.getByText(/Folha 5\.2 da árvore GRO/)).toBeTruthy();
    expect(ui.getByText("Fecha com: G7")).toBeTruthy();
  });

  test("W1: nenhum item do menu sai do layout — todos apontam para /nr1/painel ou /nr1/painel/<módulo>", async () => {
    const mods = visiblePainelModules(navigation, "RH_ADMIN");
    const ui = open(mods, "visao");
    const nav = await ui.findByRole("navigation", { name: "Módulos do Painel do Ciclo GRO" });
    const hrefs = within(nav)
      .getAllByRole("link")
      .map((a) => a.getAttribute("href") ?? "");
    expect(hrefs).toHaveLength(15);
    for (const h of hrefs) expect(h).toMatch(/^\/nr1\/painel(\/[a-z]+)?$/);
    expect(new Set(hrefs).size).toBe(15);
  });

  test("W1: todo módulo com tela própria tem o miolo registrado para abrir dentro do painel", () => {
    for (const m of PAINEL_MODULES) {
      if (m.id === "visao" || m.destination.kind !== "rota") continue;
      expect(PAINEL_MODULE_PAGES[m.destination.to]).toBeDefined();
    }
  });

  test("W1: dentro do painel, o AppShell da tela vira só o miolo (sem segunda casca)", () => {
    const ui = within(
      render(
        <EmbeddedInShell>
          <AppShell>
            <p>miolo do módulo</p>
          </AppShell>
        </EmbeddedInShell>,
      ).container,
    );
    expect(ui.getByText("miolo do módulo")).toBeTruthy();
    expect(ui.queryByRole("banner")).toBeNull();
  });

  test("colaborador e liderança não recebem módulo nenhum; sem papel resolvido, nada", () => {
    for (const r of ["COLABORADOR", "LIDER_EQUIPE"]) expect(visiblePainelModules(navigation, r)).toEqual([]);
    expect(visiblePainelModules(navigation, null)).toEqual([]);
    expect(visiblePainelModules(undefined, "RH_ADMIN")).toEqual([]);
  });

  test("CIPA recebe só os módulos de leitura agregada (drivers e Matriz), nunca a visão nem módulo que grava", async () => {
    const { painelGuardPath } = await import("@/domain/nr1/painel-copy");
    expect(visiblePainelModules(navigation, "CIPA_MEMBRO").map((m) => m.id).sort()).toEqual(["matriz", "trilhas"]);
    // A guarda das sub-rotas segue a rota de origem só para esses módulos; o resto continua no painel.
    expect(painelGuardPath("/nr1/painel/drivers")).toBe("/drivers");
    expect(painelGuardPath("/nr1/painel/drivers/carga")).toBe("/drivers");
    expect(painelGuardPath("/nr1/painel/matriz")).toBe("/matriz");
    for (const p of ["/nr1/painel/plano", "/nr1/painel/controles", "/nr1/painel/aep", "/nr1/painel/driversx"]) expect(painelGuardPath(p)).toBe("/nr1/painel");
  });

  test("CHRO e C-level recebem o painel em leitura, só com módulos que a política de rota deles abre", () => {
    const rh = new Set(visiblePainelModules(navigation, "RH_ADMIN").map((m) => m.id));
    for (const r of ["CHRO", "C_LEVEL"]) {
      const ids = visiblePainelModules(navigation, r).map((m) => m.id);
      expect(ids).toContain("visao");
      for (const id of ids) expect(rh.has(id)).toBe(true);
    }
    expect(visiblePainelModules(navigation, "SST_PROFISSIONAL").length).toBeLessThanOrEqual(PAINEL_MODULES.length);
  });
});

describe("W2 · cabeçalho do Guia MTE", () => {
  test("mostra folhas, situação, subitem e o que falta, sem prometer conformidade", async () => {
    const { PainelGuiaHeader } = await import("./PainelGuiaHeader");
    const { container } = render(<PainelGuiaHeader moduleId="plano" />);
    const ui = within(container);
    expect(ui.getByText("4 folhas da árvore GRO neste módulo")).toBeTruthy();
    expect(ui.getByText(/6\.2 · Plano de ação completo/)).toBeTruthy();
    expect(ui.getAllByText(/Subitem:/).length).toBe(4);
    expect(ui.getByText(/Não é avaliação nem certificação da sua organização/)).toBeTruthy();
    expect(container.textContent).not.toMatch(/conforme|blindagem|certificad[oa] pelo/i);
  });
});
