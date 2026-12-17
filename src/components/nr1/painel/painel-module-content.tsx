// Miolo de cada módulo do Painel do Ciclo GRO (W1). Cada módulo com destino "rota" abre a MESMA tela
// da rota original, sem a casca dela (`EmbeddedInShell`), dentro do PainelShell. Nada é duplicado:
// o componente é o da própria rota, carregado sob demanda.
import { lazy, type ComponentType, type LazyExoticComponent } from "react";

type Loader = () => Promise<{ default: ComponentType }>;

/** Rota original → componente da página (exportado pelo próprio arquivo de rota). */
export const PAINEL_MODULE_PAGES: Readonly<Record<string, Loader>> = {
  "/nr1/gro": () => import("@/routes/nr1_.gro").then((m) => ({ default: m.GroPage })),
  "/inventario-q1-rascunho": () => import("@/routes/inventario-q1-rascunho").then((m) => ({ default: m.InventoryDraftPage })),
  "/ondas": () => import("@/routes/ondas").then((m) => ({ default: m.OndasPage })),
  "/plano-nr1": () => import("@/routes/plano-nr1").then((m) => ({ default: m.PgrPage })),
  "/plano-acao": () => import("@/routes/plano-acao").then((m) => ({ default: m.PlanoAcao })),
  "/privacidade": () => import("@/routes/privacidade").then((m) => ({ default: m.PrivacidadePage })),
  "/drivers": () => import("@/routes/drivers").then((m) => ({ default: m.DriversPage })),
  "/matriz": () => import("@/routes/matriz").then((m) => ({ default: m.MatrizPage })),
  "/copiloto": () => import("@/routes/copiloto").then((m) => ({ default: m.CopilotoPage })),
};

const cache = new Map<string, LazyExoticComponent<ComponentType>>();

export function painelModulePage(route: string): LazyExoticComponent<ComponentType> | null {
  const load = PAINEL_MODULE_PAGES[route];
  if (!load) return null;
  let page = cache.get(route);
  if (!page) {
    page = lazy(load);
    cache.set(route, page);
  }
  return page;
}
