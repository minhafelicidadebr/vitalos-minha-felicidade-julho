import { useEffect, useId, useState } from "react";
import { Award, Check, Circle } from "lucide-react";
import instituteLogo from "../../assets/instituto-felicidade-para-todos-logo-transparent.png";
import enterpriseEconomy from "../../domain/packs/enterprise/gamification-economy.json";
import { getAntiGamingRules, getParticipationLedgerConfig } from "../../engine/gamification/gamification-engine";
import { recordParticipationEvent, type ParticipationLedgerEvent } from "../../engine/gamification/participation-ledger";
import type { GamificationEconomy } from "../../engine/pack/pack-types";
import { KindnessInvitation } from "./NextKindness";

const economy = enterpriseEconomy as unknown as GamificationEconomy;
const storageKey = "vitalos:bem-estar-tv:florescer:preview:v1";
const historyChanged = "vitalos:florescer-history-changed";
const button = "min-h-11 rounded-xl border border-primary/35 bg-card px-4 py-2 text-sm font-semibold text-primary focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";

export type FlorescerStep = "video" | "quiz" | "cartoes" | "matriz" | "explicacao" | "aplicacao" | "simulacao" | "experimento" | "decisao" | "transferencia" | "evidencia" | "revisao";

const labels: Record<FlorescerStep, string> = {
  video: "Visualização confirmada pela pessoa",
  quiz: "Quiz respondido até o fim",
  cartoes: "Todos os flashcards revisados",
  matriz: "Reflexão da Matriz VitalOS",
  explicacao: "Autoexplicação conferida",
  aplicacao: "Aplicação no trabalho",
  simulacao: "Simulação de Flow",
  experimento: "Plano de experimento",
  decisao: "Decisão justificada no primeiro caso",
  transferencia: "Decisão adaptada a um segundo caso",
  evidencia: "Evidência interpretada com seus limites",
  revisao: "Proposta revisada após ouvir a equipe",
};

function readEvents(): ParticipationLedgerEvent[] {
  const parsed: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((event) => event && typeof event.sourceId === "string" && /^(?:bem-estar-tv:ted-\d{3}|academia:laboratorio-q[12])$/.test(event.sourceId)
    && typeof event.occurredOn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(event.occurredOn)
    && Number.isInteger(event.xpAwarded) && event.xpAwarded >= 0);
}

function readHistory() {
  try { return readEvents(); } catch { return []; }
}

export function FlorescerHistory({ episodes, onOpen, practice = false }: {
  episodes: readonly { id: string; title: string }[];
  onOpen: (id: string, trigger: HTMLButtonElement) => void;
  practice?: boolean;
}) {
  const [events, setEvents] = useState(readHistory);
  useEffect(() => {
    const refresh = () => setEvents(readHistory());
    window.addEventListener(historyChanged, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(historyChanged, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  const completions = [...new Map(events.map((event) => [event.sourceId, event])).values()]
    .flatMap((event) => {
      const episode = episodes.find(({ id }) => event.sourceId === `${practice ? "academia" : "bem-estar-tv"}:${id}`);
      return episode ? [{ episode, event }] : [];
    }).sort((a, b) => b.event.occurredOn.localeCompare(a.event.occurredOn));
  const total = completions.reduce((sum, { event }) => sum + event.xpAwarded, 0);
  return <details className="rounded-2xl border border-[#c9a227]/40 bg-card p-4 sm:p-5">
    <summary className="min-h-11 cursor-pointer py-2 font-semibold text-primary">Minhas conquistas · {total} FT</summary>
    <p className="mb-3 text-sm text-muted-foreground">Felicidade para Todos · Histórico demonstrativo neste navegador.</p>
    {completions.length === 0 ? <p className="text-sm">Conclua uma experiência para ver aqui o diploma e o crédito de FT.</p> :
      <ul className="divide-y divide-border">
        {completions.map(({ episode, event }) => <li key={event.sourceId} className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="break-words font-semibold">{episode.title}</p>
            <p className="text-sm text-muted-foreground"><time dateTime={event.occurredOn}>{event.occurredOn.split("-").reverse().join("/")}</time> · {event.xpAwarded > 0 ? `+${event.xpAwarded} FT` : "Conclusão registrada · limite de FT atingido"}</p>
          </div>
          <button type="button" className={button} onClick={(click) => onOpen(episode.id, click.currentTarget)}>Ver diploma<span className="sr-only"> · {episode.title}</span></button>
        </li>)}
      </ul>}
  </details>;
}

async function loadLogo(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Logomarca indisponível");
  return new Uint8Array(await response.arrayBuffer());
}

export function FlorescerRecognition({ episodeId, title, speaker, steps, completed, onWatched, practice = false, practicePrompt }: {
  episodeId: string;
  title: string;
  speaker: string;
  steps: readonly FlorescerStep[];
  completed: ReadonlySet<FlorescerStep>;
  onWatched?: () => void;
  practice?: boolean;
  practicePrompt?: string;
}) {
  const sourceId = `${practice ? "academia" : "bem-estar-tv"}:${episodeId}`;
  const nameId = useId();
  const [events, setEvents] = useState(readHistory);
  const [name, setName] = useState("Participante da demonstração");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [downloadStarted, setDownloadStarted] = useState(false);
  const award = events.find((event) => event.sourceId === sourceId);
  const totalXp = events.reduce((total, event) => total + event.xpAwarded, 0);
  const done = award ? steps.length : steps.filter((step) => completed.has(step)).length;
  const theme = episodeId === "laboratorio-q1" ? "workload" : episodeId === "laboratorio-q2" ? "voice" : "reflection";

  useEffect(() => {
    function refresh() { setEvents(readHistory()); }
    window.addEventListener(historyChanged, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(historyChanged, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  function conclude() {
    if (!steps.length || done !== steps.length || award) return;
    try {
      const occurredOn = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
      const result = recordParticipationEvent(
        readEvents(), { id: sourceId, sourceId, kind: "learning_module", occurredOn },
        getParticipationLedgerConfig(economy).awards, getAntiGamingRules(economy),
      );
      if (result.reason === "no_rule") throw new Error("Regra de aprendizagem indisponível");
      localStorage.setItem(storageKey, JSON.stringify(result.events));
      setEvents(result.events);
      window.dispatchEvent(new Event(historyChanged));
      setError("");
    } catch {
      setError("Não foi possível salvar a conclusão. Verifique o armazenamento deste navegador e tente de novo.");
    }
  }

  async function download() {
    if (!award || !name.trim()) return;
    setPending(true);
    setError("");
    setDownloadStarted(false);
    try {
      const [{ createFlorescerPdf }, vitalosLogo, iftLogo] = await Promise.all([
        import("./florescer-pdf"),
        loadLogo("/brand/vitalos/vitalos-logo-horizontal-on-light.png"),
        loadLogo(instituteLogo),
      ]);
      const [year, month, day] = award.occurredOn.split("-");
      createFlorescerPdf({
        participant: name.trim(), title, speaker, date: `${day}/${month}/${year}`, practice,
        activities: steps.filter((step) => step !== "video").map((step) => labels[step]),
        logos: [vitalosLogo, iftLogo],
      }).save(`diplominha-florescer-${episodeId}.pdf`);
      setDownloadStarted(true);
    } catch {
      setError("Não foi possível gerar o PDF. Tente novamente.");
    } finally {
      setPending(false);
    }
  }

  return <section className="space-y-3 rounded-2xl border border-[#c9a227]/45 border-t-2 bg-linear-to-br from-[#c9a227]/10 to-card p-4 text-sm">
    <div className="flex items-start gap-3">
      <Award aria-hidden className="mt-1 size-5 shrink-0 text-primary" />
      <div><h3 className="font-serif text-xl">Diplominha Florescer</h3><p className="text-muted-foreground">Mais um passo para o florescimento.</p></div>
    </div>
    <p className="text-muted-foreground"><strong>FT</strong> significa Felicidade para Todos. Seus pontos reconhecem atividades concluídas.</p>
    <p role="status">{award ? `Parabéns pela conclusão! ${award.xpAwarded ? `+${award.xpAwarded} FT de demonstração.` : "Seu diploma está disponível. Você atingiu o limite de FT da prévia."}` : `${done} de ${steps.length} etapas concluídas`}</p>
    <progress className="block h-2 w-full appearance-none overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-[#c9a227] [&::-moz-progress-bar]:bg-[#c9a227]" aria-label="Progresso do Diplominha Florescer" value={done} max={steps.length} />
    <details className="space-y-2">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">Ver etapas do diploma</summary>
      <ul className="grid gap-2">{steps.map((step) => {
        const finished = Boolean(award) || completed.has(step);
        const Icon = finished ? Check : Circle;
        return <li key={step} className="flex items-center gap-2"><Icon aria-hidden className="size-4 shrink-0 text-primary" /><span className="sr-only">{finished ? "Concluída: " : "Pendente: "}</span>{labels[step]}</li>;
      })}</ul>
    </details>
    {!award && onWatched && !completed.has("video") && <button type="button" className={button} onClick={onWatched}>Confirmo que assisti à palestra</button>}
    {!award && steps.length > 0 && done === steps.length && <button type="button" className={button} onClick={conclude}>Registrar conclusão e liberar diploma</button>}
    {award && <>
      <div className="rounded-xl border border-[#c9a227]/35 bg-background p-3">
        <p className="font-semibold">Seu saldo na prévia · {totalXp} FT</p>
        <p className="text-muted-foreground">A Lojinha do Bem Comum explica como participar de cada oferta.</p>
      </div>
      <label className="grid gap-1">Nome na amostra
        <input id={nameId} autoComplete="off" className="min-h-11 min-w-0 rounded-xl border border-border bg-card px-3" value={name} maxLength={100} onChange={(event) => setName(event.target.value)} />
      </label>
      <div className="rounded-xl border border-[#aa842b] bg-[#fcfaf4] p-2 text-[#174337]">
        <figure className="space-y-2 rounded-lg border border-[#c9a95e] p-3 text-center sm:p-5">
          <figcaption className="text-xs font-semibold text-[#765616]">Prévia · Instituto Felicidade para Todos e VitalOS</figcaption>
          <p className="font-serif text-2xl font-semibold">Diplominha Florescer</p>
          <p className="text-xs">Reconhecimento de aprendizagem para</p>
          <p className="break-words font-serif text-xl italic">{name.trim() || "Seu nome aqui"}</p>
          <p className="break-words text-sm">{title}</p>
        </figure>
      </div>
      <button type="button" className={button} disabled={pending || !name.trim()} onClick={() => { void download(); }}>{pending ? "Preparando PDF…" : "Baixar Diplominha Florescer"}</button>
      {downloadStarted && <p role="status" className="rounded-xl bg-primary/10 p-3">Parabéns pelo seu passo para o florescimento! Download iniciado. Você tem {totalXp} FT de demonstração acumulados neste navegador.</p>}
      <KindnessInvitation activity={title} theme={theme} practicePrompt={practicePrompt} />
    </>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
