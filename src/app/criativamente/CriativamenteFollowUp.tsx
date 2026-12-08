import { gameScienceId } from "@/app/game/game-science";
import { ChallengePanel } from "@/app/game/ChallengePanel";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, ClipboardCheck, Download, ScanSearch, Waypoints } from "lucide-react";
import { listeningHash } from "./next-listening";
import { InstructionalDialog, LearningPanel } from "@/components/ui/InstructionalDialog";
import { displayReviewValue } from "./action-transfer";
import {
  decisionLabels,
  executionLabels,
  followUpHash,
  followUpKey,
  followUpSummary,
  parseFollowUp,
  type FollowUpPlan,
  type FollowUpReview,
} from "./follow-up";

const button =
  "inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const input =
  "mt-1 block w-full rounded-xl border border-border bg-background p-3 font-normal text-foreground focus-visible:outline-2 focus-visible:outline-primary";

function FollowUpReviewForm({
  context,
  listeningHref,
}: {
  context: FollowUpPlan;
  listeningHref: string;
}) {
  const [review, setReview] = useState<FollowUpReview>(
    () =>
      context.review ?? {
        execution: "pending",
        executionNote: "",
        observed: "",
        nextDecision: "adjust",
        rationale: "",
      },
  );
  const [saved, setSaved] = useState(context.review);
  const [message, setMessage] = useState("");
  const summaryHeading = useRef<HTMLHeadingElement>(null);

  function openListening() {
    if (!saved) return;
    try {
      window.sessionStorage.setItem(followUpKey, JSON.stringify({ ...context, review: saved }));
      window.location.assign(listeningHref + listeningHash);
    } catch {
      setMessage(
        "A sessão não permitiu levar a devolutiva à próxima escuta. Você ainda pode baixá-la.",
      );
    }
  }

  function update(patch: Partial<FollowUpReview>) {
    setReview({ ...review, ...patch });
    setSaved(undefined);
    setMessage("");
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const json = JSON.stringify({ ...context, review });
    const validated = parseFollowUp(json);
    if (!validated?.review) {
      setMessage("Complete o relato de execução e a justificativa da decisão antes de revisar.");
      return;
    }
    try {
      window.sessionStorage.setItem(followUpKey, json);
      setMessage("Devolutiva pronta. Esta versão fica disponível nesta aba.");
    } catch {
      setMessage("Devolutiva pronta para baixar. Esta aba não conseguiu guardar a revisão.");
    }
    setSaved(validated.review);
    requestAnimationFrame(() => summaryHeading.current?.focus());
  }

  return (
    <>
      <div className="space-y-2 rounded-xl border border-primary/25 bg-primary/5 p-4">
        <p className="text-xs font-semibold text-primary">Origem · Ficha demonstrativa do Agir</p>
        <h3 className="break-words font-serif text-xl">{context.draft.title}</h3>
        <p className="break-words text-sm text-muted-foreground">{context.draft.description}</p>
        <p className="text-sm">
          Revisão prevista em {displayReviewValue("reviewDate", context.plan.reviewDate)}
        </p>
      </div>
      <InstructionalDialog
        label="Como interpretar a devolutiva?"
        title="O que o teste permite concluir?"
        icon={ScanSearch}
      >
        <LearningPanel icon={ClipboardCheck} title="Execução">
          <p>Confira se a medida saiu do papel e quais partes do combinado ocorreram.</p>
        </LearningPanel>
        <LearningPanel icon={ScanSearch} title="Observação">
          <p>
            Descreva o que a equipe identificou e como soube disso. Exemplo: na conversa de revisão,
            a equipe indicou onde pode enviar uma sugestão.
          </p>
        </LearningPanel>
        <LearningPanel icon={Waypoints} title="Próxima decisão">
          <p>
            Use as condições acordadas para manter, ajustar ou encerrar o teste. Uma observação
            isolada fica registrada como relato.
          </p>
        </LearningPanel>
      </InstructionalDialog>
      <form className="space-y-4" onSubmit={save}>
        <label className="block text-sm font-semibold">
          Estado da execução
          <select
            className={input}
            value={review.execution}
            onChange={(event) => {
              const execution = event.target.value as FollowUpReview["execution"];
              update({ execution, observed: execution === "pending" ? "" : review.observed });
            }}
          >
            {Object.entries(executionLabels).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <LearningPanel icon={ClipboardCheck} title="O combinado para execução">
          <p>{context.plan.execution}</p>
        </LearningPanel>
        <label className="block text-sm font-semibold">
          O que foi feito ou o que impediu a execução?
          <textarea
            className={input}
            value={review.executionNote}
            maxLength={550}
            rows={3}
            required
            onChange={(event) => update({ executionNote: event.target.value })}
          />
        </label>
        <LearningPanel icon={ScanSearch} title="O combinado para observação">
          <p>{context.plan.outcome}</p>
        </LearningPanel>
        {review.execution === "pending" ? (
          <p className="text-sm text-muted-foreground">
            Registre a barreira de execução. A observação de resultado fica para depois do teste.
          </p>
        ) : (
          <label className="block text-sm font-semibold">
            O que foi observado e como? <span className="font-normal">(opcional)</span>
            <textarea
              className={input}
              value={review.observed}
              maxLength={550}
              rows={3}
              onChange={(event) => update({ observed: event.target.value })}
            />
          </label>
        )}
        <LearningPanel icon={Waypoints} title="O critério combinado para ajustar">
          <p>{context.plan.adjustment}</p>
        </LearningPanel>
        <label className="block text-sm font-semibold">
          Próxima decisão
          <select
            className={input}
            value={review.nextDecision}
            onChange={(event) =>
              update({ nextDecision: event.target.value as FollowUpReview["nextDecision"] })
            }
          >
            {Object.entries(decisionLabels).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Por que a equipe tomou essa decisão?
          <textarea
            className={input}
            value={review.rationale}
            maxLength={550}
            rows={3}
            required
            onChange={(event) => update({ rationale: event.target.value })}
          />
        </label>
        <button className={button} type="submit">
          Revisar devolutiva
        </button>
      </form>
      <p className="text-sm font-semibold text-primary" role="status">
        {message}
      </p>
      {saved && (
        <section className="space-y-3 rounded-xl border border-primary/40 bg-background p-4">
          <h3 ref={summaryHeading} tabIndex={-1} className="scroll-mt-24 font-serif text-xl">
            Devolutiva demonstrativa revisada
          </h3>
          <p className="relative overflow-hidden rounded-xl bg-primary/5 p-3 text-sm font-semibold">
            Você registrou o que aconteceu. Use essa observação para orientar a próxima escuta.
            <span aria-hidden className="challenge-sparks">
              ✦ · ✧ · ✦
            </span>
          </p>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-semibold">Execução relatada</dt>
              <dd className="break-words text-sm">
                {executionLabels[saved.execution]} · {saved.executionNote}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold">Observação relatada</dt>
              <dd className="break-words text-sm">
                {saved.observed.trim() || "Ainda não observado."}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold">Próxima decisão</dt>
              <dd className="break-words text-sm">
                {decisionLabels[saved.nextDecision]} · {saved.rationale}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold">Avaliação de efeito</dt>
              <dd className="text-sm">Não avaliado.</dd>
            </div>
          </dl>
          <a
            className={button}
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(followUpSummary(context, saved))}`}
            download="vitalos-devolutiva-demonstrativa.txt"
          >
            <Download size={16} aria-hidden /> Baixar devolutiva
          </a>
          <button type="button" className={button + " ml-0 sm:ml-2"} onClick={openListening}>
            Preparar próxima escuta <ArrowRight size={16} aria-hidden />
          </button>
        </section>
      )}
    </>
  );
}

export function CriativamenteFollowUp({
  standalone = false,
  returnHref = "/plano-acao#plano-criativamente",
  listeningHref = "/onda",
}: {
  standalone?: boolean;
  returnHref?: string;
  listeningHref?: string;
}) {
  const [context, setContext] = useState<FollowUpPlan | null | undefined>();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (window.location.hash !== followUpHash) return;
    let incoming = null;
    try {
      incoming = parseFollowUp(window.sessionStorage.getItem(followUpKey));
    } catch {
      /* A aba pode restringir o armazenamento. */
    }
    setContext(incoming);
    const frame = requestAnimationFrame(() => heading.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);

  if (context === undefined && !standalone) return null;
  return (
    <section
      id={followUpHash.slice(1)}
      className="mb-6 space-y-4 rounded-2xl border border-primary/30 border-t-2 bg-card p-5 sm:p-7"
      aria-label="Devolutiva demonstrativa do Criativamente"
    >
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Evoluir · Demonstração
        </p>
        <h2 ref={heading} tabIndex={-1} className="mt-1 scroll-mt-24 font-serif text-2xl">
          O que a equipe aprendeu com o teste?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Revise o que aconteceu e combine o próximo passo.
        </p>
      </header>
      <ChallengePanel
        stage="evoluir"
        scienceHref={standalone ? `?view=vitrine#${gameScienceId}` : undefined}
      />
      {context ? (
        <FollowUpReviewForm context={context} listeningHref={listeningHref} />
      ) : (
        <p role="status">
          Abra uma ficha revisada no Agir para começar o acompanhamento nesta aba.
        </p>
      )}
      <a
        className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline"
        href={returnHref}
      >
        Voltar ao Agir
      </a>
    </section>
  );
}
