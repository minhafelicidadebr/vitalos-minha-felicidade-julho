// Painel do Ciclo GRO · casca (P1). Espelha o layout de referência: barra lateral com o cartão da
// organização e o selo k≥5, quatro fases coloridas e 14 módulos; no celular, barra fixa e gaveta
// "Módulos"; nos módulos internos, trilha Voltar / Painel / módulo. Presentacional: recebe os
// módulos JÁ filtrados pelo papel (route-policy) e os textos do domínio.

import { useState, type ReactNode } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Building2,
  Calendar,
  ClipboardCheck,
  Database,
  FileText,
  Grid3x3,
  LayoutDashboard,
  ListChecks,
  Menu,
  Shield,
  ShieldCheck,
  Sparkles,
  Users2,
  type LucideIcon,
} from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  PAINEL_COPY,
  PAINEL_PHASES,
  PAINEL_MODULE_ROUTE,
  PAINEL_ROUTE,
  type PainelIcon,
  type PainelModule,
  type PainelPhaseId,
} from "@/domain/nr1/painel-copy";

export const PAINEL_ICONS: Record<PainelIcon, LucideIcon> = {
  visao: LayoutDashboard,
  empresa: Building2,
  unidades: Users2,
  ciclos: Calendar,
  trabalho: ClipboardCheck,
  ergonomia: ClipboardCheck,
  matriz: AlertTriangle,
  criterios: Database,
  controles: Shield,
  plano: ListChecks,
  documentos: FileText,
  governanca: ShieldCheck,
  trilhas: BookOpen,
  intersecao: Grid3x3,
  copiloto: Sparkles,
};

/** Classes estáticas (Tailwind precisa vê-las inteiras no código). */
export const PHASE_DOT: Record<PainelPhaseId, string> = {
  1: "bg-phase-1",
  2: "bg-phase-2",
  3: "bg-phase-3",
  4: "bg-phase-4",
};

/** Destino navegável de um módulo (W1): SEMPRE dentro do painel. A visão geral é o próprio painel;
 * os demais abrem em /nr1/painel/$modulo, com a tela da rota original sem sair do layout. */
export function moduleHref(m: PainelModule): { to: string; params?: { modulo: string } } {
  if (m.id === "visao") return { to: PAINEL_ROUTE };
  if (m.painelPath) return { to: m.painelPath };
  return { to: PAINEL_MODULE_ROUTE, params: { modulo: m.id } };
}

/** Mantém o modo demonstração e o ciclo ao navegar entre módulos. */
/** Link para rota-mãe não é "página atual" (evita aria-current por prefixo). */
export const EXACT = { exact: true, includeSearch: false } as const;
export const keepPainelSearch = (prev: Record<string, unknown>) => ({ demo: prev.demo, ciclo: prev.ciclo });

function PhaseNavigation({ modules, activeId, onNavigate }: { modules: readonly PainelModule[]; activeId: string; onNavigate?: () => void }) {
  return (
    <nav aria-label={PAINEL_COPY.navLabel} className="space-y-5">
      {PAINEL_PHASES.map((phase) => {
        const items = modules.filter((m) => m.phase === phase.id);
        if (items.length === 0) return null;
        return (
          <div key={phase.id} className="space-y-1">
            <p className="flex items-center gap-1.5 px-2.5 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              <span className={cn("h-1.5 w-1.5 rounded-full", PHASE_DOT[phase.id])} aria-hidden="true" />
              <span>
                {phase.code} · {phase.label}
              </span>
            </p>
            <ul className="space-y-0.5">
              {items.map((m) => {
                const Icon = PAINEL_ICONS[m.icon];
                const active = m.id === activeId;
                const href = moduleHref(m);
                return (
                  <li key={m.id}>
                    <Link
                      to={href.to}
                      params={href.params as never}
                      search={keepPainelSearch as never}
                      // O estado ativo é o do painel (activeId), não o casamento de prefixo do roteador.
                      activeOptions={{ exact: true, includeSearch: false }}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        active ? "bg-primary font-semibold text-primary-foreground" : "text-foreground hover:bg-muted",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">{m.label}</span>
                      {m.destination.kind === "a_fazer" && (
                        <span className={cn("shrink-0 rounded px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase", active ? "bg-primary-foreground/15" : "bg-muted text-muted-foreground")}>
                          a fazer
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

function OrgCard({ orgName }: { orgName: string }) {
  return (
    <div className="mb-5 rounded-2xl border border-border bg-background p-3.5">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">{PAINEL_COPY.brand}</p>
        <span
          className="inline-flex items-center gap-1 rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-bold text-secondary-foreground"
          title={PAINEL_COPY.kBadgeLabel}
        >
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          <span aria-hidden="true">{PAINEL_COPY.kBadge}</span>
          <span className="sr-only">{PAINEL_COPY.kBadgeLabel}</span>
        </span>
      </div>
      <p className="mt-1.5 truncate font-serif text-sm font-semibold">{orgName}</p>
      <p className="mt-0.5 text-[11px] text-muted-foreground">{PAINEL_COPY.subtitle}</p>
    </div>
  );
}

export interface PainelShellProps {
  modules: readonly PainelModule[];
  activeId: string;
  orgName?: string | null;
  children: ReactNode;
}

export function PainelShell({ modules, activeId, orgName, children }: PainelShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const router = useRouter();
  const org = orgName?.trim() || PAINEL_COPY.orgFallback;
  const current = modules.find((m) => m.id === activeId);
  const isSubpage = activeId !== "visao";
  // Leitura agregada (CIPA) não tem a visão geral do painel: a trilha não aponta para ela.
  const temVisao = modules.some((m) => m.id === "visao");
  const back = () => {
    if (typeof window !== "undefined" && window.history.length > 1) router.history.back();
    else void router.navigate({ to: PAINEL_ROUTE, search: keepPainelSearch as never });
  };

  return (
    <div className="flex min-w-0 max-w-full flex-col lg:flex-row">
      <aside className="hidden w-72 shrink-0 flex-col border-r border-border bg-card px-4 py-5 lg:sticky lg:top-16 lg:flex lg:h-[calc(100dvh-4rem)] lg:overflow-y-auto">
        <OrgCard orgName={org} />
        <PhaseNavigation modules={modules} activeId={activeId} />
      </aside>

      <div className="sticky top-16 z-30 border-b border-border bg-card/95 px-4 py-2.5 backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
              {PAINEL_COPY.brand} · {isSubpage && current ? current.label : PAINEL_COPY.mobileOverview}
            </p>
            <p className="truncate text-xs font-semibold">{org}</p>
          </div>
          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label={PAINEL_COPY.drawerButtonLabel}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-bold shadow-xs transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Menu className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>{PAINEL_COPY.drawerButton(modules.length)}</span>
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] overflow-y-auto bg-card p-5 sm:w-[320px]">
              <SheetHeader className="mb-4 border-b border-border pb-4 text-left">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">{PAINEL_COPY.drawerTitle}</p>
                <SheetTitle className="truncate font-serif text-lg">{org}</SheetTitle>
                <SheetDescription className="sr-only">{PAINEL_COPY.navLabel}</SheetDescription>
              </SheetHeader>
              <PhaseNavigation modules={modules} activeId={activeId} onNavigate={() => setDrawerOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="min-w-0 max-w-full flex-1 overflow-x-hidden">
        <div className="mx-auto min-w-0 max-w-6xl space-y-5 p-4 pb-24 sm:p-6 lg:p-8 lg:pb-12">
          {isSubpage && (
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs shadow-xs">
              <nav aria-label="Trilha" className="flex min-w-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={back}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 font-semibold transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{PAINEL_COPY.trailBack}</span>
                </button>
                <span className="text-muted-foreground" aria-hidden="true">
                  /
                </span>
                {temVisao ? (
                  <Link to={PAINEL_ROUTE} search={keepPainelSearch as never} activeOptions={EXACT} className="truncate text-muted-foreground underline-offset-2 hover:text-primary hover:underline">
                    {PAINEL_COPY.trailPanel}
                  </Link>
                ) : (
                  <span className="truncate text-muted-foreground">{PAINEL_COPY.trailPanel}</span>
                )}
                <span className="text-muted-foreground" aria-hidden="true">
                  /
                </span>
                <span className="truncate font-bold" aria-current="page">
                  {current?.label}
                </span>
              </nav>
              {temVisao && (
                <Link to={PAINEL_ROUTE} search={keepPainelSearch as never} activeOptions={EXACT} className="shrink-0 text-[11px] font-bold text-primary hover:underline">
                  {PAINEL_COPY.trailOverview}
                </Link>
              )}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
