import { DecisionLabIntro } from "./DecisionLabIntro";
import { useId, useRef, useState } from "react";
import { ArrowRight, ClipboardCheck, Compass, Search } from "lucide-react";

const questions = [
  {
    label: "Execução", Icon: ClipboardCheck,
    question: "O que pode entrar como ação executada?",
    options: ["A liderança publicou as duas devolutivas combinadas.", "A equipe passou a confiar mais na liderança."],
    expected: 0,
    feedback: "As duas publicações têm registro. A confiança não foi medida neste caso.",
  },
  {
    label: "Aprendizagem", Icon: Search,
    question: "Que aprendizagem está sustentada pelo relato da equipe?",
    options: ["O canal escolhido funciona igualmente bem para todas as pessoas.", "Parte da equipe teve dificuldade de encontrar as devolutivas no canal."],
    expected: 1,
    feedback: "A dificuldade relatada ajuda a ajustar o formato. O relato não representa automaticamente toda a equipe.",
  },
  {
    label: "Avaliação", Icon: Compass,
    question: "O que podemos dizer sobre o efeito no bem-estar?",
    options: ["Já é possível afirmar melhora porque a ação foi registrada.", "O efeito ainda não foi avaliado. É preciso definir e acompanhar uma medida adequada."],
    expected: 1,
    feedback: "O registro mostra que a ação aconteceu. Avaliar efeito exige dados e um desenho adequados à pergunta.",
  },
] as const;

const nextActions = [
  { id: "manter", label: "Manter", detail: "Manter as devolutivas e acompanhar se todos conseguem encontrá-las." },
  { id: "ajustar", label: "Ajustar", detail: "Mudar o local ou o formato da devolutiva e verificar se ficou mais fácil encontrá-la." },
  { id: "encerrar", label: "Encerrar", detail: "Encerrar a rotina atual, explicar a decisão e combinar uma alternativa para dar retorno." },
] as const;

const buttonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

export function Q5SynthesisCase({ onComplete }: { onComplete?: () => void }) {
  const id = useId();
  const title = useRef<HTMLHeadingElement>(null);
  const [answers, setAnswers] = useState<Array<number | null>>([null, null, null]);
  const [checked, setChecked] = useState(false);
  const [selected, setSelected] = useState("");
  const [closed, setClosed] = useState(false);
  const complete = answers.every((answer, index) => answer === questions[index].expected);
  const next = nextActions.find((item) => item.id === selected);

  function check() {
    setChecked(true);
    title.current?.focus();
  }

  return (
    <section aria-labelledby={id + "-title"} className="min-w-0 rounded-3xl border border-primary/25 bg-card shadow-sm">
      <header className="rounded-t-3xl bg-gradient-to-br from-primary/15 via-primary/5 to-card p-4 sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-widest">Q5 · Consolidar · Caso fictício</p>
        <h2 id={id + "-title"} className="mt-2 font-serif text-2xl sm:text-4xl">O que levamos para o próximo ciclo?</h2>
        <DecisionLabIntro lens="q5" />
      </header>
      <div className="space-y-4 p-4 sm:p-7">
        <h3 ref={title} tabIndex={-1} className="font-serif text-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{checked ? (complete ? "A classificação está pronta" : "Revise a classificação") : "Separe os três tipos de evidência"}</h3>
        <div className="grid gap-3 lg:grid-cols-3">
          {questions.map(({ label, Icon, question, options, expected, feedback }, index) => (
            <fieldset key={label} className="min-w-0 rounded-xl border border-border px-3 pb-3 pt-1">
              <legend className="px-1 text-sm font-semibold"><span className="inline-flex items-center gap-2"><Icon aria-hidden="true" className="size-4 text-primary" />{label}</span></legend>
              <p className="mb-2 text-sm font-medium">{question}</p>
              {options.map((option, optionIndex) => (
                <label key={option} className="flex min-h-11 cursor-pointer items-start gap-2 rounded-lg p-2 text-sm has-[:checked]:bg-primary/10 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary">
                  <input type="radio" name={id + "-" + index} checked={answers[index] === optionIndex} className="mt-1 shrink-0 accent-primary" onChange={() => { setAnswers((current) => current.map((answer, position) => position === index ? optionIndex : answer)); setChecked(false); setClosed(false); }} />
                  <span>{option}</span>
                </label>
              ))}
              {checked && <p className="mt-2 rounded-lg bg-primary/5 p-2 text-sm"><strong>{answers[index] === expected ? "Bem classificado. " : "Reconsidere. "}</strong>{feedback}</p>}
            </fieldset>
          ))}
        </div>
        <button type="button" className={buttonClass} disabled={answers.some((answer) => answer === null)} onClick={check}>Conferir classificação <ArrowRight aria-hidden="true" className="size-4" /></button>
        {checked && complete && (
          <fieldset className="space-y-2 rounded-xl border border-primary/30 p-3">
            <legend className="px-1 text-sm font-semibold">Que proposta você leva para a próxima conversa?</legend>
            {nextActions.map((action) => <label key={action.id} className="flex min-h-11 cursor-pointer gap-2 rounded-lg p-2 text-sm has-[:checked]:bg-primary/10 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary"><input type="radio" name={id + "-next"} value={action.id} checked={selected === action.id} className="mt-1 shrink-0 accent-primary" onChange={() => { setSelected(action.id); setClosed(false); }} /><span><strong>{action.label}.</strong> {action.detail}</span></label>)}
            <button type="button" className={buttonClass} disabled={!next} onClick={() => { setClosed(true); onComplete?.(); }}>Montar síntese do ciclo</button>
          </fieldset>
        )}
        {closed && next && (
          <div role="status" className="space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm">
            <h3 className="font-serif text-xl">Síntese para revisão</h3>
            <p><strong>Executado:</strong> duas devolutivas publicadas.</p>
            <p><strong>Aprendido:</strong> parte da equipe teve dificuldade de encontrá-las.</p>
            <p><strong>Efeito:</strong> ainda não avaliado.</p>
            <p><strong>Proposta:</strong> {next.detail}</p>
            <p><strong>Quem revisa:</strong> liderança e RH com a equipe na próxima conversa combinada.</p>
          </div>
        )}
        <p className="text-xs text-muted-foreground">Exercício de síntese. A proposta fica nesta visita.</p>
      </div>
    </section>
  );
}



