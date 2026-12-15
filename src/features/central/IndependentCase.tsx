import { useState } from "react";

// A primeira tentativa é preservada separadamente do acerto depois da pista.
export type PracticeCase = {
  question: string;
  choices: readonly string[];
  correct: number;
  why: string;
} & ({ hint: string; hints?: never } | { hints: readonly [string, string, string]; hint?: never });

export function IndependentCase({
  exercise,
  topic,
  revisit,
}: {
  exercise: PracticeCase;
  topic: string;
  revisit?: string;
}) {
  const [attempts, setAttempts] = useState<number[]>([]);
  const solved = attempts.at(-1) === exercise.correct;
  const usedHint = attempts.length > 0 && attempts[0] !== exercise.correct;
  const last = attempts.at(-1);
  return (
    <section className="rounded-xl border bg-background p-4 space-y-3">
      <p className="text-xs font-semibold text-muted-foreground">
        Desafio opcional · Caso fictício · {topic}
      </p>
      <fieldset className="grid min-w-0 gap-2">
        <legend className="mb-2 font-semibold">Como você decidiria? {exercise.question}</legend>
        {exercise.choices.map((label, i) => (
          <button
            type="button"
            key={label}
            aria-pressed={last === i}
            aria-disabled={solved || attempts.includes(i)}
            className="min-h-11 rounded-lg border p-3 text-left focus-visible:ring-2 aria-pressed:border-primary aria-pressed:bg-primary/10 aria-disabled:cursor-default aria-disabled:text-muted-foreground"
            onClick={() =>
              setAttempts((prev) =>
                prev.includes(i) || prev.includes(exercise.correct) ? prev : [...prev, i],
              )
            }
          >
            {label}
          </button>
        ))}
      </fieldset>
      <div role="status" aria-atomic="true" className="space-y-2">
        {solved ? (
          <>
            <p className="font-semibold">
              {usedHint
                ? "Você resolveu o caso após revisar a pista."
                : "Você resolveu o caso na primeira tentativa."}
            </p>
            <p>{exercise.why}</p>
            {revisit ? (
              <p>
                <strong>Evoluir</strong> · {revisit}
              </p>
            ) : (
              <p>Para praticar na equipe, explique qual evidência mudaria sua decisão.</p>
            )}
          </>
        ) : usedHint ? (
          <p>
            {exercise.hints && last !== undefined
              ? "Tente outra opção. " + exercise.hints[last]
              : attempts.length === 1
                ? "Tente outra opção. " + exercise.hint
                : "Revise o critério. " + exercise.why}
          </p>
        ) : null}
      </div>
      <p className="text-xs text-muted-foreground">Prática local · sem nota ou certificação</p>
    </section>
  );
}
