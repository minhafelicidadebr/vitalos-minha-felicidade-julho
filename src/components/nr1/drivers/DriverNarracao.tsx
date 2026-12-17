// Narração gravada do Mundo do Driver (17/12/2026). Uma faixa única por driver; a cena na tela
// acompanha a fala pelas fronteiras do motor (pausas detectadas mais próximas da divisão
// proporcional). Sem autoplay: só toca quando a pessoa pede. Play/Pausa, mudo e transcrição
// sempre visíveis; com movimento reduzido, nada anima (a cena só troca).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { cenaNoInstante, fronteirasDaNarracao } from "@/engine/learning/narracao-engine";
import { DRIVER_WORLD_COPY as C } from "@/domain/nr1/driver-world-content";
import { NARRACAO_ORIGEM, diferencasDaFala, type NarracaoGravada } from "@/domain/nr1/driver-narracao";
import { cn } from "@/lib/utils";

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const btn =
  "inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/20 px-3 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

export interface NarracaoControle {
  narracao: NarracaoGravada;
  cena: number;
  tocando: boolean;
  mudo: boolean;
  tempo: number;
  erro: boolean;
  alternar: () => void;
  alternarMudo: () => void;
  irParaCena: (k: number) => void;
  audio: React.ReactElement;
}

/** Liga a faixa às cenas. `null` quando o driver não tem narração gravada. */
export function useNarracao(narracao: NarracaoGravada | null, onCena?: (k: number) => void): NarracaoControle | null {
  const ref = useRef<HTMLAudioElement>(null);
  const [tocando, setTocando] = useState(false);
  const [mudo, setMudo] = useState(false);
  const [tempo, setTempo] = useState(0);
  const [erro, setErro] = useState(false);
  const fronteiras = useMemo(() => (narracao ? fronteirasDaNarracao(narracao.cenas, narracao.duracao, narracao.pausas) : []), [narracao]);
  const cena = cenaNoInstante(fronteiras, tempo);
  const ultima = useRef(cena);
  useEffect(() => {
    if (ultima.current !== cena) {
      ultima.current = cena;
      onCena?.(cena);
    }
  }, [cena, onCena]);

  const alternar = useCallback(() => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) {
      void a.play().then(
        () => setErro(false),
        () => setErro(true),
      );
    } else a.pause();
  }, []);
  const alternarMudo = useCallback(() => setMudo((m) => !m), []);
  const irParaCena = useCallback(
    (k: number) => {
      const t = k <= 0 ? 0 : (fronteiras[k - 1] ?? 0) + 0.05;
      if (ref.current) ref.current.currentTime = t;
      setTempo(t);
    },
    [fronteiras],
  );
  if (!narracao) return null;
  const audio = (
    <audio
      ref={ref}
      src={narracao.arquivo}
      preload="none"
      muted={mudo}
      onPlay={() => setTocando(true)}
      onPause={() => setTocando(false)}
      onEnded={() => setTocando(false)}
      onTimeUpdate={(e) => setTempo(e.currentTarget.currentTime)}
      onError={() => setErro(true)}
      data-narracao={narracao.slug}
    />
  );
  return { narracao, cena, tocando, mudo, tempo, erro, alternar, alternarMudo, irParaCena, audio };
}

export function NarracaoControles({ n }: { n: NarracaoControle }) {
  const total = n.narracao.duracao;
  const pct = Math.min(100, (n.tempo / total) * 100);
  return (
    <div className="mt-3 space-y-2" data-narracao-controles>
      {n.audio}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={n.alternar} aria-pressed={n.tocando} className={cn(btn, "bg-white/15")} data-narracao-play>
          {n.tocando ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          {n.tocando ? C.apresentacao.pausar : C.apresentacao.ouvir}
        </button>
        <button type="button" onClick={n.alternarMudo} aria-pressed={n.mudo} className={btn} aria-label={n.mudo ? C.apresentacao.som : C.apresentacao.mudo}>
          {n.mudo ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
        </button>
        <span className="font-mono text-[11px] tabular-nums text-white/75">{C.apresentacao.tempo(mmss(n.tempo), mmss(total))}</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
        <div className="h-full bg-institutional-gold motion-safe:transition-[width] motion-safe:duration-300" style={{ width: `${pct}%` }} />
      </div>
      {n.erro && (
        <p role="alert" className="text-[11px] text-white/80">
          {C.apresentacao.erroAudio}
        </p>
      )}
    </div>
  );
}

/** Transcrição da fala, com a cena narrada em destaque, a origem e o que a fala cita e a página não tem. */
export function NarracaoTranscricao({ n }: { n: NarracaoControle }) {
  const diferencas = diferencasDaFala(n.narracao);
  return (
    <div className="mt-2 space-y-2 leading-relaxed text-white/85" data-narracao-transcricao>
      {n.narracao.cenas.map((t, k) => (
        <p key={k} aria-current={k === n.cena && n.tocando ? "true" : undefined} className={cn(k === n.cena && n.tocando && "text-white")}>
          <strong>{C.apresentacao.cena(k + 1, n.narracao.cenas.length)}.</strong> {t}
        </p>
      ))}
      <p className="text-[11px] text-white/70">{C.apresentacao.origem(NARRACAO_ORIGEM)}</p>
      {diferencas.length > 0 && (
        <div className="rounded-lg border border-white/15 p-2" data-narracao-diferencas={diferencas.length}>
          <p className="text-[11px] font-semibold">{C.apresentacao.diferencas}</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-white/75">
            {diferencas.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** "Ouvir também": as outras narrações ligadas ao driver, com o player nativo e a transcrição. */
export function OuvirTambem({ itens }: { itens: readonly NarracaoGravada[] }) {
  if (itens.length === 0) return null;
  return (
    <section aria-labelledby="ouvir-tambem" className="space-y-2 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5" data-ouvir-tambem>
      <h2 id="ouvir-tambem" className="font-serif text-lg font-semibold">
        {C.apresentacao.ouvirTambem}
      </h2>
      <ul className="grid gap-3 md:grid-cols-2">
        {itens.map((n) => (
          <li key={n.slug} className="space-y-2 rounded-xl border border-border bg-background p-3">
            <p className="text-sm font-semibold">{n.titulo}</p>
            <audio controls preload="none" src={n.arquivo} className="w-full" aria-label={`${C.apresentacao.ouvir}: ${n.titulo}`} />
            <details className="text-xs">
              <summary className="min-h-11 cursor-pointer content-center font-semibold">{C.apresentacao.transcricaoNarrada}</summary>
              <p className="mt-1 leading-relaxed text-muted-foreground">{n.cenas.join(" ")}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{C.apresentacao.origem(NARRACAO_ORIGEM)}</p>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
