// Política de rota derivada do pack — pura, sem importar de domain/.
//
// Problema (prova local 0.3b, 28/11/2026): um item de navegação restrito por papel só
// sumia do menu; digitar a URL abria a tela. O guarda do AppShell cobria apenas duas
// rotas fixas. Aqui a regra sai da fonte única: o `roles` de cada item do pack.
//
// Uso no AppShell (uma linha, a coordenar com o Lovable):
//   const guardedNavId = routeGuardNavId(pack?.navigation, NAV_ROUTES, pathname);
// O DemoRouteGuard existente continua decidindo com `canSeeNavItem(item, roleId)`.
//
// Limite: isto é fronteira de experiência. Dado real continua protegido no servidor
// (requireOrgAdmin / RLS); não substitui autorização de servidor.
import type { NavItemDef } from "./rbac";

type NavigationLike = ReadonlyArray<Pick<NavItemDef, "id" | "roles">> | null | undefined;

/** Id do item de navegação que governa o acesso à rota, ou undefined se ela é livre. */
export function routeGuardNavId(
  navigation: NavigationLike,
  navRoutes: Readonly<Record<string, string>>,
  pathname: string,
): string | undefined {
  if (!navigation) return undefined;
  for (const item of navigation) {
    if (item.roles === "all") continue;
    if (navRoutes[item.id] === pathname) return item.id;
  }
  return undefined;
}

/**
 * Filtra entradas de um menu secundário (ex.: módulos do Painel do Ciclo GRO) pela MESMA política
 * de rota do AppShell: a entrada aparece se o destino é livre ou se o papel passa no item do pack
 * que guarda aquela rota. Entrada sem rota (módulo "a fazer") segue a política do próprio painel,
 * informada pelo chamador em `pathOf`. Fail-closed: sem navegação do pack, nada aparece.
 */
export function filterByRoutePolicy<T>(
  entries: readonly T[],
  pathOf: (entry: T) => string,
  navigation: ReadonlyArray<Pick<NavItemDef, "id" | "roles">> | null | undefined,
  navRoutes: Readonly<Record<string, string>>,
  roleId: string,
): T[] {
  if (!navigation) return [];
  const byId = new Map(navigation.map((n) => [n.id, n] as const));
  return entries.filter((entry) => {
    const guard = routeGuardNavId(navigation, navRoutes, pathOf(entry));
    if (!guard) return true;
    const item = byId.get(guard);
    return !!item && (item.roles === "all" || item.roles.includes(roleId));
  });
}

/** Mapa rota → id do item, só para itens restritos por papel (útil em testes e auditoria). */
export function buildRoutePolicy(
  navigation: NavigationLike,
  navRoutes: Readonly<Record<string, string>>,
): Record<string, string> {
  const policy: Record<string, string> = {};
  for (const item of navigation ?? []) {
    const path = navRoutes[item.id];
    if (item.roles !== "all" && path) policy[path] = item.id;
  }
  return policy;
}
