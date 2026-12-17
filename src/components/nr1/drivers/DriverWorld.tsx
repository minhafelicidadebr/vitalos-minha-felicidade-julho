// Mundo do Driver (W4) no Painel do Ciclo GRO. Estrutura espelhada da página de aprendizagem do
// driver da referência, na mesma ordem: hero com apresentação guiada → por que este driver → estações
// → trilha de maestria → lente do papel → ferramentas → palco (práticas, assistente, quiz, flashcards,
// vídeos) → matriz de práticas e estudos → drivers sinérgicos. Conteúdo em src/domain; motores de
// aprendizagem reaproveitados de src/engine/learning; exposição do ponto único do Q1 (W3).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearch } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Grid3x3,
  Layers,
  MessageSquare,
  PlayCircle,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EXACT, keepPainelSearch } from "@/components/nr1/painel/PainelShell";
import { ExposicaoSelo } from "@/components/nr1/exposicao/ExposicaoSelo";
import { useExposicaoQ1 } from "@/components/nr1/exposicao/use-exposicao-q1";
import { DriverFatores } from "@/components/nr1/exposicao/ImportanciaPainel";
import { usePainelModules } from "@/components/nr1/painel/use-painel-modules";
import { usePainelView } from "@/components/nr1/painel/use-painel-view";
import { currentIvoAccessToken } from "@/components/ivo/ivo-session";
import { saveGroRiskActionFn } from "@/lib/api/painel-gro.functions";
import { temasDoDriver } from "./DriversCatalog";
import { NarracaoControles, NarracaoTranscricao, OuvirTambem, useNarracao } from "./DriverNarracao";
import { narracoesDoDriver } from "@/domain/nr1/driver-narracao";
import { DRIVER_WORLD_ROUTE, DRIVERS_CATALOGO_ROUTE, FRENTES_ANCHOR } from "@/domain/nr1/drivers-catalogo-copy";
import {
  DRIVER_LENSES,
  DRIVER_SOBRE,
  DRIVER_WORLD_COPY as C,
  driverFlashcards,
  driverKnowledgeBase,
  driverQuizBank,
  driverScenes,
  driverStudyRows,
  driverSuggestedQuestions,
  sortByTier,
  TIER_LABEL,
  type DriverStageTab,
} from "@/domain/nr1/driver-world-content";
import { PLAYBOOK_ORIENTACOES } from "@/domain/nr1/playbook-orientacoes";
import { PAINEL_MODULE_ROUTE, PAINEL_ROUTE } from "@/domain/nr1/painel-copy";
import { detectGuardrailViolation, retrieveChunks } from "@/engine/ai/copilot-engine";
import { answerItem, selectNextItem, startAdaptiveQuiz, summarizeAdaptiveSession } from "@/engine/learning/adaptive-quiz-engine";
import { currentCard, gradeCurrent, sessionProgress, startSession } from "@/engine/learning/flashcard-session";
import { initialSchedule, type RecallQuality } from "@/engine/learning/sm2-engine";
import { driverNeed, synergicDrivers } from "@/engine/nr1/driver-world-engine";
import { exposuresDe } from "@/lib/nr1/exposicao-q1";
import { NR1_CROSSWALK as R } from "@/mocks/nr1-crosswalk-mock";
import { PGR_MEASURES } from "@/mocks/pgr-nr1-mock";
import { cn } from "@/lib/utils";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const STATION_ICONS: Record<string, LucideIcon> = { praticas: Layers, assistente: MessageSquare, quiz: Target, flashcards: BookOpen };
type Phase = (typeof C.maestria.fases)[number]["id"];

/** Progresso de maestria só no navegador (sem nota, ranking nem registro individual no servidor). */
function useMastery(driverId: string) {
  const key = `vita-driver-maestria:${driverId}`;
  const [done, setDone] = useState<Phase[]>([]);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      setDone(raw ? (JSON.parse(raw) as Phase[]) : []);
    } catch {
      setDone([]);
    }
  }, [key]);
  const mark = (p: Phase) =>
    setDone((prev) => {
      if (prev.includes(p)) return prev;
      const next = [...prev, p];
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* armazenamento indisponível: o progresso vale só nesta visita */
      }
      return next;
    });
  return { done, mark };
}

export function DriverWorld({ driverId }: { driverId: string }) {
  const driver = R.drivers.find((d) => d.id === driverId);
  if (!driver) {
    return (
      <div role="alert" className="rounded-2xl border border-dashed border-border bg-card p-6" data-driver-world="nao-encontrado">
        <h1 className="font-serif text-xl font-semibold">{C.naoEncontrado.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{C.naoEncontrado.body}</p>
        <Link to={DRIVERS_CATALOGO_ROUTE as never} search={keepPainelSearch as never}
              activeOptions={EXACT} className={cn("mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary", focusRing)}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {C.voltar}
        </Link>
      </div>
    );
  }
  return <DriverWorldBody key={driver.id} driverId={driver.id} />;
}

function DriverWorldBody({ driverId }: { driverId: string }) {
  const driver = R.drivers.find((d) => d.id === driverId)!;
  const measures = useMemo(() => PGR_MEASURES.filter((m) => m.driverId === driverId), [driverId]);
  const scenes = useMemo(() => driverScenes(R, driver, measures), [driver, measures]);
  const [tab, setTab] = useState<DriverStageTab>("praticas");
  const mastery = useMastery(driverId);
  const stageRef = useRef<HTMLDivElement>(null);
  const openStage = (t: DriverStageTab) => {
    setTab(t);
    if (t === "praticas") mastery.mark("explorar");
    stageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const sobre = DRIVER_SOBRE[driverId];

  return (
    <div className="space-y-6" data-driver-world={driverId}>
      {/* 1 · Hero escuro com apresentação guiada */}
      <header className="relative overflow-hidden rounded-2xl bg-institutional-deep px-5 py-7 text-white shadow-sm sm:px-8 sm:py-9 dark:border dark:border-border">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,color-mix(in_oklab,var(--color-institutional-gold)_28%,transparent),transparent_55%)]"
          aria-hidden="true"
        />
        <div className="relative grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link
              to={DRIVERS_CATALOGO_ROUTE as never}
              search={keepPainelSearch as never}
              activeOptions={EXACT}
              className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-white/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {C.voltar}
            </Link>
            <p className="mt-2 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-institutional-gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {C.pilar(driver.macroLayer)}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight [text-wrap:balance] sm:text-4xl">{driver.label}</h1>
            <p className="mt-3 text-base leading-relaxed text-white/90">{sobre?.frase ?? driver.description}</p>
            <h2 className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-white/70">{C.sobreTitulo}</h2>
            <p className="mt-1 text-sm leading-relaxed text-white/80">{sobre?.sobre ?? driver.description}</p>
            <button
              type="button"
              onClick={() => document.getElementById("driver-apresentacao")?.focus()}
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-institutional-gold px-4 text-sm font-bold text-institutional-deep hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              {C.comecar}
            </button>
          </div>
          <div className="lg:col-span-7">
            <GuidedPresentation driverId={driverId} scenes={scenes} onSeen={() => mastery.mark("explorar")} />
          </div>
        </div>
      </header>

      {/* 2 · Por que este driver para a sua organização */}
      <WhyThisDriver driverId={driverId} />

      <OuvirTambem itens={narracoesDoDriver(driverId)?.tambem ?? []} />

      {/* 3 · Estações de aprendizagem */}
      <section aria-labelledby="driver-estacoes" className="space-y-3">
        <div>
          <h2 id="driver-estacoes" className="font-serif text-lg font-semibold">{C.estacoes.titulo}</h2>
          <p className="text-xs text-muted-foreground">{C.estacoes.sub}</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {C.estacoes.itens.map((s) => {
            const Icon = STATION_ICONS[s.tab] ?? Layers;
            return (
              <li key={s.tab}>
                <button
                  type="button"
                  data-estacao={s.tab}
                  onClick={() => openStage(s.tab as DriverStageTab)}
                  className={cn("flex min-h-11 w-full flex-col rounded-2xl border border-border bg-card p-4 text-left shadow-xs transition-colors hover:border-primary", focusRing)}
                >
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                    {s.title}
                  </span>
                  <span className="mt-1 text-xs leading-relaxed text-muted-foreground">{s.body}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 4 · Trilha de maestria */}
      <section aria-labelledby="driver-maestria" className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
        <h2 id="driver-maestria" className="font-serif text-lg font-semibold">{C.maestria.titulo}</h2>
        <p className="text-xs text-muted-foreground">{C.maestria.sub}</p>
        <ol className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {C.maestria.fases.map((f, i) => {
            const ok = mastery.done.includes(f.id);
            return (
              <li key={f.id} data-fase={f.id} data-feito={ok} className={cn("rounded-xl border p-3", ok ? "border-primary bg-primary/5" : "border-border bg-background")}>
                <p className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                  <span>
                    {String(i + 1).padStart(2, "0")} · {f.title}
                  </span>
                  <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 normal-case tracking-normal", ok ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                    {ok && <Check className="h-3 w-3" aria-hidden="true" />}
                    {ok ? C.maestria.feito : C.maestria.pendente}
                  </span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{f.body}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 5 · Lente do papel */}
      <RoleLens driverId={driverId} />

      {/* 6 · Ferramentas */}
      <section aria-labelledby="driver-ferramentas" className="space-y-2">
        <h2 id="driver-ferramentas" className="font-serif text-lg font-semibold">{C.ferramentas.titulo}</h2>
        <div className="flex flex-wrap gap-2">
          <ToolLink to={PAINEL_MODULE_ROUTE} params={{ modulo: "matriz" }} icon={Grid3x3} label={C.ferramentas.matriz} />
          <ToolLink to={PAINEL_ROUTE} hash={FRENTES_ANCHOR} icon={Target} label={C.ferramentas.plano} onClick={() => mastery.mark("aplicar")} />
          <ToolLink to={PAINEL_MODULE_ROUTE} params={{ modulo: "copiloto" }} icon={MessageSquare} label={C.ferramentas.copiloto} />
        </div>
      </section>

      {/* 7 · Palco de aprendizagem */}
      <section ref={stageRef} aria-labelledby="driver-palco" className="scroll-mt-24 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
        <h2 id="driver-palco" className="font-serif text-lg font-semibold">{C.palco.titulo}</h2>
        <Tabs value={tab} onValueChange={(v) => setTab(v as DriverStageTab)} className="mt-3">
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
            {(Object.keys(C.palco.tabs) as DriverStageTab[]).map((t) => (
              <TabsTrigger key={t} value={t} className="min-h-11 px-3">
                {C.palco.tabs[t]}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="praticas" className="mt-4">
            <Practices driverId={driverId} onApply={() => mastery.mark("aplicar")} />
          </TabsContent>
          <TabsContent value="assistente" className="mt-4">
            <Assistant driverId={driverId} onAsk={() => mastery.mark("dialogar")} />
          </TabsContent>
          <TabsContent value="quiz" className="mt-4">
            <Quiz driverId={driverId} onDone={() => mastery.mark("consolidar")} />
          </TabsContent>
          <TabsContent value="flashcards" className="mt-4">
            <Flashcards driverId={driverId} onDone={() => mastery.mark("consolidar")} />
          </TabsContent>
          <TabsContent value="videos" className="mt-4">
            <p className="text-sm text-muted-foreground">{C.videos.sub}</p>
            <ol className="mt-3 space-y-2">
              {scenes.map((s, i) => (
                <li key={s.id} className="rounded-xl border border-border bg-background p-3 text-sm">
                  <p className="font-semibold">
                    {i + 1}. {s.title}
                  </p>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{s.body}</p>
                </li>
              ))}
            </ol>
          </TabsContent>
        </Tabs>
      </section>

      {/* 8 · Matriz de práticas e estudos de referência */}
      <StudiesMatrix driverId={driverId} />

      {/* 9 · Drivers sinérgicos */}
      <Synergies driverId={driverId} />

      <p className="rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">{C.aviso}</p>
    </div>
  );
}

function ToolLink({
  to,
  params,
  hash,
  icon: Icon,
  label,
  onClick,
}: {
  to: string;
  params?: Record<string, string>;
  hash?: string;
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
}) {
  return (
    <Link
      to={to as never}
      params={params as never}
      hash={hash}
      search={keepPainelSearch as never}
              activeOptions={EXACT}
      onClick={onClick}
      className={cn("inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-sm font-semibold hover:border-primary", focusRing)}
    >
      <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
      {label}
      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}

function GuidedPresentation({ driverId, scenes, onSeen }: { driverId: string; scenes: ReturnType<typeof driverScenes>; onSeen: () => void }) {
  const [i, setI] = useState(0);
  const scene = scenes[i]!;
  const show = (next: number) => {
    setI(next);
    if (next === scenes.length - 1) onSeen();
  };
  const principal = useMemo(() => narracoesDoDriver(driverId)?.principal ?? null, [driverId]);
  // A narração avança as cenas; a pessoa também pode ir e voltar (a faixa acompanha).
  const onCena = useCallback(
    (k: number) => {
      const next = Math.min(k, scenes.length - 1);
      setI(next);
      if (next === scenes.length - 1) onSeen();
    },
    [scenes.length, onSeen],
  );
  const narracao = useNarracao(principal, onCena);
  const go = (next: number) => {
    show(next);
    narracao?.irParaCena(next);
  };
  return (
    <div
      id="driver-apresentacao"
      tabIndex={-1}
      aria-roledescription={C.apresentacao.papel}
      aria-label={C.apresentacao.titulo}
      className="flex h-full flex-col rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:p-5"
    >
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-institutional-gold">{C.apresentacao.titulo}</p>
      <p className="mt-0.5 text-[11px] text-white/70">{narracao ? C.apresentacao.subNarrada : C.apresentacao.sub}</p>
      {narracao ? (
        <NarracaoControles n={narracao} />
      ) : (
        <p className="mt-2 text-[11px] text-white/70" data-narracao-preparo>
          {C.apresentacao.preparo}
        </p>
      )}
      <ol className="mt-3 flex gap-1.5" aria-hidden="true">
        {scenes.map((s, k) => (
          <li key={s.id} className={cn("h-1 flex-1 rounded-full", k <= i ? "bg-institutional-gold" : "bg-white/20")} />
        ))}
      </ol>
      <div aria-live="polite" className="mt-4 min-h-40 flex-1" data-cena={scene.id}>
        <p className="text-[11px] font-semibold text-white/70">{C.apresentacao.cena(i + 1, scenes.length)}</p>
        <h3 className="mt-1 font-serif text-xl font-semibold">{scene.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-white/90">{scene.body}</p>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => go(Math.max(0, i - 1))}
          disabled={i === 0}
          className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-white/20 px-3 text-xs font-semibold disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          {C.apresentacao.anterior}
        </button>
        <button
          type="button"
          onClick={() => go(Math.min(scenes.length - 1, i + 1))}
          disabled={i === scenes.length - 1}
          className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-white/15 px-3 text-xs font-semibold disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {C.apresentacao.proxima}
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <details className="mt-3 rounded-xl border border-white/15 bg-black/10 p-3 text-xs" onToggle={(e) => (e.currentTarget.open ? onSeen() : undefined)}>
        <summary className="min-h-11 cursor-pointer content-center font-semibold">{narracao ? C.apresentacao.transcricaoNarrada : C.apresentacao.transcricao}</summary>
        {narracao ? (
          <NarracaoTranscricao n={narracao} />
        ) : (
          <div className="mt-2 space-y-2 leading-relaxed text-white/85">
            {scenes.map((s) => (
              <p key={s.id}>
                <strong>{s.title}.</strong> {s.body}
              </p>
            ))}
          </div>
        )}
      </details>
    </div>
  );
}

function WhyThisDriver({ driverId }: { driverId: string }) {
  const exposicao = useExposicaoQ1();
  const exposures = useMemo(() => (exposicao.status === "ready" ? exposuresDe(exposicao.exposicao) : []), [exposicao]);
  const need = useMemo(() => driverNeed(R, driverId, exposures), [driverId, exposures]);
  const rows = useMemo(() => driverStudyRows(R, driverId), [driverId]);
  const dimLabel = new Map(R.dimensions.map((d) => [d.id, d.label]));
  return (
    <section aria-labelledby="driver-porque" className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5" data-porque-driver>
      <h2 id="driver-porque" className="font-serif text-lg font-semibold">{C.porque.titulo}</h2>
      <ExposicaoSelo state={exposicao} />
      {exposicao.status === "ready" &&
        (need.rank === null ? (
          <p className="text-sm text-muted-foreground">{C.porque.semMedicao}</p>
        ) : (
          <div className="flex flex-wrap items-center gap-2 text-sm" data-rank={need.rank}>
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">{C.porque.posicao(need.rank, need.total)}</span>
            {need.topDimension && <span className="text-muted-foreground">{C.porque.topo(need.topDimension.label, need.topDimension.load)}</span>}
            {need.priority && <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">{C.porque.prioridade}</span>}
          </div>
        ))}
      <DriverFatores driverId={driverId} />
      <div>
        <p className="text-xs font-semibold">{C.porque.pesos}</p>
        <ul className="mt-2 space-y-1.5">
          {rows.map((c) => (
            <li key={c.dimensionId} className="grid grid-cols-[minmax(0,10rem)_1fr_3rem] items-center gap-2 text-xs">
              <span className="truncate">{dimLabel.get(c.dimensionId)}</span>
              <span className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.round(c.strength * 100)}%` }} />
              </span>
              <span className="text-right font-mono tabular-nums">{Math.round(c.strength * 100)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function RoleLens({ driverId }: { driverId: string }) {
  const driver = R.drivers.find((d) => d.id === driverId)!;
  const [lens, setLens] = useState(DRIVER_LENSES[0]!.id);
  const top = driverStudyRows(R, driverId)[0];
  const ctx = {
    label: driver.label,
    topDimension: top ? (R.dimensions.find((d) => d.id === top.dimensionId)?.label ?? null) : null,
    primeiraAcao: PLAYBOOK_ORIENTACOES[driverId]?.acao ?? driver.description,
  };
  const active = DRIVER_LENSES.find((l) => l.id === lens) ?? DRIVER_LENSES[0]!;
  return (
    <section aria-labelledby="driver-lente" className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <h2 id="driver-lente" className="font-serif text-lg font-semibold">{C.lente.titulo}</h2>
      <p className="text-xs text-muted-foreground">{C.lente.sub}</p>
      <div role="group" aria-label={C.lente.titulo} className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {DRIVER_LENSES.map((l) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={lens === l.id}
            onClick={() => setLens(l.id)}
            className={cn("min-h-11 shrink-0 rounded-full border px-4 text-xs font-semibold", focusRing, lens === l.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary")}
          >
            {l.label}
          </button>
        ))}
      </div>
      <div className="mt-3 rounded-xl border border-border bg-background p-3" aria-live="polite" data-lente={active.id}>
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">{C.lente.proxima}</p>
        <p className="mt-1 text-sm leading-relaxed">{active.proxima(ctx)}</p>
      </div>
    </section>
  );
}

function Practices({ driverId, onApply }: { driverId: string; onApply: () => void }) {
  // Só quem abre o painel inteiro leva a prática ao plano; a leitura agregada (CIPA) só lê.
  const podeAplicar = usePainelModules().some((m) => m.id === "visao");
  const search = useSearch({ strict: false }) as { demo?: unknown; ciclo?: string };
  const { view } = usePainelView(search.demo !== undefined, search.ciclo);
  // W6 · na sessão real de quem grava (RH, SST designado), "Aplicar" grava pelo driver no servidor.
  const podeGravar = podeAplicar && view?.modo === "real" && view.podeGravar;
  const [gravando, setGravando] = useState(false);
  const [resultado, setResultado] = useState<{ ok: boolean; text: string } | null>(null);
  const gravar = async () => {
    if (gravando) return;
    setGravando(true);
    setResultado(null);
    try {
      const accessToken = await currentIvoAccessToken();
      if (!accessToken) return setResultado({ ok: false, text: C.praticas.semSessao });
      const out = await saveGroRiskActionFn({ data: { accessToken, cycle: search.ciclo, driverId } });
      setResultado(out.ok ? { ok: true, text: C.praticas.aplicado(out.created, out.total) } : { ok: false, text: out.error });
      if (out.ok) onApply();
    } catch {
      setResultado({ ok: false, text: C.praticas.semSessao });
    } finally {
      setGravando(false);
    }
  };
  const measures = sortByTier(PGR_MEASURES.filter((m) => m.driverId === driverId));
  const temas = temasDoDriver(driverId);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{C.praticas.sub}</p>
      <div className="rounded-xl border border-primary/30 bg-primary/5 p-3">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">{C.praticas.primeira}</p>
        <p className="mt-1 text-sm leading-relaxed">{PLAYBOOK_ORIENTACOES[driverId]?.acao}</p>
        {temas.length > 0 && <p className="mt-2 text-[11px] text-muted-foreground">{temas.join(" · ")}</p>}
      </div>
      {measures.length === 0 ? (
        <p className="text-sm text-muted-foreground">{C.praticas.vazio}</p>
      ) : (
        <ol className="space-y-2">
          {measures.map((m, i) => (
            <li key={`${m.tier}-${i}`} data-medida={m.tier} className="rounded-xl border border-border bg-background p-3">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                {String(i + 1).padStart(2, "0")} · {TIER_LABEL[m.tier]}
              </p>
              <p className="mt-1 text-sm leading-relaxed">{m.action}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {C.praticas.responsavel(m.responsible)}
                {m.evidence && (
                  <>
                    {" · "}
                    {C.praticas.fonte(m.evidence)} <AConferir />
                  </>
                )}
              </p>
            </li>
          ))}
        </ol>
      )}
      {podeGravar && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void gravar()}
              disabled={gravando}
              aria-busy={gravando}
              data-aplicar-driver={driverId}
              data-aplicar-grava
              className={cn("inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:opacity-90 disabled:opacity-60", focusRing)}
            >
              {gravando ? C.praticas.aplicando : C.praticas.aplicar}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="max-w-md text-[11px] text-muted-foreground">{C.praticas.aplicarGravar}</p>
          </div>
          {resultado && (
            <p role={resultado.ok ? "status" : "alert"} className="flex flex-wrap items-center gap-2 text-xs">
              <span className={resultado.ok ? "font-semibold" : "text-muted-foreground"}>{resultado.text}</span>
              <Link to={PAINEL_ROUTE as never} hash={FRENTES_ANCHOR} search={keepPainelSearch as never} className="font-bold text-primary hover:underline">
                {C.praticas.verFrentes}
              </Link>
            </p>
          )}
        </div>
      )}
      {podeAplicar && !podeGravar && (
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to={PAINEL_ROUTE as never}
          hash={FRENTES_ANCHOR}
          search={keepPainelSearch as never}
              activeOptions={EXACT}
          onClick={onApply}
          data-aplicar-driver={driverId}
          className={cn("inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:opacity-90", focusRing)}
        >
          {C.praticas.aplicar}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <p className="max-w-md text-[11px] text-muted-foreground">{C.praticas.aplicarNota}</p>
      </div>
      )}
    </div>
  );
}

function AConferir() {
  return <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">{C.estudos.aConferir}</span>;
}

interface AssistantAnswer {
  question: string;
  refusal: string | null;
  parts: Array<{ title: string; body: string; source: string }>;
}

function Assistant({ driverId, onAsk }: { driverId: string; onAsk: () => void }) {
  const driver = R.drivers.find((d) => d.id === driverId)!;
  const kb = useMemo(() => driverKnowledgeBase(R, driver, PGR_MEASURES.filter((m) => m.driverId === driverId)), [driver, driverId]);
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState<AssistantAnswer | null>(null);
  const ask = (question: string) => {
    const text = question.trim();
    if (!text) return;
    onAsk();
    const refusal = detectGuardrailViolation(text);
    const parts = refusal ? [] : retrieveChunks(kb, text, 3).map((s) => ({ title: s.chunk.title, body: s.chunk.body, source: s.chunk.source }));
    setAnswer({ question: text, refusal, parts });
  };
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{C.assistente.sub}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <label className="flex-1">
          <span className="sr-only">{C.assistente.label}</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={C.assistente.placeholder}
            className={cn("min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm", focusRing)}
          />
        </label>
        <button type="submit" className={cn("min-h-11 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground", focusRing)}>
          {C.assistente.enviar}
        </button>
      </form>
      <div>
        <p className="text-[11px] font-semibold text-muted-foreground">{C.assistente.sugestoes}</p>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {driverSuggestedQuestions(driver).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setQ(s);
                ask(s);
              }}
              className={cn("min-h-11 rounded-full border border-border bg-background px-3 text-xs hover:border-primary", focusRing)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite" className="rounded-xl border border-border bg-background p-3 text-sm" data-assistente-resposta={answer ? (answer.refusal ? "recusa" : answer.parts.length > 0 ? "fonte" : "vazio") : "inicial"}>
        {!answer ? (
          <p className="text-muted-foreground">{C.assistente.vazio}</p>
        ) : answer.refusal ? (
          <p>{C.assistente.recusa(answer.refusal)}</p>
        ) : answer.parts.length === 0 ? (
          <p className="text-muted-foreground">{C.assistente.semResposta}</p>
        ) : (
          <ul className="space-y-3">
            {answer.parts.map((p) => (
              <li key={p.title}>
                <p className="font-semibold">{p.title}</p>
                <p className="mt-0.5 leading-relaxed">{p.body}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {C.assistente.fonte}: {p.source}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Quiz({ driverId, onDone }: { driverId: string; onDone: () => void }) {
  const driver = R.drivers.find((d) => d.id === driverId)!;
  const bank = useMemo(() => driverQuizBank(R, driver, PGR_MEASURES.filter((m) => m.driverId === driverId)), [driver, driverId]);
  const [state, setState] = useState(() => startAdaptiveQuiz(bank));
  const [picked, setPicked] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ correct: boolean; explanation: string } | null>(null);
  const item = feedback ? (bank.items.find((i) => i.id === state.history[state.history.length - 1]?.itemId) ?? null) : selectNextItem(bank, state);
  const summary = summarizeAdaptiveSession(bank, state);

  if (!item) {
    return (
      <div className="space-y-3" data-quiz="fim">
        <p className="text-sm font-semibold">{C.quiz.fim(summary.correctCount, summary.totalInBank)}</p>
        <button
          type="button"
          onClick={() => {
            setState(startAdaptiveQuiz(bank));
            setPicked(null);
            setFeedback(null);
          }}
          className={cn("min-h-11 rounded-xl border border-border px-4 text-sm font-semibold", focusRing)}
        >
          {C.quiz.reiniciar}
        </button>
      </div>
    );
  }
  return (
    <div className="space-y-3" data-quiz={item.id}>
      <p className="text-sm text-muted-foreground">{C.quiz.sub}</p>
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
        {C.quiz.nivel[item.difficulty]} · {summary.answeredCount + (feedback ? 0 : 1)}/{summary.totalInBank}
      </p>
      <fieldset>
        <legend className="text-sm font-semibold">{item.question}</legend>
        <div className="mt-2 space-y-2">
          {item.options.map((o) => (
            <label
              key={o.id}
              className={cn(
                "flex min-h-11 cursor-pointer items-start gap-2 rounded-xl border p-3 text-sm",
                picked === o.id ? "border-primary bg-primary/5" : "border-border bg-background",
                feedback && o.id === item.correctOptionId && "border-primary",
              )}
            >
              <input type="radio" name={`quiz-${item.id}`} value={o.id} checked={picked === o.id} disabled={!!feedback} onChange={() => setPicked(o.id)} className="mt-0.5" />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {feedback ? (
        <div aria-live="polite" className="rounded-xl border border-border bg-muted/40 p-3 text-sm">
          <p className="font-semibold">{feedback.correct ? C.quiz.certo : C.quiz.errado}</p>
          <p className="mt-1 leading-relaxed">{feedback.explanation}</p>
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setPicked(null);
              if (!selectNextItem(bank, state)) onDone();
            }}
            className={cn("mt-2 min-h-11 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground", focusRing)}
          >
            {C.quiz.proxima}
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={!picked}
          onClick={() => {
            const out = picked ? answerItem(bank, state, item.id, picked) : null;
            if (!out) return;
            setState(out.state);
            setFeedback({ correct: out.correct, explanation: out.explanation });
          }}
          className={cn("min-h-11 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground disabled:opacity-50", focusRing)}
        >
          {C.quiz.responder}
        </button>
      )}
    </div>
  );
}

function Flashcards({ driverId, onDone }: { driverId: string; onDone: () => void }) {
  const driver = R.drivers.find((d) => d.id === driverId)!;
  const deck = useMemo(
    () => driverFlashcards(R, driver, PGR_MEASURES.filter((m) => m.driverId === driverId)).map((c) => ({ ...c, schedule: initialSchedule() })),
    [driver, driverId],
  );
  const [session, setSession] = useState(() => startSession(deck));
  const [revealed, setRevealed] = useState(false);
  const card = currentCard(session);
  const progress = sessionProgress(session);
  const grade = (q: RecallQuality) => {
    const next = gradeCurrent(session, q);
    setSession(next);
    setRevealed(false);
    if (!currentCard(next)) onDone();
  };
  return (
    <div className="space-y-3" data-flashcards={card ? card.id : "fim"}>
      <p className="text-sm text-muted-foreground">{C.flashcards.sub}</p>
      <p className="text-xs font-semibold" aria-live="polite">
        {C.flashcards.progresso(progress.done, progress.total)}
      </p>
      {!card ? (
        <div className="space-y-2">
          <p className="text-sm font-semibold">{C.flashcards.fim}</p>
          <button type="button" onClick={() => setSession(startSession(deck))} className={cn("min-h-11 rounded-xl border border-border px-4 text-sm font-semibold", focusRing)}>
            {C.flashcards.reiniciar}
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-background p-4">
          <p className="font-serif text-base font-semibold">{card.card.front}</p>
          {revealed ? (
            <>
              <p className="mt-3 border-t border-border pt-3 text-sm leading-relaxed">{card.card.back}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {C.flashcards.notas.map((n) => (
                  <button key={n.q} type="button" onClick={() => grade(n.q as RecallQuality)} className={cn("min-h-11 rounded-xl border border-border px-3 text-xs font-semibold hover:border-primary", focusRing)}>
                    {n.label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <button type="button" onClick={() => setRevealed(true)} className={cn("mt-3 min-h-11 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground", focusRing)}>
              {C.flashcards.revelar}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function StudiesMatrix({ driverId }: { driverId: string }) {
  const rows = driverStudyRows(R, driverId);
  const dimLabel = new Map(R.dimensions.map((d) => [d.id, d.label]));
  const H = C.estudos.colunas;
  return (
    <section aria-labelledby="driver-estudos" className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <h2 id="driver-estudos" className="font-serif text-lg font-semibold">{C.estudos.titulo}</h2>
      <p className="text-xs text-muted-foreground">{C.estudos.sub}</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-xs">
          <caption className="sr-only">{C.estudos.titulo}</caption>
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th scope="col" className="py-2 pr-3 font-semibold">{H.dimensao}</th>
              <th scope="col" className="py-2 pr-3 font-semibold">{H.forca}</th>
              <th scope="col" className="py-2 pr-3 font-semibold">{H.prioridade}</th>
              <th scope="col" className="py-2 pr-3 font-semibold">{H.hipotese}</th>
              <th scope="col" className="py-2 font-semibold">{H.estudo}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.dimensionId} data-celula={c.dimensionId} className="border-b border-border/60 align-top">
                <th scope="row" className="py-2 pr-3 font-semibold">{dimLabel.get(c.dimensionId)}</th>
                <td className="py-2 pr-3 font-mono tabular-nums">{Math.round(c.strength * 100)}%</td>
                <td className="py-2 pr-3">{c.priority ?? "—"}</td>
                <td className="py-2 pr-3 leading-relaxed">{c.hypothesis ?? <span className="text-muted-foreground">{C.estudos.semDetalhe}</span>}</td>
                <td className="py-2 leading-relaxed">
                  {c.evidence ? (
                    <>
                      {c.evidence} <AConferir />
                    </>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">{C.estudos.versao(R.version)}</p>
    </section>
  );
}

function Synergies({ driverId }: { driverId: string }) {
  const syn = synergicDrivers(R, driverId, 3);
  const dimLabel = new Map(R.dimensions.map((d) => [d.id, d.label]));
  if (syn.length === 0) return null;
  return (
    <section aria-labelledby="driver-sinergicos" className="space-y-3">
      <div>
        <h2 id="driver-sinergicos" className="font-serif text-lg font-semibold">{C.sinergicos.titulo}</h2>
        <p className="text-xs text-muted-foreground">{C.sinergicos.sub}</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-3">
        {syn.map((s) => {
          const d = R.drivers.find((x) => x.id === s.driverId)!;
          return (
            <li key={s.driverId}>
              <Link
                to={DRIVER_WORLD_ROUTE}
                params={{ driverId: s.driverId }}
                search={keepPainelSearch as never}
              activeOptions={EXACT}
                data-sinergico={s.driverId}
                className={cn("flex min-h-11 h-full flex-col rounded-2xl border border-border bg-card p-4 shadow-xs hover:border-primary", focusRing)}
              >
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">{d.macroLayer}</span>
                <span className="mt-1 font-serif text-base font-semibold">{d.label}</span>
                <span className="mt-1 text-xs text-muted-foreground">{C.sinergicos.compartilha(s.shared.map((x) => dimLabel.get(x) ?? x).join(", "))}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
