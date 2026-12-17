// Catálogo de drivers do Painel do Ciclo GRO (W3). Layout espelhado da página de drivers da
// referência: hero com atalhos, ciclo, filtro por macrocamada e busca, grade de cartões. A ordem
// vem do ponto único de exposição (Q1 publicado; demo só com selo) e do MESMO crosswalk da /matriz.
import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Compass, MessageSquare, Search, Sparkles, Target, type LucideIcon } from "lucide-react";
import { playbookDrivers } from "@/app/academia/playbook-drivers";
import { keepPainelSearch } from "@/components/nr1/painel/PainelShell";
import { ExposicaoSelo } from "@/components/nr1/exposicao/ExposicaoSelo";
import { useExposicaoQ1 } from "@/components/nr1/exposicao/use-exposicao-q1";
import { DRIVER_WORLD_ROUTE, DRIVERS_CATALOGO_COPY as C } from "@/domain/nr1/drivers-catalogo-copy";
import { buildDriverCatalog } from "@/engine/nr1/driver-catalog-engine";
import { exposuresDe } from "@/lib/nr1/exposicao-q1";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { cn } from "@/lib/utils";

const QUICK_ICONS: LucideIcon[] = [Compass, MessageSquare, BookOpen, Target];
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** Temas do Playbook (crosswalk editorial já versionado na Academia) abrigados por driver. */
export function temasDoDriver(driverId: string): string[] {
  return playbookDrivers.filter((t) => (t.operational as readonly string[]).includes(driverId)).map((t) => t.title);
}

export function DriversCatalog() {
  const exposicao = useExposicaoQ1();
  const exposures = useMemo(() => (exposicao.status === "ready" ? exposuresDe(exposicao.exposicao) : []), [exposicao]);
  const catalog = useMemo(() => buildDriverCatalog(NR1_CROSSWALK, exposures), [exposures]);
  const [macro, setMacro] = useState<string>("ALL");
  const [q, setQ] = useState("");

  const groups = useMemo(() => {
    const term = q.trim().toLowerCase();
    return catalog.groups
      .filter((g) => macro === "ALL" || g.macroLayer === macro)
      .map((g) => ({
        ...g,
        drivers: g.drivers.filter(
          (d) =>
            !term ||
            d.label.toLowerCase().includes(term) ||
            d.description.toLowerCase().includes(term) ||
            temasDoDriver(d.driverId).some((t) => t.toLowerCase().includes(term)),
        ),
      }))
      .filter((g) => g.drivers.length > 0);
  }, [catalog, macro, q]);

  const toGrid = () => document.getElementById("drivers-catalogo-grade")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="space-y-6" data-drivers-catalogo>
      <header className="relative overflow-hidden rounded-2xl bg-institutional-deep px-5 py-7 text-white shadow-sm sm:px-8 sm:py-9 dark:border dark:border-border">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,color-mix(in_oklab,var(--color-institutional-gold)_28%,transparent),transparent_55%)]"
          aria-hidden="true"
        />
        <div className="relative max-w-3xl">
          <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-institutional-gold">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {C.eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-2xl font-semibold leading-tight [text-wrap:balance] sm:text-4xl">{C.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-white/85">{C.lead}</p>
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {C.quick.map((item, i) => {
              const Icon = QUICK_ICONS[i]!;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={toGrid}
                  className="min-h-11 rounded-xl border border-white/15 bg-white/10 p-3 text-left transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span className="flex items-center gap-1.5 text-xs font-bold">
                    <Icon className="h-3.5 w-3.5 text-institutional-gold" aria-hidden="true" />
                    {item.title}
                  </span>
                  <span className="mt-1 block text-[11px] leading-snug text-white/75">{item.body}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <ExposicaoSelo state={exposicao} />

      <section aria-label={C.ciclo.label} className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
        <h2 className="text-sm font-semibold">{C.ciclo.label}</h2>
        <ol className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {C.ciclo.stages.map((s, i) => (
            <li key={s.axis} className="rounded-xl border border-border bg-background p-3">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                {String(i + 1).padStart(2, "0")} · {s.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label={C.filtroLabel} className="space-y-3">
        <div role="group" aria-label={C.filtroLabel} className="flex gap-2 overflow-x-auto pb-1">
          {["ALL", ...catalog.groups.map((g) => g.macroLayer)].map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={macro === m}
              onClick={() => setMacro(m)}
              className={cn(
                "min-h-11 shrink-0 rounded-full border px-4 text-xs font-semibold transition-colors",
                focusRing,
                macro === m ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary",
              )}
            >
              {m === "ALL" ? C.todas : m}
            </button>
          ))}
        </div>
        <label className="relative block max-w-md">
          <span className="sr-only">{C.buscaLabel}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={C.buscaPlaceholder}
            className={cn("min-h-11 w-full rounded-xl border border-border bg-card pl-9 pr-3 text-sm", focusRing)}
          />
        </label>
      </section>

      <div id="drivers-catalogo-grade" className="scroll-mt-32 space-y-6">
        {groups.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
            <p>{C.vazio}</p>
            <button
              type="button"
              onClick={() => {
                setQ("");
                setMacro("ALL");
              }}
              className={cn("mt-3 min-h-11 rounded-xl border border-border px-4 text-xs font-bold hover:border-primary", focusRing)}
            >
              {C.limpar}
            </button>
          </div>
        ) : (
          groups.map((g) => (
            <section key={g.macroLayer} aria-labelledby={`macro-${g.macroLayer}`}>
              <h2 id={`macro-${g.macroLayer}`} className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                {g.macroLayer}
              </h2>
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {g.drivers.map((d) => {
                  const temas = temasDoDriver(d.driverId);
                  return (
                    <li key={d.driverId} data-driver={d.driverId} data-rank={d.rank}>
                      <Link
                        to={DRIVER_WORLD_ROUTE as never}
                        params={{ driverId: d.driverId } as never}
                        search={keepPainelSearch as never}
                        className={cn(
                          "flex h-full flex-col rounded-2xl border bg-card p-4 shadow-xs transition-colors hover:border-primary",
                          d.priority ? "border-accent" : "border-border",
                          focusRing,
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className="rounded-md bg-secondary px-2 py-0.5 font-mono text-[11px] font-bold text-secondary-foreground"
                            aria-label={C.rankLabel(d.rank)}
                          >
                            {C.rank(d.rank)}
                          </span>
                          {d.priority && <span className="rounded-md bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">{C.prioridade}</span>}
                        </div>
                        <h3 className="mt-2 font-serif text-lg font-semibold leading-snug">{d.label}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{d.description}</p>
                        <p className="mt-3 text-[11px] font-semibold">
                          {d.topDimension ? C.exposicao(d.topDimension.label, d.topDimension.load) : C.semExposicao}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{C.eixo[d.meteAxis]}</p>
                        <div className="mt-3">
                          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{C.temas}</p>
                          <p className="mt-1 flex flex-wrap gap-1">
                            {temas.length === 0 ? (
                              <span className="text-[11px] text-muted-foreground">{C.semTemas}</span>
                            ) : (
                              temas.map((t) => (
                                <span key={t} className="rounded-full border border-border px-2 py-0.5 text-[11px]">
                                  {t}
                                </span>
                              ))
                            )}
                          </p>
                        </div>
                        <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-bold text-primary">
                          {C.abrir}
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>
      <p className="text-[11px] text-muted-foreground">{C.temasNota}</p>
    </div>
  );
}
