import { IndependentCase } from "./IndependentCase";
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
          <IndependentCase
            key={lesson.exerciseVersion}
            exercise={lesson.transfer.independent}
            topic={lesson.lens}
          />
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
