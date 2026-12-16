// Guarda 0.3b: a política de rota vem do `roles` do pack, não de uma lista fixa.
// Lê o NAV_ROUTES do AppShell por texto (a constante não é exportada) e o pack real.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import enterprisePack from "@/domain/packs/enterprise/enterprise.pack.json";
import { buildRoutePolicy, routeGuardNavId } from "@/engine/rbac/route-policy";
import { canSeeNavItem, type NavItemDef } from "@/engine/rbac/rbac";

const SRC = join(import.meta.dir, "..", "..");
const shell = readFileSync(join(SRC, "app/shell/AppShell.tsx"), "utf8").replace(/\r\n/g, "\n");
const NAV_ROUTES: Record<string, string> = {};
const block = /const NAV_ROUTES: Record<string, string> = \{([\s\S]*?)\n\};/.exec(shell)?.[1] ?? "";
for (const m of block.matchAll(/^\s*([a-z_0-9]+):\s*"([^"]+)"/gm)) NAV_ROUTES[m[1]!] = m[2]!;

const navigation = enterprisePack.navigation as unknown as NavItemDef[];

describe("política de rota derivada do pack", () => {
  test("a leitura do NAV_ROUTES do AppShell funciona (guarda do próprio teste)", () => {
    expect(Object.keys(NAV_ROUTES).length).toBeGreaterThan(30);
    expect(NAV_ROUTES.waves).toBe("/ondas");
  });

  test("cobre as duas rotas hoje fixas no AppShell e as que ficaram abertas na prova 0.3b", () => {
    expect(routeGuardNavId(navigation, NAV_ROUTES, "/sst")).toBe("domain_b");
    expect(routeGuardNavId(navigation, NAV_ROUTES, "/pipeline-dados")).toBe("data_pipeline");
    expect(routeGuardNavId(navigation, NAV_ROUTES, "/ondas")).toBe("waves");
    expect(routeGuardNavId(navigation, NAV_ROUTES, "/experimentos")).toBe("experiments");
  });

  test("rota de item livre (roles = all) e rota desconhecida não são guardadas", () => {
    expect(routeGuardNavId(navigation, NAV_ROUTES, "/ivo")).toBeUndefined();
    expect(routeGuardNavId(navigation, NAV_ROUTES, "/nao-existe")).toBeUndefined();
    expect(routeGuardNavId(undefined, NAV_ROUTES, "/ondas")).toBeUndefined();
  });

  test("todo item restrito com rota recebe guarda; nenhum livre recebe", () => {
    const policy = buildRoutePolicy(navigation, NAV_ROUTES);
    for (const item of navigation) {
      const path = NAV_ROUTES[item.id];
      if (!path) continue;
      if (item.roles === "all") expect(policy[path]).toBeUndefined();
      else expect(policy[path]).toBe(item.id);
    }
  });

  test("colaborador não passa em /ondas; RH passa (a decisão final segue em canSeeNavItem)", () => {
    const id = routeGuardNavId(navigation, NAV_ROUTES, "/ondas")!;
    const item = navigation.find((n) => n.id === id)!;
    expect(canSeeNavItem(item, "COLABORADOR")).toBe(false);
    expect(canSeeNavItem(item, "RH_ADMIN")).toBe(true);
  });
});

describe("Painel do Ciclo GRO · módulos filtrados pela mesma política de rota", () => {
  test("a rota do painel é guardada pelo item nr1_painel (RH e SST; CHRO/C-level aguardam o papel no servidor)", () => {
    expect(routeGuardNavId(navigation, NAV_ROUTES, "/nr1/painel")).toBe("nr1_painel");
    const item = navigation.find((n) => n.id === "nr1_painel")!;
    for (const r of ["RH_ADMIN", "SST_PROFISSIONAL"]) expect(canSeeNavItem(item, r)).toBe(true);
    // Sem papel de leitura no servidor, o menu não promete o que o servidor recusa (D0.1).
    for (const r of ["CHRO", "C_LEVEL", "COLABORADOR", "LIDER_EQUIPE", "CIPA_MEMBRO", "EMBAIXADOR"]) expect(canSeeNavItem(item, r)).toBe(false);
  });

  test("filterByRoutePolicy: livre passa, guardado só para o papel do item; sem navegação, nada", async () => {
    const { filterByRoutePolicy } = await import("@/engine/rbac/route-policy");
    const entries = [{ to: "/ivo" }, { to: "/ondas" }, { to: "/nr1/painel" }];
    expect(filterByRoutePolicy(entries, (e) => e.to, navigation, NAV_ROUTES, "RH_ADMIN").map((e) => e.to)).toEqual(["/ivo", "/ondas", "/nr1/painel"]);
    expect(filterByRoutePolicy(entries, (e) => e.to, navigation, NAV_ROUTES, "COLABORADOR").map((e) => e.to)).toEqual(["/ivo"]);
    expect(filterByRoutePolicy(entries, (e) => e.to, undefined, NAV_ROUTES, "RH_ADMIN")).toEqual([]);
  });
});
