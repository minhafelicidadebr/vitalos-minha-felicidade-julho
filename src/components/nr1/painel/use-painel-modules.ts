// Módulos do painel visíveis ao papel atual, pela MESMA política de rota do AppShell (D1.2).
// Fronteira de experiência apenas: o servidor continua sendo a fronteira do dado.
import { NAV_ROUTES } from "@/app/shell/AppShell";
import { useEffectiveRole } from "@/app/identity/useEffectiveRole";
import { usePack } from "@/engine/pack";
import type { NavItemDef } from "@/engine/rbac/rbac";
import { filterByRoutePolicy } from "@/engine/rbac/route-policy";
import { PAINEL_MODULES, PAINEL_ROUTE, type PainelModule } from "@/domain/nr1/painel-copy";

export const painelModulePath = (m: PainelModule) => (m.destination.kind === "rota" ? m.destination.to : PAINEL_ROUTE);

export function visiblePainelModules(navigation: readonly NavItemDef[] | null | undefined, roleId: string | null): PainelModule[] {
  if (!roleId) return [];
  const visible = filterByRoutePolicy(PAINEL_MODULES, painelModulePath, navigation, NAV_ROUTES, roleId);
  // Papel que não entra no próprio painel não recebe nenhum módulo dele.
  return visible.some((m) => m.id === "visao") ? visible : [];
}

export function usePainelModules(): PainelModule[] {
  const { pack } = usePack();
  const { roleId } = useEffectiveRole();
  return visiblePainelModules(pack?.navigation as unknown as NavItemDef[] | undefined, roleId);
}
