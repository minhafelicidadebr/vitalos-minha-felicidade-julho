import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Clapperboard,
  Lightbulb,
  Target,
  Users,
  X,
} from "lucide-react";
import { useId, useRef } from "react";
import heroImage from "@/assets/academia-lab-q2.webp";
import type { Recommendation } from "@/engine/bemestar-tv/recommend";
import type { CaptionState, Episode, Profile } from "@/engine/bemestar-tv/types";

export const PROFILE_LABEL: Record<Profile, string> = {
  colaborador: "Colaborador",
  lideranca: "Liderança",
  rh: "RH",
  sst: "SST",
};

export const CAPTION_LABEL: Record<CaptionState, string> = {
  pt_br_confirmed: "PT-BR confirmado",
  pt_available: "Português disponível",
  pt_unavailable: "Legenda em português indisponível",
  unverified: "Legenda ainda não verificada",
};

export function durationLabel(ep: Episode): string {
  return ep.durationSec === null ? "Duração a verificar" : `${Math.round(ep.durationSec / 60)} min`;
}

const btn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const primaryBtn = `${btn} bg-primary text-primary-foreground hover:opacity-90`;
export const secondaryBtn = `${btn} border border-border bg-card text-foreground hover:bg-muted`;

export function TvHero({
  onExplore,
  onRecommended,
}: {
  onExplore: () => void;
  onRecommended: () => void;
}) {
  return (
    <section
      aria-labelledby="tv-hero-title"
      className="grid min-w-0 overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/10 via-card to-card shadow-sm md:grid-cols-[1.1fr_0.9fr]"
    >
      <div className="relative order-first h-32 overflow-hidden bg-emerald-950 sm:h-44 md:order-last md:h-auto md:min-h-[300px]">
        <img
          src={heroImage}
          alt=""
          aria-hidden="true"
          width={800}
          height={500}
          className="absolute inset-0 size-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-emerald-950/40 via-transparent to-transparent md:bg-gradient-to-l"
        />
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full border border-white/25 bg-emerald-950/75 px-3 py-1.5 text-xs font-semibold text-white">
          <Clapperboard aria-hidden="true" className="size-4 text-amber-300" />
          Academia Viva 2.0
        </span>
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-3 p-5 sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Biblioteca de aprendizagem
        </p>
        <h1
          id="tv-hero-title"
          className="font-serif text-3xl leading-tight text-foreground sm:text-4xl"
        >
          Bem-Estar TV
        </h1>
        <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
          Assista a uma ideia. Pratique uma decisão. Leve uma pergunta para o trabalho.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" onClick={onExplore} className={primaryBtn}>
            Explorar biblioteca <ArrowRight aria-hidden="true" className="size-4" />
          </button>
          <button type="button" onClick={onRecommended} className={secondaryBtn}>
            Ver recomendações para mim
          </button>
        </div>
      </div>
    </section>
  );
}

/** Capa tipográfica da VitalOS: usada porque nenhuma capa oficial tem direito de exibição revisado. */
export function TypographicCover({ ep, className = "" }: { ep: Episode; className?: string }) {
  return (
    <div
      className={`relative flex aspect-video w-full flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 p-4 text-white ${className}`}
      role="img"
      aria-label={`Capa: ${ep.titlePt}, de ${ep.speaker}`}
    >
      <span className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
        {ep.id} · {ep.year}
      </span>
      <div className="min-w-0">
        <p className="font-serif text-lg leading-snug sm:text-xl">{ep.titlePt}</p>
        <p className="mt-1 text-xs text-emerald-100/90">{ep.speaker}</p>
      </div>
    </div>
  );
}

export function EpisodeCard({
  ep,
  onOpen,
  watched,
}: {
  ep: Episode;
  onOpen: (id: string) => void;
  watched: boolean;
}) {
  return (
    <li className="min-w-0">
      <article className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm">
        <TypographicCover ep={ep} />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h3 className="font-serif text-lg leading-snug text-foreground">{ep.titlePt}</h3>
          <p className="text-sm text-muted-foreground">
            {ep.speaker} · {durationLabel(ep)} · {CAPTION_LABEL[ep.captions]}
          </p>
          <p className="flex flex-wrap gap-1.5 text-xs">
            {ep.tags.lenses.map((l) => (
              <span
                key={l}
                className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary"
              >
                {l}
              </span>
            ))}
            {watched && (
              <span className="rounded-full border border-border px-2 py-0.5 text-muted-foreground">
                Visto
              </span>
            )}
            {ep.editorial.status !== "published" && (
              <span className="rounded-full border border-amber-500/50 px-2 py-0.5 text-amber-700 dark:text-amber-300">
                Em revisão editorial
              </span>
            )}
          </p>
          <button
            id={`tv-card-${ep.id}`}
            type="button"
            onClick={() => onOpen(ep.id)}
            className={`${primaryBtn} mt-auto w-full`}
          >
            Assistir e praticar<span className="sr-only">: {ep.titlePt}</span>
          </button>
        </div>
      </article>
    </li>
  );
}

/** "Por que recebi esta recomendação?": competência, aplicação, fonte e limite, sem depender de cor. */
export function WhyDialog({ rec, profile }: { rec: Recommendation; profile: Profile }) {
  const ref = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const practice = rec.episode.ficha?.experiment[profile];
  const claim = rec.episode.ficha?.research[0];
  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
        className={`${secondaryBtn} w-fit`}
      >
        <Lightbulb aria-hidden="true" className="size-4" /> Por que recebi esta recomendação?
      </button>
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        onClose={() => trigger.current?.focus()}
        className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-border bg-background p-0 text-foreground shadow-xl backdrop:bg-black/50"
      >
        <div className="space-y-4 p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 id={titleId} className="font-serif text-2xl leading-tight">
              Por que isso importa?
            </h2>
            <form method="dialog">
              <button
                type="submit"
                aria-label="Fechar explicação"
                title="Fechar"
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </form>
          </div>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {rec.reasons.map((r) => (
              <li key={r}>• {r}</li>
            ))}
            <li>• {rec.signalNote}</li>
          </ul>
          <div className="grid gap-3 sm:grid-cols-2">
            <section className="rounded-xl border border-border p-3 text-sm">
              <h3 className="flex items-center gap-2 font-semibold">
                <Target aria-hidden="true" className="size-4 text-primary" /> Competência
              </h3>
              <p className="mt-1">{rec.competency}</p>
            </section>
            <section className="rounded-xl border border-border p-3 text-sm">
              <h3 className="flex items-center gap-2 font-semibold">
                <Users aria-hidden="true" className="size-4 text-primary" /> Aplicação no seu papel
              </h3>
              <p className="mt-1">{practice?.scenario}</p>
            </section>
            <section className="rounded-xl border border-border p-3 text-sm">
              <h3 className="flex items-center gap-2 font-semibold">
                <BookOpen aria-hidden="true" className="size-4 text-primary" /> Fonte
              </h3>
              <p className="mt-1">
                {claim
                  ? claim.source.citation
                  : `${rec.episode.speaker}, ${rec.episode.year} (relato da palestra). Nenhum estudo de pesquisa está registrado nesta ficha.`}
              </p>
            </section>
            <section className="rounded-xl border border-border p-3 text-sm">
              <h3 className="flex items-center gap-2 font-semibold">
                <AlertCircle aria-hidden="true" className="size-4 text-primary" /> Limite
              </h3>
              <p className="mt-1">
                {claim
                  ? claim.source.limits
                  : "O exercício é uma proposta de prática da VitalOS e não foi testado pelo palestrante."}
              </p>
            </section>
          </div>
          <p className="text-xs text-muted-foreground">
            Assistir ao vídeo não altera o seu índice nem a avaliação de ninguém.
          </p>
        </div>
      </dialog>
    </>
  );
}
