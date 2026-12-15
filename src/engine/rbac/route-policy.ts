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
