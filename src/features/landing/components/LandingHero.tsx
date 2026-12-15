import { Button } from "@/components/ui/button";
import { HERO, type CtaAction } from "../data/landing-copy";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useA11y } from "@/app/shell/A11yProvider";

const VARIANT: Record<string, "default" | "outline" | "ghost"> = {
  primary: "default",
  outline: "outline",
  ghost: "ghost",
};

const CTA_CLASS: Record<string, string> = {
  primary:
    "min-h-11 bg-accent text-accent-foreground shadow-lg shadow-accent/20 hover:bg-accent/90 hover:shadow-xl hover:shadow-accent/25",
  outline:
    "min-h-11 border border-white/40 bg-white/5 text-white shadow-none hover:border-white/60 hover:bg-white/15 hover:text-white",
  ghost: "text-white/70 hover:bg-white/10 hover:text-white",
};

function HeroFilm() {
  const { reduceMotion } = useA11y();
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [manual, setManual] = useState<boolean | null>(null);

  useEffect(() => {
    const video = ref.current;
    if (
      !video ||
      failed ||
      typeof window.matchMedia !== "function" ||
      typeof IntersectionObserver === "undefined"
    )
      return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    let visible = true;
    const sync = () => {
      const autoplay = !motion.matches && !reduceMotion && !connection?.saveData;
      if (!visible || document.hidden || !(manual ?? autoplay)) {
        video.pause();
        return;
      }
      if (!video.hasAttribute("src")) video.src = "/vitalos-hero.mp4";
      void video.play().catch(() => {
        // Browser autoplay restrictions leave the poster and play control available.
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [reduceMotion, manual, failed]);

  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-30 h-[clamp(16rem,48vw,24rem)] bg-[url('/vitalos-hero.webp')] bg-cover bg-[position:72%_center] lg:h-full"
      >
        {!failed && (
          <video
            ref={ref}
            muted
            playsInline
            loop
            preload="none"
            poster="/vitalos-hero.webp"
            className="size-full object-cover object-[72%_center]"
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setFailed(true)}
          />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(0deg,#03100f,transparent_50%)] lg:bg-[linear-gradient(90deg,#03100f_0%,rgba(3,16,15,0.94)_30%,rgba(3,16,15,0.80)_48%,rgba(3,16,15,0.1)_73%)]" />
      </div>
      {!failed && (
        <button
          type="button"
          aria-label={playing ? "Pausar vídeo de fundo" : "Reproduzir vídeo de fundo"}
          onClick={() => setManual(!playing)}
          className="absolute right-5 top-5 z-10 grid size-11 place-items-center rounded-full border border-white/40 bg-black/60 text-white hover:bg-black/80 focus-visible:outline-2 lg:right-8"
        >
          {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
        </button>
      )}
    </>
  );
}

export function LandingHero({ onAction }: { onAction: (action: CtaAction) => void }) {
  return (
    <section
      data-on-dark
      className="relative isolate overflow-hidden border-b border-white/10 bg-[#03100f] text-white"
    >
      <div className="relative isolate">
        <HeroFilm />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:88px_88px] opacity-80 [mask-image:linear-gradient(90deg,black_0%,black_54%,transparent_100%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 -z-10 h-full w-[58%] bg-[radial-gradient(circle_at_25%_20%,rgba(201,162,39,0.16)_0%,transparent_34%),radial-gradient(circle_at_70%_86%,rgba(0,180,150,0.14)_0%,transparent_42%)]"
        />

        <div className="mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-6xl grid-cols-1 items-center gap-10 px-4 pb-12 pt-[clamp(13rem,40vw,20rem)] sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:py-16">
          <div className="min-w-0 max-w-3xl">
            <p className="inline-flex max-w-full items-start gap-2 rounded-2xl border border-white/15 bg-white/[0.08] px-3 py-2 text-[10px] font-medium uppercase leading-relaxed tracking-[0.16em] text-white/70 backdrop-blur sm:items-center sm:rounded-full sm:py-1 sm:text-xs sm:tracking-[0.18em]">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent sm:mt-1"
                aria-hidden
              />
              <span>{HERO.eyebrow}</span>
            </p>

            <h1 className="mt-6 max-w-4xl font-serif text-[clamp(2.5rem,10vw,3.75rem)] leading-[1.02] tracking-[-0.035em] text-white sm:text-6xl lg:text-[4.2rem]">
              O Sistema Operacional da{" "}
              <span className="bg-gradient-to-r from-accent via-[#d9f66f] to-emerald-300 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(201,162,39,0.28)]">
                Vitalidade Organizacional
              </span>
            </h1>

            <p className="mt-6 max-w-2xl pr-16 sm:pr-0 text-base leading-relaxed text-white/[0.72] sm:text-lg">
              {HERO.subheadline}
            </p>

            <div className="mt-8 grid gap-3 pr-16 sm:pr-0 sm:flex sm:flex-wrap sm:items-center">
              {HERO.ctas.map((cta) => (
                <Button
                  key={cta.label}
                  size="lg"
                  variant={VARIANT[cta.variant ?? "primary"]}
                  className={`h-auto max-w-full whitespace-normal px-4 py-3 sm:w-auto sm:px-8 ${CTA_CLASS[cta.variant ?? "primary"]}`}
                  onClick={() => onAction(cta.action)}
                >
                  {cta.label}
                </Button>
              ))}
            </div>

            <ul
              className="mt-8 flex flex-wrap gap-2 sm:max-w-2xl"
              aria-label="Princípios da plataforma"
            >
              {HERO.signals.map((s) => (
                <li
                  key={s}
                  className="rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 text-xs text-white/[0.65] backdrop-blur"
                >
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 bg-black/80">
        <div className="mx-auto max-w-6xl px-6 py-6 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              Inovação e Compliance
            </p>
            <p className="mt-2 font-serif text-lg">{HERO.support}</p>
          </div>
          <ul className="mt-4 flex flex-wrap gap-3 text-xs text-white/80 lg:mt-0 lg:max-w-sm">
            {["Ciência da felicidade", "IA aplicada", "ESG & ODS", "NR-1 & ISO 45003"].map(
              (item) => (
                <li key={item}>{item}</li>
              ),
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
