// Carrossel de destaques da Lojinha: avanço automático lento, pausa explícita e "1 de 3".
// Com movimento reduzido (sistema ou A11yProvider) nunca avança sozinho; pausa também ao
// receber foco ou ponteiro. Os botões anterior/próximo funcionam sempre.
import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { Offer } from "@/app/academia/lojinha-offers";

const button =
  "inline-flex size-11 items-center justify-center rounded-xl border border-primary/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function prefersReducedMotion() {
  if (typeof window === "undefined") return true;
  return (
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains("a11y-reduce-motion")
  );
}

export function DestaquesCarrossel({
  items,
  intervalMs = 7000,
  renderParticipation,
}: {
  items: Offer[];
  intervalMs?: number;
  renderParticipation?: (offer: Offer) => ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(true);
  const [focusWithin, setFocusWithin] = useState(false);
  const [pointerInside, setPointerInside] = useState(false);
  const hold = focusWithin || pointerInside;
  // Começa pausado (SSR e movimento reduzido); só liga o avanço no cliente sem redução.
  // Se a pessoa ligar o movimento reduzido depois (sistema ou A11yProvider), o carrossel para.
  useEffect(() => {
    setPaused(prefersReducedMotion());
    const stopIfReduced = () => {
      if (prefersReducedMotion()) setPaused(true);
    };
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    mq?.addEventListener?.("change", stopIfReduced);
    const observer = new MutationObserver(stopIfReduced);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      mq?.removeEventListener?.("change", stopIfReduced);
      observer.disconnect();
    };
  }, []);
  useEffect(() => {
    if (paused || hold || items.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % items.length), intervalMs);
    return () => clearInterval(t);
  }, [paused, hold, items.length, intervalMs]);
  if (items.length === 0) return null;
  const item = items[index % items.length];
  const go = (d: number) => setIndex((i) => (i + d + items.length) % items.length);
  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Destaques da Lojinha"
      className="overflow-hidden rounded-2xl border border-border bg-card"
      onFocusCapture={() => setFocusWithin(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setFocusWithin(false);
      }}
      onPointerEnter={() => setPointerInside(true)}
      onPointerLeave={() => setPointerInside(false)}
    >
      <div aria-live={paused ? "polite" : "off"} className="grid sm:grid-cols-[1.1fr_1fr]">
        <img
          src={item.image}
          alt=""
          className="aspect-[16/9] w-full object-cover sm:aspect-auto sm:h-full"
        />
        <div
          role="group"
          aria-roledescription="destaque"
          aria-label={`${index + 1} de ${items.length}`}
          className="space-y-2 p-4 sm:p-5"
        >
          <p className="text-sm font-semibold text-primary">Destaque · Demonstração</p>
          <h2 className="font-serif text-2xl">{item.title}</h2>
          <p className="text-sm text-muted-foreground">{item.description}</p>
          <p className="text-sm">{item.destination}</p>
          {renderParticipation && (
            <div className="pt-2" onClickCapture={() => setPaused(true)}>
              {renderParticipation(item)}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-border p-3">
        <button
          type="button"
          className={button}
          aria-label={paused ? "Retomar destaques" : "Pausar destaques"}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? (
            <Play aria-hidden className="size-5" />
          ) : (
            <Pause aria-hidden className="size-5" />
          )}
        </button>
        <p className="text-sm font-semibold" aria-hidden>
          {index + 1} de {items.length}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            className={button}
            aria-label="Destaque anterior"
            onClick={() => go(-1)}
          >
            <ChevronLeft aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            className={button}
            aria-label="Próximo destaque"
            onClick={() => go(1)}
          >
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
