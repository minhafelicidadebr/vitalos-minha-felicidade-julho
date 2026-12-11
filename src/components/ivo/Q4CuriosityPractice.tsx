import { useId, useRef, useState } from "react";
import { Compass, MessageCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  q4CollectiveHandoverExample,
  q4CuriosityPractice,
  q4CuriosityUnit,
} from "@/domain/ivo/q4-curiosity-practice";

type Choice = (typeof q4CuriosityUnit.options)[number]["id"];
const example = q4CollectiveHandoverExample;
const exampleFields = [
  ["Onde aplicar", example.scope],
  ["Quem facilita", example.owner],
  ["O que fazer", example.action],
  ["Como acompanhar", example.indicator],
  ["Evidência esperada", example.evidence],
  ["Prazo", example.deadline],
  ["Quando revisar", example.review],
] as const;

export function Q4CuriosityPractice() {
  const id = useId();
  const firstChoice = useRef<HTMLInputElement>(null);
  const [choice, setChoice] = useState<Choice>();
  const [reviewed, setReviewed] = useState<Choice>();
  const feedback = q4CuriosityUnit.options.find((option) => option.id === reviewed);

  function restart() {
    setChoice(undefined);
    setReviewed(undefined);
    firstChoice.current?.focus();
  }

  return (
    <section
      aria-labelledby={id + "-title"}
      className="space-y-5 rounded-2xl border border-border bg-card p-4 text-card-foreground sm:p-6"
    >
      <header className="space-y-2">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Compass aria-hidden="true" className="size-4 shrink-0" />
          {q4CuriosityUnit.editorialStatus}
        </p>
        <h2 id={id + "-title"} className="font-serif text-2xl">
          Curiosidade na passagem de turno
        </h2>
        <p>{q4CuriosityUnit.objective}</p>
        <p className="text-sm text-muted-foreground">
          Atividade voluntária. Sua escolha fica nesta página e é apagada ao recarregar.
        </p>
      </header>

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          setReviewed(choice);
        }}
      >
        <p className="rounded-xl bg-muted/60 p-3 text-sm">{q4CuriosityUnit.scenario}</p>
        <fieldset className="min-w-0 space-y-2">
          <legend className="mb-2 font-medium">Como você abriria essa conversa?</legend>
          {q4CuriosityUnit.options.map((option, index) => (
            <label
              key={option.id}
              className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-border p-3 text-sm has-[:checked]:border-primary has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring"
            >
              <input
                ref={index === 0 ? firstChoice : undefined}
                className="mt-0.5 shrink-0 accent-primary"
                type="radio"
                name={id}
                value={option.id}
                checked={choice === option.id}
                onChange={() => {
                  setChoice(option.id);
                  setReviewed(undefined);
                }}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </fieldset>
        <Button type="submit" className="min-h-11" disabled={!choice || choice === reviewed}>
          Ver feedback
        </Button>
        <div role="status" aria-atomic="true">
          {feedback && <p className="rounded-xl border border-border p-3">{feedback.feedback}</p>}
        </div>
        {reviewed === "open" && (
          <section
            aria-labelledby={id + "-practice"}
            className="space-y-3 rounded-xl bg-muted/60 p-4"
          >
            <h3 id={id + "-practice"} className="flex items-center gap-2 font-semibold">
              <MessageCircle aria-hidden="true" className="size-4 shrink-0" />
              Experimente no próximo turno
            </h3>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              {q4CuriosityPractice.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="text-sm">
              Se o ritmo do trabalho impedir a escuta, proponha um momento de passagem acordado com
              a equipe.
            </p>
            <details className="rounded-xl border border-border bg-card p-3">
              <summary className="flex min-h-11 cursor-pointer items-center gap-2 rounded font-medium focus-visible:outline-2 focus-visible:outline-ring">
                <span aria-hidden="true">▸</span> Ver exemplo de acordo da equipe
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">
                Exemplo fictício · Origem: prática Q4 de curiosidade · Versão {example.version}
              </p>
              <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                {exampleFields.map(([label, value]) => (
                  <div key={label} className="min-w-0 rounded-lg bg-muted/60 p-3 text-sm">
                    <dt className="font-medium">{label}</dt>
                    <dd className="mt-1">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-sm">
                Na revisão, use a contagem para conferir a execução. Pergunte o que facilitou a
                escuta. Para avaliar se a passagem melhorou, seria preciso observar um resultado
                separado, como a redução de pendências sem próximo passo definido.
              </p>
            </details>
          </section>
        )}
        {feedback && (
          <Button type="button" variant="outline" className="min-h-11" onClick={restart}>
            <RotateCcw aria-hidden="true" className="size-4" />
            Recomeçar prática
          </Button>
        )}
      </form>
      <p className="text-sm text-muted-foreground">
        Cenário fictício de autoria VitalOS. Unidade {q4CuriosityUnit.version} · prática{" "}
        {q4CuriosityPractice.version}.
      </p>
    </section>
  );
}
