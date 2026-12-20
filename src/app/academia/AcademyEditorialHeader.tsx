import { useId, useRef, type ReactNode } from "react";
import { ArrowRight, BookOpen, CircleHelp, Compass, Sprout, X } from "lucide-react";
import learningImage from "../../assets/academia/aprendizado-editorial.jpg";
import driversImage from "../../assets/academia/drivers-editorial.jpg";
import heroImage from "../../assets/academia/academia-viva-hero.webp";

const sections = {
  learning: {
    image: learningImage,
    position: "object-[64%_46%]",
    title: "Meu aprendizado",
    description: "Retome uma prática ou a minuta desta visita.",
    question: "Como funciona?",
    steps: [
      { title: "Praticar", detail: "Continue a trilha ou retome o planejamento de uma missão da visita atual." },
      { title: "Revisar", detail: "Abra um cartão agendado e formule sua resposta antes de ver a devolutiva." },
      { title: "Aplicar", detail: "Experimente o que aprendeu em outro caso. As minutas ficam só enquanto esta visita durar." },
    ],
  },
  drivers: {
    image: driversImage,
    position: "object-[55%_40%]",
    title: "Drivers do bem-estar no trabalho",
    description: "Explore condições de trabalho que merecem atenção, como pressão de carga e devolutiva à equipe.",
    question: "Por que isso importa?",
    steps: [
      { title: "Escolha um tema", detail: "Busque, por exemplo, pressão da carga de trabalho no catálogo do Playbook 2.0." },
      { title: "Observe a situação", detail: "Investigue com a equipe quando os prazos competem e que recursos estão disponíveis." },
      { title: "Pratique um encaminhamento", detail: "Use os casos Q1 ou Q2, quando disponíveis. A ficha indica a fonte e se o vínculo é editorial ou está em curadoria." },
    ],
  },
} as const;

const stepsIcons = [Compass, BookOpen, ArrowRight];
const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

// Faixa de abertura: cena cinematográfica do acervo da marca (gerada para o VitalOS, sem pessoas
// reais) sob um véu escuro que garante contraste AA do título em claro e escuro. Imagem estática,
// sem animação; se não carregar, o fundo verde da marca segura a leitura. O dourado é fixo (não o
// token accent) porque a faixa é escura nos dois temas.
export function AcademyMasthead({ children }: { children?: ReactNode }) {
  return <header className="relative mb-4 isolate overflow-hidden rounded-3xl border border-accent/50 bg-[oklch(0.22_0.04_160)] text-white shadow-lg">
    <img src={heroImage} alt="" width={1600} height={640} decoding="async" fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover object-[68%_45%]" />
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/60 sm:bg-linear-to-r sm:from-emerald-950/95 sm:via-emerald-950/60 sm:to-transparent" />
    <div aria-hidden="true" className="absolute -left-16 -top-24 -z-10 size-80 rounded-full bg-accent/20 blur-3xl" />
    <div className="flex min-h-56 flex-wrap items-end justify-between gap-x-5 gap-y-3 p-5 sm:min-h-64 sm:p-8">
      <div className="flex min-w-0 max-w-xl items-center gap-3 sm:gap-4">
        <div aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl border border-accent/60 bg-black/40 text-[oklch(0.84_0.12_85)] shadow-sm backdrop-blur-sm sm:size-14">
          <Sprout className="size-7 sm:size-8" strokeWidth={1.65} />
        </div>
        <div className="min-w-0">
          <p className="mb-1 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[oklch(0.84_0.12_85)]">Programa VitalOS · Academia da Felicidade</p>
          <h1 className="flex flex-wrap items-center gap-x-2 font-serif text-[2rem] leading-tight [text-shadow:0_2px_16px_rgb(0_0_0/0.6)] sm:text-5xl">Academia Viva <span className="self-center rounded-full border border-accent/60 bg-black/30 px-2 py-0.5 font-sans text-xs font-semibold text-[oklch(0.84_0.12_85)]">2.0</span></h1>
          <p className="mt-2 max-w-prose text-sm leading-snug text-white/90 [text-shadow:0_1px_8px_rgb(0_0_0/0.7)] sm:text-base">Pratique decisões, consulte evidências e leve o aprendizado ao trabalho.</p>
        </div>
      </div>
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-linear-to-r from-transparent via-amber-300 to-transparent" />
      {children}
    </div>
  </header>;
}

export function AcademyEditorialHeader({ section, headingId, actionLabel, targetId }: {
  section: keyof typeof sections;
  headingId?: string;
  actionLabel: string;
  targetId: string;
}) {
  const details = sections[section];
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const followedAction = useRef(false);
  const dialogTitle = useId();

  return <>
    <div className="grid grid-cols-[minmax(0,1fr)_clamp(4.75rem,24%,10rem)] overflow-hidden rounded-2xl border border-primary/25 bg-linear-to-br from-primary/10 via-background to-card">
      <div className="min-w-0 px-3 pt-3 pb-1 sm:px-4 sm:pt-3.5">
        <h2 id={headingId} className="font-serif text-xl leading-tight sm:text-2xl">{details.title}</h2>
        <p className="mt-1 max-w-prose text-sm leading-snug text-muted-foreground">{details.description}</p>
        <button ref={trigger} type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className={`mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-md text-left text-xs font-semibold text-primary hover:underline sm:text-sm ${focusRing}`}>
          <CircleHelp aria-hidden="true" className="size-4 shrink-0" />{details.question}
        </button>
      </div>
      <div className="relative flex min-w-0 items-center self-stretch sm:border-l sm:border-primary/25 sm:bg-[#142d23]">
        <img src={details.image} alt="" loading="lazy" decoding="async" width={576} height={432} className={`aspect-[5/4] w-full rounded-l-xl object-cover sm:absolute sm:inset-0 sm:size-full sm:rounded-none ${details.position}`} />
      </div>
    </div>
    <dialog ref={dialog} aria-labelledby={dialogTitle} onClose={() => {
      const target = followedAction.current ? document.getElementById(targetId) : null;
      followedAction.current = false;
      (target ?? trigger.current)?.focus();
    }} className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%_-_1.5rem)] max-w-lg overflow-y-auto rounded-2xl border border-primary/35 bg-card text-foreground shadow-2xl backdrop:bg-black/65">
      <div className="sticky top-0 flex items-start justify-between gap-2 border-b border-border bg-card px-4 py-3 sm:px-5">
        <div><p className="text-xs font-semibold text-primary">{details.title}</p><h3 id={dialogTitle} className="mt-1 font-serif text-xl">{details.question}</h3></div>
        <form method="dialog"><button type="submit" aria-label="Fechar explicação" className={`grid size-11 shrink-0 place-items-center rounded-xl border border-border ${focusRing}`}><X aria-hidden="true" className="size-5" /></button></form>
      </div>
      <div className="space-y-4 p-4 sm:p-5">
        <ol className="space-y-2">
          {details.steps.map(({ title, detail }, index) => {
            const Icon = stepsIcons[index];
            return <li key={title} className="flex gap-3 rounded-xl border border-border bg-background p-3">
              <div aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/12 text-primary"><Icon className="size-4" /></div>
              <div><p className="text-sm font-semibold">{title}</p><p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{detail}</p></div>
            </li>;
          })}
        </ol>
        <button type="button" onClick={() => { followedAction.current = true; dialog.current?.close(); }} className={`inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-3 py-2 text-left text-sm font-semibold text-primary-foreground ${focusRing}`}>
          {actionLabel}<ArrowRight aria-hidden="true" className="size-4 shrink-0" />
        </button>
      </div>
    </dialog>
  </>;
}
