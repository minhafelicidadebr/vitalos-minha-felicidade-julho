import { gameScienceId } from "@/app/game/game-science";
import { ChallengePanel } from "@/app/game/ChallengePanel";
import { useEffect, useRef, useState } from "react";
import { Download, MessagesSquare, ScanSearch, UsersRound } from "lucide-react";
import { InstructionalDialog, LearningPanel } from "@/components/ui/InstructionalDialog";
import {
  decisionLabels,
  executionLabels,
  followUpKey,
  parseFollowUp,
  type FollowUpPlan,
} from "./follow-up";
import {
  hasReviewedFollowUp,
  isReadyToReview,
  listeningFieldLimit,
  listeningHash,
  listeningKey,
  listeningText,
  nextListening,
  restoreListening,
  serializeListening,
  type ListeningPlan,
} from "./next-listening";

const field =
  "mt-1 block w-full rounded-xl border border-border bg-background p-3 font-normal text-foreground focus-visible:outline-2 focus-visible:outline-primary";
const button =
  "inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const prompts = [
  { key: "question", label: "Pergunta para a equipe" },
  { key: "participants", label: "Quem ouvir" },
  { key: "decisionCriterion", label: "Critério para decidir depois da escuta" },
] as const;

function ListeningForm({ context }: { context: Parameters<typeof nextListening>[0] }) {
  const [progress, setProgress] = useState(() => {
    const initial = { draft: nextListening(context), reviewed: false, status: "" };
    try {
      const restored = restoreListening(context, window.sessionStorage.getItem(listeningKey));
      return restored
        ? {
            ...restored,
            status: restored.reviewed
              ? "Ficha revisada retomada nesta aba."
              : "Rascunho retomado nesta aba.",
          }
        : initial;
    } catch {
      return initial;
    }
  });
  const { draft, reviewed, status } = progress;
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const downloadHeading = useRef<HTMLHeadingElement>(null);

  function save(draft: ListeningPlan, reviewed: boolean) {
    const next = { draft, reviewed };
    let status = reviewed
      ? "Ficha revisada e salva nesta aba."
      : "Rascunho salvo nesta aba. Revise antes de baixar.";
    try {
      window.sessionStorage.setItem(listeningKey, serializeListening(context, next));
    } catch {
      status = "O salvamento nesta aba está indisponível. Revise e baixe a ficha antes de sair.";
    }
    setProgress({ ...next, status });
  }

  async function exportPdf() {
    if (!reviewed || exporting) return;
    setExporting(true);
    try {
      const [{ renderNextListeningPdf }, logoResponse] = await Promise.all([
        import("./pdf"),
        fetch("/brand/vitalos/vitalos-logo-horizontal-on-dark.png"),
      ]);
      if (!logoResponse.ok) throw new Error("Marca VitalOS indisponível");
      renderNextListeningPdf(context, draft, new Uint8Array(await logoResponse.arrayBuffer())).save(
        "vitalos-proxima-escuta-demonstracao.pdf",
      );
      setProgress((current) => ({
        ...current,
        status: "PDF da ficha revisada enviado para download.",
      }));
    } catch {
      setProgress((current) => ({
        ...current,
        status: "Não foi possível gerar o PDF. Revise a ficha e tente novamente.",
      }));
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <p className="text-sm font-semibold">Intervenção de origem · {context.draft.title}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <LearningPanel icon={ScanSearch} title="O que a equipe relatou">
          <p>
            {executionLabels[context.review.execution]} · {context.review.executionNote}
          </p>
        </LearningPanel>
        <LearningPanel icon={UsersRound} title="O que a equipe decidiu">
          <p>
            {decisionLabels[context.review.nextDecision]} · {context.review.rationale}
          </p>
        </LearningPanel>
      </div>
      <InstructionalDialog
        label="Como preparar a escuta?"
        title="Perguntas que ajudam a decidir"
        icon={MessagesSquare}
      >
        <LearningPanel icon={ScanSearch} title="Abra espaço para respostas diferentes">
          <p>
            Pergunte em quais situações a medida ajudou ou encontrou uma barreira. Combine quem
            ouvir, inclusive quem teve menos oportunidades de participar.
          </p>
        </LearningPanel>
        <LearningPanel icon={UsersRound} title="Escolha um próximo passo verificável">
          <p>
            Decida que resposta justificaria ajustar, manter ou testar outra medida. Esta ficha é de
            escuta complementar. Os instrumentos oficiais seguem os seus próprios protocolos.
          </p>
        </LearningPanel>
        <LearningPanel icon={MessagesSquare} title="Exemplo de pergunta aberta">
          <p>
            Se o primeiro turno recebeu retorno, pergunte como cada turno soube da decisão e o que
            dificultou o acesso. Use as respostas para revisar o canal ou o horário.
          </p>
        </LearningPanel>
      </InstructionalDialog>
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!isReadyToReview(draft)) {
            setError("Preencha os três campos para revisar a escuta.");
            return;
          }
          save(draft, true);
          setError("");
          requestAnimationFrame(() => downloadHeading.current?.focus());
        }}
      >
        {prompts.map(({ key, label }) => (
          <label key={key} className="block text-sm font-semibold">
            {label}
            <textarea
              className={field}
              required
              maxLength={listeningFieldLimit}
              rows={2}
              value={draft[key]}
              onChange={(event) => {
                save({ ...draft, [key]: event.target.value }, false);
                setError("");
              }}
            />
          </label>
        ))}
        {error && (
          <p role="alert" className="text-sm text-primary">
            {error}
          </p>
        )}
        <button type="submit" className={button + " justify-self-start"}>
          Revisar próxima escuta
        </button>
        <p role="status" className="text-sm text-muted-foreground empty:hidden">
          {status}
        </p>
      </form>
      {reviewed && (
        <section className="space-y-3 rounded-xl border border-primary/40 bg-background p-4">
          <h3 ref={downloadHeading} tabIndex={-1} className="scroll-mt-24 font-serif text-xl">
            Ficha de escuta complementar revisada
          </h3>
          <p className="relative overflow-hidden rounded-xl bg-primary/5 p-3 text-sm font-semibold">
            Sua pergunta está pronta. Ela dá à equipe um ponto concreto para observar no próximo
            ciclo.
            <span aria-hidden className="challenge-sparks">
              ✦ · ✧ · ✦
            </span>
          </p>
          <dl className="grid gap-3">
            {prompts.map(({ key, label }) => (
              <div key={key}>
                <dt className="text-sm font-semibold">{label}</dt>
                <dd className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
                  {draft[key]}
                </dd>
              </div>
            ))}
          </dl>
          <a
            className={button}
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(listeningText(context, draft))}`}
            download="vitalos-proxima-escuta.txt"
          >
            <Download size={16} aria-hidden /> Baixar ficha de escuta
          </a>
          <button type="button" className={button} onClick={exportPdf} disabled={exporting}>
            <Download size={16} aria-hidden />
            {exporting ? "Preparando PDF…" : "Baixar PDF da escuta"}
          </button>
        </section>
      )}
    </>
  );
}

export function CriativamenteListening({
  standalone = false,
  returnHref = "/evolucao#revisao-criativamente",
}: {
  standalone?: boolean;
  returnHref?: string;
}) {
  const [context, setContext] = useState<FollowUpPlan | null | undefined>();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (window.location.hash !== listeningHash) return;
    let incoming = null;
    try {
      incoming = parseFollowUp(window.sessionStorage.getItem(followUpKey));
    } catch {
      /* A leitura da sessão pode estar indisponível. */
    }
    setContext(incoming);
    const frame = requestAnimationFrame(() => heading.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);
  if (!standalone && context === undefined) return null;

  return (
    <section
      id={listeningHash.slice(1)}
      className="space-y-4 rounded-2xl border border-primary/30 border-t-2 bg-card p-5 sm:p-7"
      aria-label="Preparação demonstrativa da próxima escuta"
    >
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Mensurar · Demonstração
        </p>
        <h2 ref={heading} tabIndex={-1} className="mt-1 scroll-mt-24 font-serif text-2xl">
          Prepare a próxima escuta
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Use a devolutiva para escolher o que investigar com a equipe no próximo ciclo.
        </p>
      </header>
      <ChallengePanel
        stage="mensurar"
        scienceHref={standalone ? `?view=vitrine#${gameScienceId}` : undefined}
      />
      {context && hasReviewedFollowUp(context) ? (
        <ListeningForm context={context} />
      ) : (
        <p role="status">Revise uma devolutiva no Evoluir para preparar a escuta nesta aba.</p>
      )}
      <a
        className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline"
        href={returnHref}
      >
        Voltar ao Evoluir
      </a>
    </section>
  );
}
