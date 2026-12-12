import { useRef, useState } from "react";

import { practices } from "@/app/academia/quick-practices";

export function PracticeBreak() {
  const [practice, select] = useState(practices[0]);
  const { cases } = practice;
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
      <h2 id="practice-title" className="font-serif text-xl">
        {practice.title}
      </h2>
      <p className="text-muted-foreground">
        Sugestão geral, independente de pesquisas. Suas escolhas ficam apenas nesta tela.
      </p>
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
                {choice === item.best ? "Boa escolha. " : "Vale reconsiderar. Tente outra opção. "}
                {item.why}
              </p>
            )}
          </>
        ) : (
          <p>{practice.apply}</p>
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
    </section>
  );
}
