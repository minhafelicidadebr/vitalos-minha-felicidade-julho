import { useRef, useState } from "react";
import type { Practice } from "./practices";
export function PracticePair({ lesson }: { lesson: Practice }) {
  return <Steps key={lesson.scenario} lesson={lesson} />;
}
function Steps({ lesson }: { lesson: Practice }) {
  const [transfer, setTransfer] = useState(false);
  const prompt = useRef<HTMLParagraphElement>(null);
  const exercise = transfer ? lesson.transfer : lesson;
  const [choice, setChoice] = useState<number | null>(null);
  return (
    <fieldset className="min-w-0 rounded-lg border border-border bg-muted/30 p-3">
      <legend className="px-1 font-semibold">
        {transfer ? "2 de 2 · Novo caso fictício" : "1 de 2 · Pratique com um caso fictício"}
      </legend>
      <p ref={prompt} tabIndex={-1}>
        {exercise.scenario}
      </p>
      {exercise.options.map(([label], index) => (
        <button
          key={label}
          type="button"
          aria-pressed={choice === index}
          onClick={() => setChoice(index)}
          className="mt-2 min-h-11 w-full rounded-md border border-border bg-background p-2 text-left focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:font-semibold"
        >
          {label}
        </button>
      ))}
      <p role="status" className="mt-2">
        {choice !== null && (
          <>
            {exercise.options[choice]?.[1]}{" "}
            {choice !== exercise.correct ? (
              <strong>Pista · {exercise.hint} Tente outra opção.</strong>
            ) : (
              transfer && (
                <strong>Prática concluída. Como você explicaria essa decisão a um colega?</strong>
              )
            )}
          </>
        )}
      </p>
      {choice === exercise.correct && (
        <button
          type="button"
          className="mt-3 min-h-11 rounded-md bg-primary px-3 font-medium text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => {
            setChoice(null);
            setTransfer(!transfer);
            requestAnimationFrame(() => prompt.current?.focus());
          }}
        >
          {transfer ? "Refazer a prática" : "Aplicar em outro caso"}
        </button>
      )}
    </fieldset>
  );
}
