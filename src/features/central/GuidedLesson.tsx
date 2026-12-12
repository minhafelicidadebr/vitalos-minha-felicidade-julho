import { useRef, useState } from "react";
import type { Lesson } from "@/lib/central/lesson.server";

// Variações didáticas locais, separadas das citações literais do guia.
const transfer = {
  Q1: {
    question:
      "A fábrica mudou de turno e o SST revisou a nova preparação. A equipe já pode distribuir os convites de coleta?",
    choices: ["Sim, a revisão basta", "Ainda é preciso confirmar a liberação da coleta"],
    correct: 1,
    why: "A revisão documenta a preparação. A coleta exige uma autorização própria.",
  },
  Q2: {
    question: "A equipe registrou todas as pausas planejadas. O que o RH pode concluir?",
    choices: [
      "A execução foi registrada e o efeito ainda precisa ser avaliado",
      "A medida já comprovou melhora no bem-estar",
    ],
    correct: 0,
    why: "O registro permite revisar a execução. Para afirmar melhora, faltam evidências de efeito.",
  },
};

export function GuidedLesson({ lesson }: { lesson: Lesson }) {
  const [step, setStep] = useState(0);
  const [choice, choose] = useState<number | null>(null);
  const [support, assist] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const { check } = lesson;
  const next = transfer[lesson.lens];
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
        </>
      ) : (
        <div className="space-y-2">
          <p className="font-semibold">O que levar para o trabalho</p>
          <p>{lesson.role}</p>
          <p>{lesson.handOff}</p>
          <p>{lesson.evidence}</p>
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
