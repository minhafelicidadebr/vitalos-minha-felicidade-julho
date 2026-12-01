// Peças compartilhadas pelos dois estudos (necessidade comprovada nos dois):
// abertura com imagem e CTAs, janela "Por que isso importa?", janela de evidência e escolhas com devolutiva.
import { useId, useRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CircleAlert,
  FlaskConical,
  Lightbulb,
  X,
} from "lucide-react";
import q1Image from "../../../assets/academia-lab-q1.webp";
import q2Image from "../../../assets/academia-lab-q2.webp";
import {
  ROLE_LABEL,
  type CatalogRecord,
  type Choice,
  type StudyRole,
} from "@/domain/academia/ciencia-em-pratica";

export const primaryBtn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:opacity-50";
export const secondaryBtn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/35 bg-card px-4 py-2 text-sm font-semibold text-foreground hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const IMAGES = { q1: q1Image, q2: q2Image } as const;

function Dialog({
  title,
  eyebrow,
  closeLabel,
  trigger,
  children,
}: {
  title: string;
  eyebrow: string;
  closeLabel: string;
  trigger: (open: () => void, ref: React.RefObject<HTMLButtonElement | null>) => ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      {trigger(() => dialog.current?.showModal(), triggerRef)}
      <dialog
        ref={dialog}
        aria-labelledby={id}
        onClose={() => triggerRef.current?.focus()}
        className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-0 text-foreground shadow-xl backdrop:bg-black/60"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border bg-card p-4 sm:p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>
            <h3 id={id} className="mt-1 font-serif text-2xl">
              {title}
            </h3>
          </div>
          <form method="dialog" className="shrink-0">
            <button
              type="submit"
              aria-label={closeLabel}
              title={closeLabel}
              className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-background hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </form>
        </div>
        <div className="space-y-4 p-4 text-sm leading-relaxed sm:p-6">{children}</div>
      </dialog>
    </>
  );
}

export function WhyDialog({ items }: { items: { title: string; text: string }[] }) {
  return (
    <Dialog
      title="Por que isso importa?"
      eyebrow="Ciência em prática"
      closeLabel="Fechar explicação"
      trigger={(open, ref) => (
        <button
          ref={ref}
          type="button"
          aria-haspopup="dialog"
          onClick={open}
          className={secondaryBtn}
        >
          <Lightbulb aria-hidden="true" className="size-4" /> Por que isso importa?
        </button>
      )}
    >
      <dl className="grid gap-3 sm:grid-cols-3 [&>div]:rounded-xl [&>div]:border [&>div]:border-border [&>div]:p-3">
        {items.map((i) => (
          <div key={i.title}>
            <dt className="font-semibold">{i.title}</dt>
            <dd className="mt-1 text-muted-foreground">{i.text}</dd>
          </div>
        ))}
      </dl>
      <p className="rounded-lg bg-muted/50 p-3 text-muted-foreground">
        O caso é fictício e as consequências são ilustrativas. Concluir o exercício mostra o que
        você praticou; não mede efeito na equipe.
      </p>
    </Dialog>
  );
}

export function EvidenceDialog({
  record,
  label = "Ver fonte e limites",
}: {
  record: CatalogRecord;
  label?: string;
}) {
  const s = record.sources[0]!;
  return (
    <Dialog
      title={record.title}
      eyebrow="Evidência do estudo"
      closeLabel="Fechar evidência"
      trigger={(open, ref) => (
        <button
          ref={ref}
          type="button"
          aria-haspopup="dialog"
          onClick={open}
          className={secondaryBtn}
        >
          <BookOpen aria-hidden="true" className="size-4" /> {label}
        </button>
      )}
    >
      <p className="text-muted-foreground">{s.citation}</p>
      <dl className="grid gap-3 sm:grid-cols-2 [&>div]:rounded-xl [&>div]:border [&>div]:border-border [&>div]:p-3">
        <div>
          <dt className="font-semibold">O que o estudo investigou</dt>
          <dd className="mt-1">{s.investigated}</dd>
        </div>
        <div>
          <dt className="font-semibold">O que observou</dt>
          <dd className="mt-1">{s.observed}</dd>
        </div>
        <div>
          <dt className="font-semibold">Limite</dt>
          <dd className="mt-1">{s.limits}</dd>
        </div>
        <div>
          <dt className="font-semibold">Como a VitalOS adaptou</dt>
          <dd className="mt-1">{record.adaptation}</dd>
        </div>
      </dl>
      <div className="rounded-xl border border-dashed border-border p-3">
        <p className="font-semibold">Hipótese pedagógica (não é conclusão do estudo)</p>
        <ul className="mt-1 list-disc pl-5 text-muted-foreground">
          {record.hypotheses.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </div>
      {!s.abstractChecked && (
        <p role="note" className="rounded-xl border border-amber-500/50 bg-amber-500/5 p-3 text-sm">
          <strong>Ficha pendente de conferência científica.</strong> O resumo desta fonte ainda não
          foi lido, por isso nenhum efeito é afirmado aqui. Use o exercício como prática, não como
          prova.
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        {s.verified} Versão da ficha {record.version}.
      </p>
      <a href={s.url} target="_blank" rel="noopener noreferrer" className={primaryBtn}>
        Abrir artigo original <ArrowRight aria-hidden="true" className="size-4" />
      </a>
    </Dialog>
  );
}

export function StudyOpening({
  record,
  situation,
  primaryLabel,
  onStart,
  why,
}: {
  record: CatalogRecord;
  situation: string;
  primaryLabel: string;
  onStart: () => void;
  why: { title: string; text: string }[];
}) {
  return (
    <section
      data-ciencia
      className="grid overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm md:grid-cols-[1.1fr_1fr]"
    >
      <div className="order-1 space-y-4 p-5 sm:p-7">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          <FlaskConical aria-hidden="true" className="size-4" /> {record.qStage} · caso fictício
        </p>
        <h2 className="font-serif text-2xl leading-tight sm:text-3xl">{record.question}</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onStart} className={primaryBtn}>
            {primaryLabel} <ArrowRight aria-hidden="true" className="size-4" />
          </button>
          <WhyDialog items={why} />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{situation}</p>
        <p className="text-xs text-muted-foreground">Competência: {record.competency}</p>
      </div>
      <img
        src={IMAGES[record.imageKey]}
        alt=""
        className="order-2 h-48 w-full object-cover md:h-full"
        loading="lazy"
        decoding="async"
      />
    </section>
  );
}

/** Lista de escolhas: a devolutiva só aparece depois da resposta; o estado é dito em texto, não só por cor. */
export function ChoiceList({
  name,
  legend,
  choices,
  selected,
  onSelect,
}: {
  name: string;
  legend: string;
  choices: readonly Choice[];
  selected: string | undefined;
  onSelect: (id: string) => void;
}) {
  const chosen = choices.find((c) => c.id === selected);
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 font-semibold">{legend}</legend>
      {choices.map((c) => (
        <label
          key={c.id}
          className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-border bg-background p-3 text-sm has-[:checked]:border-primary has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary"
        >
          <input
            type="radio"
            name={name}
            value={c.id}
            checked={selected === c.id}
            onChange={() => onSelect(c.id)}
            className="mt-1 size-4 shrink-0 accent-[var(--color-primary)]"
          />
          <span>{c.label}</span>
        </label>
      ))}
      <div aria-live="polite">
        {chosen && (
          <p
            className={`mt-2 flex gap-2 rounded-xl border p-3 text-sm ${chosen.fits ? "border-primary/40 bg-primary/5" : "border-amber-500/50 bg-amber-500/5"}`}
          >
            {chosen.fits ? (
              <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            ) : (
              <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-600" />
            )}
            <span>
              <strong>
                {chosen.fits ? "Decisão adequada ao caso. " : "Reveja esta decisão. "}
              </strong>
              {chosen.feedback}
            </span>
          </p>
        )}
      </div>
    </fieldset>
  );
}

export function StepHeader({ step, total, title }: { step: number; total: number; title: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        Etapa {step} de {total}
      </p>
      <h3 className="mt-1 font-serif text-xl">{title}</h3>
    </div>
  );
}

/**
 * "Onde isso entra no ciclo": liga o estudo à etapa Q de origem. A leitura do guia usa a perspectiva do
 * EXERCÍCIO; os links que levam a telas com acesso restrito aparecem só pelo papel REAL da sessão
 * (o servidor continua sendo a autoridade).
 */
export function StageLinks({
  record,
  sessionRole,
  perspective,
}: {
  record: CatalogRecord;
  sessionRole: StudyRole | null;
  perspective: StudyRole;
}) {
  const linkClass =
    "inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
  const q1 = record.qStage === "Q1";
  return (
    <nav
      aria-label={`Onde isso entra no ciclo (${record.qStage})`}
      className="rounded-xl border border-border bg-background/60 p-3"
    >
      <p className="text-sm font-semibold">Onde isso entra no ciclo · {record.qStage}</p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <Link
          to="/ivo-integral/guia"
          search={{ etapa: record.qStage, perfil: perspective }}
          className={linkClass}
        >
          Ver o {record.qStage} para {ROLE_LABEL[perspective]}{" "}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
        {q1 && (sessionRole === "rh" || sessionRole === "sst") && (
          <Link to="/ivo-integral/preparar-q1" className={linkClass}>
            {sessionRole === "rh"
              ? "Levar a hipótese à preparação do Q1"
              : "Ver a preparação do Q1"}{" "}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
        {!q1 && (sessionRole === "rh" || sessionRole === "lideranca") && (
          <Link to="/ivo-integral/acoes" className={linkClass}>
            Registrar a ação no ciclo <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
      </div>
    </nav>
  );
}
