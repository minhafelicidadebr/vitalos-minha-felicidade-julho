// Radar do Game da Felicidade: faixa compacta, inserida pela página com o contexto da missão.
// Mostra o agregado autorizado (aqui, demonstrativo), a unidade explícita, quanto falta e
// o benefício em jogo. Não credita nada e não mostra saldo individual.
import { useId, useRef, useState, type ReactNode } from "react";
import { useDemoTotal } from "./challenge-demo-progress";
import { gameScienceId } from "./game-science";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Gift, Info, Sparkles, Target, Truck, X } from "lucide-react";
import {
  COMMITMENT_LABEL,
  STAGE_LABEL,
  isStale,
  radarCommitmentMessage,
  radarProgress,
  unitLabel,
  type RadarState,
} from "@/engine/game/game-radar";
import { stageCaseDemos } from "@/mocks/game-campaign-demo";

const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/45 px-3 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function Frame({ children, busy = false }: { children: ReactNode; busy?: boolean }) {
  return (
    <section
      id="game-radar"
      aria-label="Game da Felicidade"
      aria-busy={busy || undefined}
      className="scroll-mt-24 min-h-[7.5rem] rounded-2xl border border-accent/50 bg-card p-4 sm:p-5"
    >
      {children}
    </section>
  );
}

/** Janela "Por que Game da Felicidade?": motivo, passos, caso e ciência. */
function WhyGame({ unit, scienceHref }: { unit: string; scienceHref?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [answer, setAnswer] = useState<"sim" | "ainda" | null>(null);
  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-label="Entender o Game da Felicidade"
        className={button + " size-11 shrink-0 p-0"}
        onClick={() => dialog.current?.showModal()}
      >
        <Info aria-hidden className="size-5" />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => trigger.current?.focus()}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto overscroll-contain rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-xl backdrop:bg-black/70"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border bg-card p-4 sm:p-5">
          <h2 id={titleId} className="font-serif text-2xl">
            Por que Game da Felicidade?
          </h2>
          <form method="dialog">
            <button
              type="submit"
              aria-label="Fechar explicação do Game"
              className={button + " size-11 p-0"}
            >
              <X aria-hidden className="size-5" />
            </button>
          </form>
        </div>
        <div className="space-y-5 p-4 text-sm leading-relaxed sm:p-5">
          <p>
            O Game dá visibilidade ao que o grupo pode realizar junto. Ninguém é ranqueado e o
            avanço não depende de desempenho.
          </p>
          <ol className="grid gap-2 sm:grid-cols-3">
            {[
              [Target, "Escolher uma prática", "Você decide se e quando participa."],
              [
                Sparkles,
                "Acompanhar o avanço",
                `A barra soma ${unit} do grupo, sem mostrar quem participou.`,
              ],
              [
                Truck,
                "Conhecer a entrega",
                "A entrega só aparece depois de confirmada por quem oferece.",
              ],
            ].map(([Icon, title, text]) => {
              const I = Icon as typeof Target;
              return (
                <li key={title as string} className="rounded-xl border border-border p-3">
                  <I aria-hidden className="mb-1 size-5 text-primary" />
                  <p className="font-semibold">{title as string}</p>
                  <p className="text-muted-foreground">{text as string}</p>
                </li>
              );
            })}
          </ol>
          <div
            role="radiogroup"
            aria-labelledby={titleId + "-quiz"}
            className="space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-3"
          >
            <p id={titleId + "-quiz"} className="font-semibold">
              A barra chegou a 100%. A oficina já aconteceu?
            </p>
            {(
              [
                ["sim", "Sim: alcançar a meta garante que a oficina já ocorreu."],
                ["ainda", "Ainda não: a meta foi alcançada, a entrega depende de confirmação."],
              ] as const
            ).map(([id, text]) => (
              <label
                key={id}
                className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-border bg-background p-3"
              >
                <input
                  type="radio"
                  name={titleId + "-caso"}
                  className="mt-1 accent-primary"
                  checked={answer === id}
                  onChange={() => setAnswer(id)}
                />
                {text}
              </label>
            ))}
            <p role="status" className="min-h-5">
              {answer === "ainda"
                ? "Isso. Alcançamos a meta. A entrega aparece aqui quando for confirmada."
                : answer === "sim"
                  ? "Ainda não. Meta alcançada, oferta confirmada e entrega comprovada são momentos diferentes."
                  : ""}
            </p>
          </div>
          {scienceHref ? (
            <a href={scienceHref} onClick={() => dialog.current?.close()} className={button}>
              <BookOpen aria-hidden className="size-4" /> Conhecer a base científica
            </a>
          ) : (
            <Link
              to="/vitrine"
              hash={gameScienceId}
              onClick={() => dialog.current?.close()}
              className={button}
            >
              <BookOpen aria-hidden className="size-4" /> Conhecer a base científica
            </Link>
          )}
          <details className="rounded-xl border border-border px-3">
            <summary className="min-h-11 cursor-pointer py-2.5 font-semibold">
              Como é calculado?
            </summary>
            <p className="pb-3">
              O número soma {unit} registrados pelo grupo no período indicado, dividido pela meta
              pactuada antes do ciclo. O percentual é arredondado para baixo. Abrir páginas ou
              voltar ao catálogo não soma nada. Seu saldo pessoal fica só no seu perfil.
            </p>
          </details>
          <details className="rounded-xl border border-border px-3">
            <summary className="min-h-11 cursor-pointer py-2.5 font-semibold">
              Um caso por etapa do método
            </summary>
            <ul className="space-y-3 pb-3">
              {stageCaseDemos.map((c) => (
                <li key={c.stage}>
                  <p className="font-semibold">{STAGE_LABEL[c.stage]}</p>
                  <p>{c.caso}</p>
                  <p className="text-muted-foreground">Limite: {c.limite}</p>
                </li>
              ))}
            </ul>
            <p className="pb-3 text-muted-foreground">Casos demonstrativos, sem dados reais.</p>
          </details>
        </div>
      </dialog>
    </>
  );
}

export function RadarFelicidade({
  state,
  benefitCount,
  from,
  previewHref,
  now = new Date(),
}: {
  state: RadarState;
  /** Ofertas distintas e disponíveis ligadas à missão. */
  benefitCount: number;
  from?: "academia";
  previewHref?: string;
  now?: Date;
}) {
  const simulated = useDemoTotal(
    state.kind === "ready" && state.reading.origin === "demonstracao"
      ? state.reading.missionId
      : "",
  );
  if (state.kind === "loading")
    return (
      <Frame busy>
        <p role="status" className="text-sm text-muted-foreground">
          Carregando o avanço coletivo…
        </p>
      </Frame>
    );
  if (state.kind === "none") return null;
  if (state.kind !== "ready")
    return (
      <Frame>
        <p className="text-sm font-semibold text-primary">Game da Felicidade</p>
        <p role="status" className="mt-1 text-sm">
          {state.kind === "protected"
            ? "Recorte protegido: o avanço aparece quando o grupo alcançar o mínimo de publicação. Nenhum número é exibido."
            : "Avanço indisponível agora. Nenhum número foi exibido no lugar."}
        </p>
      </Frame>
    );

  const reading =
    simulated === undefined ? state.reading : { ...state.reading, current: simulated };
  const progress = radarProgress(reading);
  if (!progress)
    return (
      <Frame>
        <p role="status" className="text-sm">
          Meta ainda não definida para esta missão. Nenhum avanço é calculado.
        </p>
      </Frame>
    );
  const stale = isStale(reading.updatedAt, now);
  const updated = new Date(reading.updatedAt).toLocaleDateString("pt-BR");
  const unit = unitLabel(reading.unit, reading.target);

  return (
    <Frame>
      <div className="grid gap-3 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-5">
        <div className="flex items-center gap-2">
          <WhyGame
            unit={unit}
            scienceHref={previewHref && `${previewHref.split("#")[0]}#${gameScienceId}`}
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Game da Felicidade · {STAGE_LABEL[reading.stage]}
            </p>
            {reading.origin === "demonstracao" && (
              <p className="text-xs text-muted-foreground">Demonstração · dados fictícios</p>
            )}
          </div>
        </div>
        <div className="min-w-0 space-y-1.5">
          <p className="flex items-center gap-2 font-serif text-lg leading-tight">
            <Gift aria-hidden className="size-5 shrink-0 text-accent-foreground" />{" "}
            {reading.benefitTitle}
          </p>
          <progress
            value={Math.min(reading.current, reading.target)}
            max={reading.target}
            aria-label={`Avanço coletivo: ${progress.label}`}
            className="block h-2.5 w-full accent-primary"
          />
          <p className="text-sm font-semibold">{progress.label}</p>
          <p className="text-sm text-muted-foreground">
            {radarCommitmentMessage(reading, progress)}
          </p>
          <p className="text-xs text-muted-foreground">
            {reading.group} · {reading.period} ·{" "}
            {stale ? "última leitura conhecida em " : "atualizado em "}
            <time dateTime={reading.updatedAt}>{updated}</time> ·{" "}
            {COMMITMENT_LABEL[reading.commitment]}
          </p>
        </div>
        {previewHref ? (
          <a href={previewHref} className={button + " bg-primary text-primary-foreground"}>
            Ver benefícios desta missão <ArrowRight aria-hidden className="size-4 shrink-0" />
          </a>
        ) : (
          <Link
            to="/vitrine"
            search={{
              etapa: reading.stage,
              missao: reading.missionId,
              ...(from ? { de: from } : {}),
            }}
            hash="vitrine-catalogo"
            className={button + " bg-primary text-primary-foreground"}
          >
            {benefitCount === 1
              ? "Ver o benefício desta missão"
              : `Ver os ${benefitCount} benefícios desta missão`}
            <ArrowRight aria-hidden className="size-4 shrink-0" />
          </Link>
        )}
      </div>
    </Frame>
  );
}
