// Painel do Ciclo GRO · visão geral na MESMA ordem da referência (1–12). Blocos 1–5 e 8 com dado
// do servidor (P2); 6, 7, 9–12 no lugar, em "a fazer", com a folha que os libera. Presentacional:
// todo número chega pronto em `view` (contrato zod); nada é calculado aqui.
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Circle,
  CircleDashed,
  FileCheck2,
  Layers,
  ShieldCheck,
  Target,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ARVORE_GRO_Q1_V1 } from "@/domain/nr1/gro-tree/arvore-gro";
import {
  PAINEL_COPY,
  PAINEL_JOURNEY,
  PAINEL_JOURNEY_COPY,
  PAINEL_KPI_COPY,
  PAINEL_LEARNING_PATH,
  PAINEL_MODULES,
  PAINEL_PENDING_BLOCKS,
  PAINEL_PRIORITY_COPY,
  PAINEL_SAFEGUARD_COPY,
  PAINEL_SHORTCUTS,
  type PainelModule,
} from "@/domain/nr1/painel-copy";
import type { PainelGroView, PainelKpiValue } from "@/lib/nr1/painel-gro.contract";
import { DemoStamp, GuideButton, PainelCard, PendingBlock } from "./PainelBits";
import { PainelHero } from "./PainelHero";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { DriverBlock, type DriverLabels, FrontsBlock, MaturityBlock, ReferenceBlock, type SaveActionHandler } from "./PainelP3Blocks";
import { keepPainelSearch, moduleHref, PAINEL_ICONS } from "./PainelShell";

const moduleById = (id: string): PainelModule | undefined => PAINEL_MODULES.find((m) => m.id === id);

function ModuleLink({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  const m = moduleById(id);
  if (!m) return null;
  const href = moduleHref(m);
  return (
    <Link to={href.to} params={href.params as never} search={keepPainelSearch as never} className={className}>
      {children}
    </Link>
  );
}

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

// ─── 2 · roteiro ───────────────────────────────────────────────────────────────
const LEARNING_ICONS: LucideIcon[] = [BookOpen, Target, FileCheck2];

function LearningPath() {
  return (
    <section aria-label="Roteiro de decisão do ciclo GRO" className="rounded-2xl border border-border bg-card px-5 py-4 shadow-xs">
      <div className="grid gap-5 md:grid-cols-3 md:divide-x md:divide-border">
        {PAINEL_LEARNING_PATH.map((step, i) => {
          const Icon = LEARNING_ICONS[i]!;
          return (
            <div key={step.n} className={cn("flex items-start gap-3.5", i > 0 && "md:pl-5")}>
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="flex items-center gap-2 text-sm font-bold">
                  <span className="font-mono text-xs font-bold text-muted-foreground">{step.n}</span>
                  <span>{step.title}</span>
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{step.body}</p>
                <GuideButton guide={step.guide} label="Ver orientação" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ─── 3 · atalhos ───────────────────────────────────────────────────────────────
const SHORTCUT_TINT = ["bg-phase-1", "bg-phase-2", "bg-phase-3", "bg-phase-4"];

function Shortcuts() {
  return (
    <nav aria-label="Atalhos do ciclo GRO" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      {PAINEL_SHORTCUTS.map((id, i) => {
        const m = moduleById(id)!;
        const Icon = PAINEL_ICONS[m.icon];
        return (
          <ModuleLink
            key={id}
            id={id}
            className={cn("group flex min-h-14 min-w-0 items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-3 shadow-xs transition-colors hover:border-primary", focusRing)}
          >
            <span className="relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted">
              <span aria-hidden="true" className={cn("absolute inset-x-0 bottom-0 h-1", SHORTCUT_TINT[i])} />
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1 text-left">
              <span className="block truncate text-xs font-bold">{m.label}</span>
              <span className="hidden truncate text-[11px] text-muted-foreground sm:block">{m.hint}</span>
            </span>
            <ArrowUpRight className="hidden h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 lg:block" aria-hidden="true" />
          </ModuleLink>
        );
      })}
    </nav>
  );
}

// ─── 4 · prioridade do dia + salvaguardas ──────────────────────────────────────
function Priority({ view }: { view: PainelGroView }) {
  const demo = view.modo === "demonstracao";
  const p = view.priority;
  const step = p.kind === "registro" ? PAINEL_JOURNEY.find((s) => s.id === p.stepId) : undefined;
  const folha = p.kind === "folha" ? ARVORE_GRO_Q1_V1.folhas.find((f) => f.id === p.folha) : undefined;
  const title = step ? step.action : folha ? folha.titulo : "Nenhuma pendência aberta neste ciclo";
  const body = step
    ? `${step.code} · ${step.label}. ${PAINEL_PRIORITY_COPY.ruleNote}`
    : folha && p.kind === "folha"
      ? `${folha.exigencia} ${PAINEL_PRIORITY_COPY.leafAction(folha.id, p.fatias)}.`
      : PAINEL_PRIORITY_COPY.ruleNote;
  const target = step?.module ?? "documentos";
  return (
    <section aria-label="Prioridade do dia e salvaguardas ativas" className="grid overflow-hidden rounded-2xl border border-border bg-card shadow-xs lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="relative border-b border-border p-5 sm:p-6 lg:border-r lg:border-b-0">
        <div aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-phase-1 to-phase-2" />
        <div className="pl-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-primary">{PAINEL_PRIORITY_COPY.eyebrow}</p>
              {demo && <DemoStamp />}
            </div>
            <GuideButton guide={PAINEL_LEARNING_PATH[1].guide} label={PAINEL_PRIORITY_COPY.help} />
          </div>
          <div className="mt-3 flex items-start gap-3.5">
            <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", p.kind === "nenhuma" ? "bg-secondary text-secondary-foreground" : "bg-muted text-foreground")}>
              {p.kind === "nenhuma" ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : <AlertTriangle className="h-5 w-5 text-phase-2" aria-hidden="true" />}
            </span>
            <div className="min-w-0">
              <h2 className="font-serif text-xl font-semibold leading-snug">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          </div>
          {p.kind !== "nenhuma" && view.audience === "executivo" && (
            <p data-leitura-executiva className="mt-5 rounded-xl border border-border bg-muted/60 px-3.5 py-2.5 text-xs text-muted-foreground">
              {PAINEL_COPY.leituraExecutiva}
            </p>
          )}
          {p.kind !== "nenhuma" && view.audience !== "executivo" && (
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <ModuleLink id={target} className={cn("inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition-opacity hover:opacity-90", focusRing)}>
                <span>{PAINEL_PRIORITY_COPY.resolver}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </ModuleLink>
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-col justify-between gap-4 bg-muted/50 p-5 sm:p-6">
        <div>
          <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-muted-foreground">{PAINEL_PRIORITY_COPY.safeguardsTitle}</p>
          <ul className="mt-3 space-y-2.5 text-xs">
            {view.safeguards.ids.map((id) => (
              <li key={id} className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-phase-3" aria-hidden="true" />
                <span>
                  <strong>{PAINEL_SAFEGUARD_COPY[id].title}:</strong> {PAINEL_SAFEGUARD_COPY[id].body(view.safeguards.kMin)}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <span className="text-[11px] font-medium text-muted-foreground">{PAINEL_PRIORITY_COPY.safeguardsFooter}</span>
          <ModuleLink id="documentos" className="inline-flex min-h-9 items-center gap-1 text-xs font-bold text-primary hover:underline">
            <span>{PAINEL_PRIORITY_COPY.safeguardsCta}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </ModuleLink>
        </div>
      </div>
    </section>
  );
}

// ─── 5 · KPIs ──────────────────────────────────────────────────────────────────
export function kpiDisplay(k: PainelKpiValue): { value: string; detail: string | null; tone: "valor" | "estado" | "protegido" } {
  switch (k.kind) {
    case "ciclo":
      return { value: k.cycleKey, detail: PAINEL_KPI_COPY.coleta[k.coleta], tone: "valor" };
    case "contagem":
      return { value: k.of === null ? String(k.value) : PAINEL_KPI_COPY.de(k.value, k.of), detail: null, tone: "valor" };
    case "faixa":
      return { value: PAINEL_KPI_COPY.faixa(k.min, k.max), detail: null, tone: "valor" };
    case "percentual":
      return { value: `${k.value}%`, detail: null, tone: "valor" };
    case "estado":
      return { value: PAINEL_KPI_COPY.estados[k.estado], detail: null, tone: "estado" };
    case "protegido":
      return { value: PAINEL_KPI_COPY.estados.protegido, detail: PAINEL_KPI_COPY.protegidoHint, tone: "protegido" };
  }
}

const KPI_ORDER = ["ciclo", "adesao", "fatores", "medidas", "documentos"] as const;
const KPI_STRIPE = { ciclo: "bg-phase-1", adesao: "bg-chart-3", fatores: "bg-phase-4", medidas: "bg-phase-2", documentos: "bg-phase-3" } as const;

function Kpis({ view }: { view: PainelGroView }) {
  const demo = view.modo === "demonstracao";
  return (
    <section aria-label={PAINEL_KPI_COPY.sectionLabel}>
      <ul className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-5">
        {KPI_ORDER.map((key) => {
          const meta = PAINEL_KPI_COPY[key];
          const m = moduleById(meta.module)!;
          const Icon = PAINEL_ICONS[m.icon];
          const d = kpiDisplay(view.kpis[key]);
          return (
            <li key={key} className={cn(key === "documentos" && "col-span-2 md:col-span-1")}>
              <ModuleLink
                id={meta.module}
                className={cn("relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-primary sm:p-5", focusRing)}
              >
                <div aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-1", KPI_STRIPE[key])} />
                <div className="flex items-start justify-between gap-2">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{meta.label}</p>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-muted">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <p
                  data-kpi={key}
                  data-tone={d.tone}
                  className={cn("mt-3 font-serif font-semibold tabular-nums", d.tone === "valor" ? "text-3xl" : "flex items-center gap-1.5 text-base leading-snug")}
                >
                  {d.tone === "protegido" && <ShieldCheck className="h-4 w-4 shrink-0 text-phase-3" aria-hidden="true" />}
                  {d.value}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{d.detail ?? meta.hint}</p>
                {demo && (
                  <span className="mt-2">
                    <DemoStamp />
                  </span>
                )}
              </ModuleLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ─── 8 · jornada ───────────────────────────────────────────────────────────────
const REGISTRO_ICON = { feito: CheckCircle2, pendente: Circle, a_fazer: CircleDashed } as const;

function Journey({ view }: { view: PainelGroView }) {
  const demo = view.modo === "demonstracao";
  return (
    <PainelCard
      label={PAINEL_JOURNEY_COPY.title}
      demo={demo}
      stripe="bg-gradient-to-r from-phase-1 via-chart-3 to-phase-2"
      title={
        <h2 id="painel-jornada" tabIndex={-1} className="font-serif text-lg font-semibold focus:outline-none">
          {PAINEL_JOURNEY_COPY.title}
        </h2>
      }
      aside={<GuideButton guide={PAINEL_JOURNEY_COPY.guide} label={PAINEL_JOURNEY_COPY.help} />}
    >
      <ol className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-7">
        {PAINEL_JOURNEY.map((def) => {
          const s = view.journey.find((j) => j.id === def.id);
          if (!s) return null;
          const Icon = REGISTRO_ICON[s.registro];
          return (
            <li key={def.id}>
              <ModuleLink
                id={def.module}
                className={cn("flex h-full flex-col justify-between rounded-xl border border-border bg-background p-3 text-xs transition-colors hover:border-primary", focusRing)}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 text-[10.5px]">
                    <span className="font-mono font-bold tabular-nums text-primary">{def.code}</span>
                    <Icon className={cn("h-3.5 w-3.5 shrink-0", s.registro === "feito" ? "text-phase-3" : "text-muted-foreground")} aria-hidden="true" />
                  </div>
                  <p className="mt-1.5 font-bold leading-snug">{def.label}</p>
                </div>
                <div className="mt-2 space-y-0.5">
                  <p data-registro={s.registro} className="text-[11px] font-semibold">
                    {PAINEL_JOURNEY_COPY.registro[s.registro]}
                  </p>
                  <p className="text-[10.5px] text-muted-foreground">
                    {PAINEL_JOURNEY_COPY.cobertura}: {PAINEL_JOURNEY_COPY.situacao[s.cobertura]}
                  </p>
                </div>
              </ModuleLink>
            </li>
          );
        })}
      </ol>
    </PainelCard>
  );
}

/** Rótulos canônicos da matriz de drivers (mesmo registro usado pelo servidor). */
const CROSSWALK_LABELS: DriverLabels = {
  driver: Object.fromEntries(NR1_CROSSWALK.drivers.map((d) => [d.id, d.label])),
  dimension: Object.fromEntries(NR1_CROSSWALK.dimensions.map((d) => [d.id, d.label])),
};

const pending = (id: (typeof PAINEL_PENDING_BLOCKS)[number]["id"]) => {
  const b = PAINEL_PENDING_BLOCKS.find((x) => x.id === id)!;
  return <PendingBlock n={b.n} title={b.title} leaf={b.leaf} why={b.why} />;
};

export function PainelOverview({ view, onSaveAction }: { view: PainelGroView; onSaveAction?: SaveActionHandler }) {
  const demo = view.modo === "demonstracao";
  const goToJourney = () => {
    const el = document.getElementById("painel-jornada");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    el?.focus({ preventScroll: true });
  };
  return (
    <div className="space-y-6">
      {(demo || view.notice) && (
        <p data-painel-notice className="flex items-start gap-2 rounded-xl border border-border bg-muted/60 px-4 py-2.5 text-xs text-muted-foreground">
          <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{view.notice}</span>
        </p>
      )}
      {/* 1 */}
      <PainelHero orgName={view.orgName ?? PAINEL_COPY.orgFallback} referenceDate={view.referenceDate} demo={demo} onRoteiro={goToJourney} canManage={view.audience !== "executivo"} />
      {/* 2 */}
      <LearningPath />
      {/* 3 */}
      <Shortcuts />
      {/* 4 */}
      <Priority view={view} />
      {/* 5 */}
      <Kpis view={view} />
      {/* 6 */}
      <MaturityBlock view={view} />
      {/* 7 */}
      <ReferenceBlock view={view} />
      {/* 8 */}
      <Journey view={view} />
      {/* 9 */}
      <FrontsBlock view={view} labels={CROSSWALK_LABELS} onSave={view.podeGravar ? onSaveAction : undefined} />
      {/* 10 */}
      {pending("heatmap")}
      {/* 11 */}
      <DriverBlock view={view} labels={CROSSWALK_LABELS} />
      {/* 12 */}
      {pending("alertas")}
      <p className="text-[11px] leading-relaxed text-muted-foreground">{PAINEL_COPY.disclaimer}</p>
    </div>
  );
}
