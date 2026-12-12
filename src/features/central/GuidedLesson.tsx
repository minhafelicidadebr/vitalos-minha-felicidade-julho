import { useRef, useState } from "react";
import type { Lesson } from "@/lib/central/lesson.server";

export function GuidedLesson({ lesson }: { lesson: Lesson }) {
  const [step, setStep] = useState(0);
  const [choice, choose] = useState<number | null>(null);
  const [support, assist] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const { check } = lesson;
  const next = lesson.transfer;
  const options =
    step === 0
      ? check.options.map((o) => ({
          label: o.label,
          feedback: o.feedback,
          correct: o.id === check.correctOptionId,
        }))
      : next.choices.map((label, i) => ({
          label,
          feedback: next.why,
          correct: i === next.correct,
        }));
  const answer = choice === null ? null : options[choice];
  function go(to: number) {
    if (to === 0) assist(false);
    choose(null);
    setStep(to);
    root.current?.focus();
  }
  return (
    <div ref={root} tabIndex={-1} className="space-y-3">
      <p className="text-xs font-medium text-muted-foreground">
        {lesson.source} · v{lesson.version} · {lesson.lens} · {lesson.check.id}
      </p>
      <p>Exercício opcional. A escolha fica nesta tela e não altera seu ciclo.</p>
      {step < 2 ? (
        <>
          <p className="font-semibold text-primary">
            {step === 0 ? lesson.example : "Aplicação em outro cenário · exemplo fictício"}
          </p>
          {step === 1 && support && (
            <p className="rounded-lg border p-3">Pista do guia · {lesson.evidence}</p>
          )}
          <fieldset className="grid min-w-0 gap-2">
            <legend className="mb-2 font-semibold">
              {step === 0 ? check.question : next.question}
            </legend>
            {options.map((o, i) => (
              <button
                type="button"
                key={o.label}
                aria-pressed={choice === i}
                className="min-h-11 rounded-lg border bg-background p-3 text-left aria-pressed:border-primary aria-pressed:bg-primary/10 focus-visible:ring-2"
                onClick={() => {
                  choose(i);
                  if (!o.correct) assist(true);
                }}
              >
                {o.label}
              </button>
            ))}
          </fieldset>
          <div role="status" aria-atomic="true">
            {answer && (
              <>
                <p>{answer.feedback}</p>
                {!answer.correct && (
                  <p className="border-l-2 border-primary pl-3">
                    Antes de tentar outra vez, confira a condição do seu perfil. {lesson.limit}
                  </p>
                )}
              </>
            )}
          </div>
        </>
      ) : (
        <div className="space-y-2">
          <p className="font-semibold">O que levar para o trabalho</p>
          <p>{lesson.role}</p>
          <p>{lesson.handOff}</p>
          <p>{lesson.evidence}</p>
          <IndependentCase key={lesson.exerciseVersion} lesson={lesson} />
          {support && (
            <p>
              Para revisar, tente explicar a uma pessoa da equipe o que ainda precisa ser
              confirmado.
            </p>
          )}
        </div>
      )}
      {(step === 2 || answer?.correct) && (
        <button
          type="button"
          className="min-h-11 rounded-lg bg-primary px-4 text-primary-foreground focus-visible:ring-2"
          onClick={() => go((step + 1) % 3)}
        >
          {["Testar em outro cenário", "Ver aplicação no meu papel", "Recomeçar"][step]}
        </button>
      )}
    </div>
  );
}

// A primeira tentativa é preservada separadamente do acerto depois da pista.
function IndependentCase({ lesson }: { lesson: Lesson }) {
  const exercise = lesson.transfer.independent;
  const [attempts, setAttempts] = useState<number[]>([]);
  const solved = attempts.at(-1) === exercise.correct;
  const usedHint = attempts.length > 0 && attempts[0] !== exercise.correct;
  const last = attempts.at(-1);
  return (
    <section className="rounded-xl border bg-background p-4 space-y-3">
      <p className="text-xs font-semibold text-muted-foreground">
        Desafio opcional · Caso fictício · {lesson.lens}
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
            <p>Para praticar na equipe, explique qual evidência mudaria sua decisão.</p>
          </>
        ) : usedHint ? (
          <p>
            {attempts.length === 1
              ? "Tente outra opção. " + exercise.hint
              : "Revise o critério. " + exercise.why}
          </p>
        ) : null}
      </div>
      <p className="text-xs text-muted-foreground">Prática local · sem nota ou certificação</p>
    </section>
  );
}
