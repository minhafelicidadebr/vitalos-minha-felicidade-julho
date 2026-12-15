import { editionState, editionLabels } from "@/app/academia/quick-practice-policy";
import { practiceReview } from "@/app/academia/quick-practice-review";
import { useRef, useState } from "react";

import { practices, type TransferCase } from "@/app/academia/quick-practices";

export function PracticeBreak() {
  const [practice, select] = useState(practices[0]);
  const { cases } = practice;
  const review = practiceReview(practice.topic);
  const state = review ? editionState(review.id + "@" + review.version) : "invalid";
  const [step, setStep] = useState(0);
  const [completed, finish] = useState<string[]>([]);
  const [choice, choose] = useState<number | null>(null);
  const item = cases[step];
  const scenario = useRef<HTMLDivElement>(null);
  return (
    <section
      aria-labelledby="practice-title"
      className="space-y-3 rounded-2xl border border-primary/30 bg-card p-5 text-sm"
    >
      <p className="font-semibold text-primary">Academia · Prática opcional · 2 min</p>
      <p role="status" className="text-sm text-muted-foreground">
        Temas praticados nesta tela · {completed.length} de {practices.length}
      </p>
      <div role="group" aria-label="Escolha um tema" className="flex flex-wrap gap-2">
        {practices.map((entry) => (
          <button
            key={entry.topic}
            type="button"
            aria-pressed={entry === practice}
            aria-description={completed.includes(entry.topic) ? "Praticado nesta tela" : undefined}
            className="min-h-11 rounded-full border px-3 aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:ring-2"
            onClick={() => {
              if (entry === practice) return;
              select(entry);
              setStep(0);
              choose(null);
            }}
          >
            {entry.topic}
            {completed.includes(entry.topic) && <span aria-hidden> ✓</span>}
          </button>
        ))}
      </div>
      {state !== "approved" && state !== "review" ? (
        <div role="alert">
          <h2 id="practice-title">{practice.topic}</h2>
          <p>{editionLabels[state]} Escolha outro tema.</p>
        </div>
      ) : (
        <>
          <h2 id="practice-title" className="font-serif text-xl">
            {practice.title}
          </h2>
          <p className="text-muted-foreground">
            Sugestão geral, independente de pesquisas. Suas escolhas ficam apenas nesta tela.
          </p>
          <details key={practice.topic} className="rounded-xl border px-3">
            <summary className="cursor-pointer py-3 font-medium focus-visible:ring-2">
              De onde vem esta prática?
            </summary>
            {review ? (
              <div className="space-y-2 pb-3 text-sm">
                <p>
                  Academia VitalOS · Versão {review.version} · {editionLabels[state]}
                </p>
                <p>
                  O tema vem de {review.source.label} ({review.theme}). A Academia criou os cenários
                  fictícios e as alternativas.
                </p>
                {review.related && (
                  <p className="break-words">
                    Leitura de contexto · {review.related.label} · {review.related.url}.{" "}
                    {review.related.limit}
                  </p>
                )}
                <p>{review.limit}</p>
              </div>
            ) : (
              <p>Referência em revisão. Use apenas como exercício fictício.</p>
            )}
          </details>
          <div ref={scenario} tabIndex={-1} aria-live="polite" className="space-y-2">
            {item ? (
              <>
                <fieldset className="grid min-w-0 gap-2">
                  <legend className="mb-2 font-medium">
                    {step + 1} de 2 · {item.question}
                  </legend>
                  {item.choices.map((label, i) => (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={choice === i}
                      className="min-h-11 rounded-xl border px-3 py-2 text-left aria-pressed:border-primary aria-pressed:bg-primary/10 focus-visible:ring-2"
                      onClick={() => choose(i)}
                    >
                      {label}
                    </button>
                  ))}
                </fieldset>
                {choice !== null && (
                  <p>
                    {choice === item.best
                      ? "Boa escolha. "
                      : "Vale reconsiderar. Tente outra opção. "}
                    {item.why}
                  </p>
                )}
              </>
            ) : (
              <>
                <p>{practice.apply}</p>
                <TransferChallenge item={practice.transfer} />
              </>
            )}
          </div>
          <button
            type="button"
            disabled={!!item && choice !== item.best}
            className="min-h-11 font-medium text-primary underline disabled:opacity-50"
            onClick={() => {
              if (step === 1 && choice === item?.best) {
                finish((topics) =>
                  topics.includes(practice.topic) ? topics : [...topics, practice.topic],
                );
              }
              choose(null);
              setStep(item ? step + 1 : 0);
              scenario.current?.focus();
            }}
          >
            {step === 0
              ? "Aplicar em outro cenário"
              : item
                ? "Levar para o meu dia"
                : "Praticar novamente"}
          </button>
        </>
      )}
    </section>
  );
}

function TransferChallenge({ item }: { item: TransferCase }) {
  const [open, start] = useState(false);
  const [assisted, help] = useState(false);
  const [answer, select] = useState<number | null>(null);
  const solved = answer === item.best;
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <div className="space-y-3 rounded-xl bg-muted/50 p-4">
      <h3 ref={heading} tabIndex={-1} className="font-semibold">
        FlorêncIA · Desafio opcional
      </h3>
      <p>
        Este caso fictício da Academia retoma o tema que você acabou de praticar. Suas escolhas
        ficam nesta tela.
      </p>
      {!open ? (
        <button
          type="button"
          className="min-h-11 underline focus-visible:ring-2"
          onClick={() => {
            start(true);
            heading.current?.focus();
          }}
        >
          Testar em uma situação nova
        </button>
      ) : (
        <>
          <fieldset className="grid min-w-0 gap-2">
            <legend className="mb-2 font-medium">{item.question}</legend>
            {item.options.map((label, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={answer === i}
                aria-disabled={solved}
                className="min-h-11 rounded-xl border bg-card px-3 py-2 text-left aria-pressed:border-primary aria-pressed:bg-primary/10 focus-visible:ring-2"
                onClick={() => {
                  if (solved) return;
                  select(i);
                  if (i !== item.best) help(true);
                }}
              >
                {label}
              </button>
            ))}
          </fieldset>
          {!solved && !assisted && (
            <button
              type="button"
              className="min-h-11 underline focus-visible:ring-2"
              onClick={() => {
                help(true);
                heading.current?.focus();
              }}
            >
              Quero uma pista
            </button>
          )}
          {assisted && !solved && (
            <p>
              {answer !== null ? "Tente outra alternativa. " : ""}
              {item.hint}
            </p>
          )}
          {solved && (
            <>
              <p>
                {assisted
                  ? "Você aplicou a ideia com apoio."
                  : "Você aplicou a ideia de primeira neste caso."}{" "}
                {item.why}
              </p>
              <p className="font-medium">{item.observe}</p>
            </>
          )}
        </>
      )}
    </div>
  );
}
