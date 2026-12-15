import { gameScienceId } from "@/app/game/game-science";
import { ChallengePanel } from "@/app/game/ChallengePanel";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ClipboardCheck, Download, ListChecks } from "lucide-react";
import { InstructionalDialog, LearningPanel } from "@/components/ui/InstructionalDialog";
import {
  actionPlanText,
  demoPlanHash,
  demoPlanKey,
  displayReviewValue,
  parseActionDraft,
  reviewFields,
  type ReviewFields,
} from "./action-transfer";
import { followUpHash, followUpKey, parseFollowUp } from "./follow-up";

const control =
  "inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const input =
  "mt-1 block w-full rounded-xl border border-border bg-background p-3 text-foreground focus-visible:outline-2 focus-visible:outline-primary";

function ActionReview({
  draft,
  evolutionHref,
  previous,
}: {
  draft: NonNullable<ReturnType<typeof parseActionDraft>>;
  evolutionHref: string;
  previous?: ReviewFields;
}) {
  const [fields, setFields] = useState<ReviewFields>(
    previous ?? {
      owner: draft.owner,
      reviewDate: "",
      execution: "",
      outcome: "",
      adjustment: "",
    },
  );
  const [reviewed, setReviewed] = useState<ReviewFields | undefined>(previous);
  const [handoffMessage, setHandoffMessage] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  function openEvolution() {
    if (!reviewed) return;
    try {
      const current = parseFollowUp(window.sessionStorage.getItem(followUpKey));
      const same =
        current &&
        JSON.stringify(current.draft) === JSON.stringify(draft) &&
        JSON.stringify(current.plan) === JSON.stringify(reviewed);
      if (!same)
        window.sessionStorage.setItem(followUpKey, JSON.stringify({ draft, plan: reviewed }));
      window.location.assign(evolutionHref + followUpHash);
    } catch {
      setHandoffMessage(
        "A aba não conseguiu levar a ficha ao Evoluir. A opção de baixar continua disponível.",
      );
    }
  }
  return (
    <>
      <div className="space-y-2 rounded-xl border border-primary/25 bg-primary/5 p-4">
        <p className="text-xs font-semibold text-primary">
          Origem · Criativamente · cenário fictício
        </p>
        <h3 className="break-words font-serif text-xl">{draft.title}</h3>
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">
          {draft.description}
        </p>
        <p className="text-sm">
          <strong>Público</strong> · {draft.audience}
        </p>
        <p className="text-sm">
          <strong>Revisão sugerida</strong> · {draft.timing}
        </p>
      </div>
      <InstructionalDialog
        label="Como acompanhar?"
        title="Da execução ao resultado"
        icon={ListChecks}
      >
        <LearningPanel icon={ClipboardCheck} title="O que a equipe planejou observar">
          <p>{draft.measure}</p>
        </LearningPanel>
        <LearningPanel icon={ListChecks} title="Cuidados antes da revisão">
          <p>{draft.caution}</p>
        </LearningPanel>
      </InstructionalDialog>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!Object.values(fields).every((value) => value.trim())) return;
          setReviewed({ ...fields });
          requestAnimationFrame(() => heading.current?.focus());
        }}
      >
        {reviewFields.map(({ key, label, prompt }) => (
          <label
            key={key}
            className={
              (key === "owner" || key === "reviewDate" ? "" : "sm:col-span-2 ") +
              "block text-sm font-semibold"
            }
          >
            {label}
            <span className="mt-1 block text-sm font-normal text-muted-foreground">{prompt}</span>
            {key === "reviewDate" ? (
              <input
                type="date"
                className={input}
                required
                value={fields[key]}
                onChange={(event) => {
                  setFields({ ...fields, [key]: event.target.value });
                  setReviewed(undefined);
                }}
              />
            ) : (
              <textarea
                className={input}
                rows={key === "owner" ? 1 : 2}
                required
                maxLength={key === "owner" ? 120 : 550}
                value={fields[key]}
                onChange={(event) => {
                  setFields({ ...fields, [key]: event.target.value });
                  setReviewed(undefined);
                }}
              />
            )}
          </label>
        ))}
        <button type="submit" className={control + " justify-self-start sm:col-span-2"}>
          Revisar ficha de ação
        </button>
      </form>
      {reviewed && (
        <section className="space-y-3 rounded-xl border border-primary/40 bg-background p-4">
          <h3 tabIndex={-1} ref={heading} className="scroll-mt-24 font-serif text-xl">
            Ficha demonstrativa revisada
          </h3>
          <p className="relative overflow-hidden rounded-xl bg-primary/5 p-3 text-sm font-semibold">
            Muito bem! Agora a equipe sabe quem acompanha a ação e quando revisá-la.
            <span aria-hidden className="challenge-sparks">
              ✦ · ✧ · ✦
            </span>
          </p>
          <dl className="grid gap-3 sm:grid-cols-2">
            {reviewFields.map(({ key, label }) => (
              <div key={key} className="min-w-0 rounded-lg border border-border bg-card p-3">
                <dt className="text-sm font-semibold">{label}</dt>
                <dd className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                  {displayReviewValue(key, reviewed[key])}
                </dd>
              </div>
            ))}
          </dl>
          <a
            className={control}
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(actionPlanText(draft, reviewed))}`}
            download="vitalos-ficha-de-acao.txt"
          >
            <Download size={16} aria-hidden /> Baixar ficha
          </a>
          <button className={control + " sm:ml-2"} type="button" onClick={openEvolution}>
            Acompanhar no Evoluir <ArrowRight size={16} aria-hidden />
          </button>
          {handoffMessage && (
            <p role="alert" className="text-sm text-primary">
              {handoffMessage}
            </p>
          )}
        </section>
      )}
    </>
  );
}

export function CriativamenteActionPlan({
  returnHref = "/lab#criativamente",
  evolutionHref = "/evolucao",
  standalone = false,
}: {
  returnHref?: string;
  evolutionHref?: string;
  standalone?: boolean;
}) {
  const [incoming, setIncoming] = useState<ReturnType<typeof parseActionDraft> | undefined>();
  const [previous, setPrevious] = useState<ReviewFields>();
  const landmark = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.location.hash !== demoPlanHash) return;
    let draft = null;
    try {
      draft = parseActionDraft(window.sessionStorage.getItem(demoPlanKey));
      const followUp = parseFollowUp(window.sessionStorage.getItem(followUpKey));
      if (draft && followUp && JSON.stringify(draft) === JSON.stringify(followUp.draft)) {
        setPrevious(followUp.plan);
      }
    } catch {
      // A navegação continua possível com o armazenamento bloqueado.
    }
    setIncoming(draft);
    const frame = requestAnimationFrame(() => landmark.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section
      id={demoPlanHash.slice(1)}
      ref={landmark}
      tabIndex={-1}
      aria-label="Plano demonstrativo do Criativamente"
      className={
        incoming === undefined && !standalone
          ? "hidden"
          : "mb-6 space-y-4 rounded-2xl border border-primary/30 border-t-2 bg-card p-5 outline-none sm:p-7"
      }
    >
      <header>
        <span className="text-xs font-semibold uppercase tracking-wider text-primary">
          Agir · Demonstração
        </span>
        <h2 className="mt-1 font-serif text-2xl">Do rascunho ao teste da equipe</h2>
        <p className="mt-2 max-w-prose text-sm text-muted-foreground">
          Defina como a equipe vai testar a intervenção e o que será revisado depois.
        </p>
      </header>
      <ChallengePanel
        stage="transformar"
        scienceHref={standalone ? `?view=vitrine#${gameScienceId}` : undefined}
      />
      {incoming ? (
        <ActionReview draft={incoming} evolutionHref={evolutionHref} previous={previous} />
      ) : (
        <p role="status">O rascunho não está disponível nesta aba.</p>
      )}
      <a
        className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline"
        href={returnHref}
      >
        Voltar ao Criativamente
      </a>
    </section>
  );
}
