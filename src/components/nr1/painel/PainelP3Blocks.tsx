// Painel do Ciclo GRO · blocos 6, 7, 9 e 11 (P3). Presentacional: tudo chega pronto no contrato.
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { buildGroActionDraft } from "@/engine/nr1/gro-action-draft-engine";
import type { RiskLevelName } from "@/engine/nr1/painel-gro-engine";
import { Q1_CRITERIA_V1 } from "@/engine/nr1/q1-criteria";
import { PGR_MEASURES } from "@/mocks/pgr-nr1-mock";
import { ArrowRight, BookOpen, CircleDashed, FileText, ListChecks, PlusCircle, ShieldCheck, Target } from "lucide-react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils";
import { ARVORE_GRO_Q1_V1 } from "@/domain/nr1/gro-tree/arvore-gro";
import { GRO_KIND_LABEL, GRO_SIGN_ROLE_LABEL } from "@/domain/nr1/gro-copy";
import { DRIVER_WORLD_ROUTE, FRENTES_ANCHOR } from "@/domain/nr1/drivers-catalogo-copy";
import { DRIVER_JOURNEY, PAINEL_P3_COPY, PLAYBOOK_ORIENTACOES } from "@/domain/nr1/playbook-orientacoes";
import type { PainelGroView } from "@/lib/nr1/painel-gro.contract";
import { GuideButton, PainelCard } from "./PainelBits";
import { keepPainelSearch } from "./PainelShell";

const C = PAINEL_P3_COPY;
const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const pct = (a: number, b: number) => (b === 0 ? 0 : Math.round((a / b) * 100));
const ramoNome = (id: number) => ARVORE_GRO_Q1_V1.ramos.find((r) => r.id === id)?.nome ?? String(id);
const fmtData = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "—");

/** Grava as medidas de uma frente (caminho real). Ausente = só leitura. */
export type SaveActionHandler = (dimensionId: string) => Promise<{ ok: true; created: number; total: number } | { ok: false; error: string }>;

export interface DriverLabels {
  driver: Record<string, string>;
  dimension: Record<string, string>;
}

// ─── 6 ─────────────────────────────────────────────────────────────────────────
export function MaturityBlock({ view }: { view: PainelGroView }) {
  const m = view.maturidade;
  const data = m.ramos.map((r) => ({ eixo: `${r.ramo}`, nome: ramoNome(r.ramo), valor: pct(r.comEvidencia, r.total) }));
  const comece = m.comeceFolha ? ARVORE_GRO_Q1_V1.folhas.find((f) => f.id === m.comeceFolha) : undefined;
  return (
    <PainelCard
      label={C.rotulos.maturidade}
      demo={view.modo === "demonstracao"}
      stripe="bg-gradient-to-r from-phase-1 to-phase-3"
      title={<h2 className="font-serif text-lg font-semibold">{C.maturidade.title}</h2>}
      aside={<GuideButton guide={C.maturidade.guide} label={C.rotulos.comoLer} />}
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <figure className="min-w-0">
          <div className="h-64 w-full" role="img" aria-label={C.maturidade.radarLabel}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data} outerRadius="72%">
                <PolarGrid stroke="var(--color-border)" />
                <PolarAngleAxis dataKey="eixo" tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar dataKey="valor" stroke="var(--color-phase-1)" fill="var(--color-phase-1)" fillOpacity={0.25} isAnimationActive={false} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <figcaption>
            <ul className="grid grid-cols-1 gap-1 text-[11px] text-muted-foreground sm:grid-cols-2">
              {data.map((d) => (
                <li key={d.eixo}>
                  <span className="font-mono font-bold text-foreground">{d.eixo}</span> {d.nome}: <span className="tabular-nums">{d.valor}%</span>
                </li>
              ))}
            </ul>
          </figcaption>
        </figure>
        <div className="space-y-4">
          <div>
            <p className="font-serif text-2xl font-semibold">{C.maturidade.nivel(m.nivel)}</p>
            <p className="text-xs text-muted-foreground">
              {C.maturidade.niveis[m.nivel - 1]} · {C.maturidade.percentual(m.percentual)} · regra {m.ruleId}
            </p>
          </div>
          <ol aria-label={C.rotulos.escada} className="flex flex-col-reverse gap-1.5">
            {C.maturidade.niveis.map((nome, i) => (
              <li
                key={nome}
                aria-current={i + 1 === m.nivel ? "step" : undefined}
                className={cn(
                  "flex items-center justify-between rounded-lg border px-3 py-1.5 text-xs",
                  i + 1 === m.nivel ? "border-primary bg-primary text-primary-foreground font-bold" : i + 1 < m.nivel ? "border-border bg-secondary" : "border-dashed border-border text-muted-foreground",
                )}
              >
                <span>
                  {i + 1} · {nome}
                </span>
              </li>
            ))}
          </ol>
          {comece && (
            <div className="rounded-xl border border-border bg-background p-3 text-xs">
              <p className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wide text-primary">
                <Target className="h-3.5 w-3.5" aria-hidden="true" />
                {C.maturidade.comece}
              </p>
              <p className="mt-1 font-semibold">
                Folha {comece.id} · {comece.titulo}
              </p>
              <p className="mt-0.5 text-muted-foreground">{comece.exigencia}</p>
            </div>
          )}
        </div>
      </div>
    </PainelCard>
  );
}

// ─── 7 ─────────────────────────────────────────────────────────────────────────
export function ReferenceBlock({ view }: { view: PainelGroView }) {
  const demo = view.modo === "demonstracao";
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <PainelCard label={C.rotulos.referencia} demo={demo} title={<h2 className="font-serif text-lg font-semibold">{C.referencia.title}</h2>}>
        <p className="mb-3 text-[11px] text-muted-foreground">{C.referencia.meta}</p>
        <ul className="space-y-2">
          {view.maturidade.ramos.map((r) => {
            const v = pct(r.comEvidencia, r.total);
            return (
              <li key={r.ramo} className="text-xs">
                <div className="flex justify-between gap-2">
                  <span className="truncate">
                    <span className="font-mono font-bold">{r.ramo}</span> {ramoNome(r.ramo)}
                  </span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">
                    {r.comEvidencia}/{r.total}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <div className="h-full rounded-full bg-phase-3" style={{ width: `${v}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 rounded-xl border border-dashed border-border p-3 text-xs">
          <p className="flex items-center gap-1.5 font-semibold">
            <CircleDashed className="h-3.5 w-3.5" aria-hidden="true" />
            {C.referencia.benchmarkTitle}
          </p>
          <p className="mt-1 text-muted-foreground">{C.referencia.benchmarkTodo}</p>
        </div>
      </PainelCard>
      <PainelCard label={C.rotulos.auditoria} demo={demo} title={<h2 className="font-serif text-lg font-semibold">{C.auditoria.title}</h2>}>
        {view.auditoria.length === 0 ? (
          <p className="text-sm text-muted-foreground">{C.auditoria.vazio}</p>
        ) : (
          <ol className="space-y-2.5" aria-label={C.auditoria.title}>
            {view.auditoria.map((a) => (
              <li key={`${a.kind}-${a.version}`} className="rounded-xl border border-border bg-background p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    {GRO_KIND_LABEL[a.kind]} · v{a.version}
                  </span>
                  <span data-seal={a.status} className={cn("rounded px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase", a.status === "assinado" ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground")}>
                    {a.status}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10.5px] text-muted-foreground">
                  {fmtData(a.emittedAt)} · {a.sha ?? C.auditoria.semHash}
                </p>
                <p className="mt-1 text-[11px]">
                  {C.auditoria.assinaturas}:{" "}
                  {a.signatures.length === 0
                    ? C.auditoria.semAssinatura
                    : a.signatures.map((s) => `${GRO_SIGN_ROLE_LABEL[s.role]} (${fmtData(s.signedAt)})`).join(" · ")}
                </p>
              </li>
            ))}
          </ol>
        )}
      </PainelCard>
    </div>
  );
}

// ─── 9 ─────────────────────────────────────────────────────────────────────────
export function FrontsBlock({ view, labels, onSave }: { view: PainelGroView; labels: DriverLabels; onSave?: SaveActionHandler }) {
  const f = view.frentes;
  // "Aplicar no plano" (Mundo do Driver) chega com a âncora antes de o painel terminar de carregar.
  useEffect(() => {
    if (window.location.hash === `#${FRENTES_ANCHOR}`) document.getElementById(FRENTES_ANCHOR)?.scrollIntoView({ block: "start" });
  }, []);
  return (
    <PainelCard
      id={FRENTES_ANCHOR}
      label={C.rotulos.frentes}
      demo={view.modo === "demonstracao"}
      stripe="bg-gradient-to-r from-phase-4 via-phase-2 to-phase-1"
      title={
        <div>
          <h2 className="font-serif text-lg font-semibold">{C.frentes.title}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{C.frentes.sub}</p>
        </div>
      }
    >
      {f.estado !== "ok" ? (
        <p className="text-sm text-muted-foreground">{C.semLastro[f.estado]}</p>
      ) : f.itens.length === 0 ? (
        <p className="text-sm text-muted-foreground">{C.frentes.vazio}</p>
      ) : (
        <ul className="grid gap-3.5 md:grid-cols-3">
          {f.itens.map((it) => {
            const o = PLAYBOOK_ORIENTACOES[it.driverId];
            return (
              <li key={it.dimensionId} data-frente={it.dimensionId} className="flex flex-col justify-between space-y-3 rounded-xl border border-border bg-background p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] font-semibold text-muted-foreground">{it.grupo}</span>
                    <span className={cn("shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-bold", it.riskLevel === "critico" || it.riskLevel === "alto" ? "border-phase-4 text-foreground" : "border-border")}>
                      {C.nivelRisco[it.riskLevel]}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold leading-snug">{labels.dimension[it.dimensionId] ?? it.dimensionId}</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    <strong className="text-foreground">{C.frentes.orientacao}:</strong> {o?.acao}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {C.frentes.playbook}: {o && o.playbook.length > 0 ? o.playbook.join(", ") : C.frentes.semPlaybook}
                  </p>
                </div>
                <div className="flex flex-col gap-1.5 border-t border-border pt-2.5">
                  <Link to={DRIVER_WORLD_ROUTE} params={{ driverId: it.driverId }} search={keepPainelSearch as never} className={cn("inline-flex min-h-9 items-center justify-between text-xs font-bold text-primary hover:underline", focusRing)}>
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {C.frentes.driver}: {labels.driver[it.driverId] ?? it.driverId}
                    </span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                  {it.acoes > 0 && (
                    <p data-acoes={it.acoes} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                      <ShieldCheck className="h-3.5 w-3.5 text-phase-3" aria-hidden="true" />
                      {C.frentes.acoesRegistradas(it.acoes)}
                    </p>
                  )}
                  {it.eficacia && <EficaciaMarca e={it.eficacia} rotulo={C.eficacia.titulo} />}
                  <CreateActionButton frente={it} labels={labels} view={view} onSave={onSave} />
                  <Link to="/plano-nr1" className={cn("inline-flex min-h-9 items-center justify-between text-xs text-muted-foreground hover:text-foreground", focusRing)}>
                    <span className="inline-flex items-center gap-1.5">
                      <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                      {C.frentes.abrirPlano}
                    </span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </PainelCard>
  );
}

// ─── W6 · marca de eficácia ───────────────────────────────────────────────────
type Eficacia = { marca: "eficaz" | "sem_efeito" | "inconclusiva"; delta: number | null; motivo: keyof typeof C.eficacia.motivo | null };
const MARCA_TOM: Record<Eficacia["marca"], string> = {
  eficaz: "border-phase-3 bg-phase-3/10 text-foreground",
  sem_efeito: "border-border bg-muted text-foreground",
  inconclusiva: "border-dashed border-border text-muted-foreground",
};
function EficaciaMarca({ e, rotulo }: { e: Eficacia; rotulo?: string }) {
  const detalhe = e.delta !== null ? C.eficacia.delta(e.delta) : e.motivo ? C.eficacia.motivo[e.motivo] : null;
  return (
    <p data-eficacia={e.marca} className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
      <span className={cn("rounded-md border px-1.5 py-0.5 text-[10px] font-bold", MARCA_TOM[e.marca])}>{C.eficacia.marca[e.marca]}</span>
      <span>
        {rotulo ? `${rotulo} · ` : ""}
        {detalhe}
      </span>
    </p>
  );
}

// ─── P4 · rascunho de ação ────────────────────────────────────────────────────
function CreateActionButton({
  frente,
  labels,
  view,
  onSave,
}: {
  frente: { driverId: string; dimensionId: string; riskLevel: RiskLevelName };
  labels: DriverLabels;
  view: PainelGroView;
  onSave?: SaveActionHandler;
}) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const executivo = view.audience === "executivo";
  const podeSalvar = view.modo === "real" && view.podeGravar && !!onSave;
  const motivo = view.modo === "demonstracao" ? C.acao.salvarDemo : executivo ? C.acao.salvarLeitura : C.acao.salvarNota;
  const salvar = async () => {
    if (!onSave || saving) return;
    setSaving(true);
    setResult(null);
    try {
      const r = await onSave(frente.dimensionId);
      setResult(r.ok ? { ok: true, text: C.acao.salvo(r.created, r.total) } : { ok: false, text: r.error });
    } finally {
      setSaving(false);
    }
  };
  const draft = buildGroActionDraft(frente, PGR_MEASURES, Q1_CRITERIA_V1.deadlineByLevel);
  const A = C.acao;
  const prazo = draft.deadline.kind === "teto_meses" && draft.deadline.months !== null ? A.prazo.teto_meses(draft.deadline.months) : draft.deadline.kind === "imediato" ? A.prazo.imediato : A.prazo.continuo;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn("inline-flex min-h-9 items-center justify-between text-left text-xs font-semibold hover:text-primary", focusRing)}>
        <span className="inline-flex items-center gap-1.5">
          <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
          {executivo ? C.frentes.verRascunho : C.frentes.criarAcao}
        </span>
        <ArrowRight className="h-3 w-3" aria-hidden="true" />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">{A.title}</DialogTitle>
            <DialogDescription>{A.sub}</DialogDescription>
          </DialogHeader>
          <dl className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <dt className="text-muted-foreground">{C.frentes.driver}</dt>
              <dd className="font-semibold">{labels.driver[draft.driverId] ?? draft.driverId}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{A.campos.fator}</dt>
              <dd className="font-semibold">{labels.dimension[draft.dimensionId] ?? draft.dimensionId}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{A.campos.nivel}</dt>
              <dd className="font-semibold">{C.nivelRisco[draft.riskLevel]}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{A.campos.prazo}</dt>
              <dd className="font-semibold">{prazo}</dd>
            </div>
          </dl>
          {draft.measures.length === 0 ? (
            <p className="text-sm text-muted-foreground">{A.semMedida}</p>
          ) : (
            <ol aria-label={A.campos.medidas} className="space-y-2">
              {draft.measures.map((m, i) => (
                <li key={i} data-tier={m.tier} className="rounded-xl border border-border p-3 text-xs">
                  <p className="font-mono text-[10.5px] font-bold uppercase text-primary">{A.tier[m.tier]}</p>
                  <p className="mt-1">{m.action}</p>
                  <p className="mt-1 text-muted-foreground">
                    {A.responsavel}: {m.responsible}
                  </p>
                </li>
              ))}
            </ol>
          )}
          <div className="space-y-2 border-t border-border pt-3">
            {!executivo && (
              <button
                type="button"
                disabled={!podeSalvar || saving || draft.measures.length === 0}
                onClick={() => void salvar()}
                aria-describedby={`painel-salvar-${frente.dimensionId}`}
                className={cn(
                  "inline-flex min-h-11 w-full items-center justify-center rounded-xl px-4 text-xs font-bold",
                  podeSalvar && draft.measures.length > 0 ? "bg-primary text-primary-foreground hover:opacity-90" : "bg-muted text-muted-foreground",
                  focusRing,
                )}
              >
                {saving ? A.salvando : A.salvar}
              </button>
            )}
            <p id={`painel-salvar-${frente.dimensionId}`} className="text-[11px] text-muted-foreground">
              {motivo}
            </p>
            <p role="status" aria-live="polite" data-save-result={result ? (result.ok ? "ok" : "erro") : undefined} className={cn("text-xs font-semibold", result?.ok ? "text-foreground" : "text-destructive")}>
              {result?.text}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── 11 ────────────────────────────────────────────────────────────────────────
export function DriverBlock({ view, labels }: { view: PainelGroView; labels: DriverLabels }) {
  const d = view.driver;
  return (
    <PainelCard label={C.rotulos.driver} demo={view.modo === "demonstracao"} stripe="bg-phase-4" title={<h2 className="font-serif text-lg font-semibold">{C.driver.title}</h2>}>
      {d.estado !== "ok" ? (
        <p className="text-sm text-muted-foreground">{C.semLastro[d.estado]}</p>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-serif text-2xl font-semibold">{labels.driver[d.driverId] ?? d.driverId}</p>
            <Link to={DRIVER_WORLD_ROUTE} params={{ driverId: d.driverId }} search={keepPainelSearch as never} className="text-xs font-bold text-primary hover:underline">
              Abrir a trilha do driver
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-background p-3 text-xs">
              <p className="font-bold">{C.driver.porque}</p>
              <p className="mt-1 text-muted-foreground">{C.driver.porqueTexto(d.topDimensionId ? (labels.dimension[d.topDimensionId] ?? d.topDimensionId) : "—", d.prioritario)}</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-3 text-xs">
              <p className="font-bold">{C.driver.proxima}</p>
              <p className="mt-1 text-muted-foreground">{C.driver.proximaTexto}</p>
              <p className="mt-1">{PLAYBOOK_ORIENTACOES[d.driverId]?.acao}</p>
            </div>
          </div>
          <ol aria-label={C.rotulos.jornadaDriver} className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
            {DRIVER_JOURNEY.map((s, i) => (
              <li
                key={s}
                aria-current={i === C.driver.atual ? "step" : undefined}
                className={cn("rounded-lg border px-2 py-1.5 text-center text-[11px] font-semibold", i === C.driver.atual ? "border-primary bg-primary text-primary-foreground" : i < C.driver.atual ? "border-border bg-secondary" : "border-dashed border-border text-muted-foreground")}
              >
                {s}
              </li>
            ))}
          </ol>
          {d.eficacia && d.eficacia.length > 0 && (
            <div data-driver-eficacia className="space-y-1.5 rounded-xl border border-border bg-background p-3 text-xs">
              <p className="font-bold">{C.eficacia.titulo}</p>
              {d.eficacia.map((e) => (
                <EficaciaMarca key={e.dimensionId} e={e} rotulo={labels.dimension[e.dimensionId] ?? e.dimensionId} />
              ))}
              <p className="text-[11px] text-muted-foreground">{C.eficacia.nota}</p>
            </div>
          )}
          <p data-matrix-version={d.matrixVersion} className="flex items-start gap-2 rounded-lg bg-muted/60 p-2.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {C.driver.aviso(d.matrixVersion)}
          </p>
        </div>
      )}
    </PainelCard>
  );
}
