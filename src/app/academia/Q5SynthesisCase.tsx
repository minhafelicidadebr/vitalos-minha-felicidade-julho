import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, BookOpen, ClipboardCheck, Compass, Search } from "lucide-react";
import { PrivatePracticeCase, type PracticeCase } from "../../components/ivo/PrivatePracticeCase";

const nextCycleTransfer: PracticeCase = {
  recall: "Antes de abrir o caso, lembre quais informações ajudam a diferenciar uma mudança observada de um efeito avaliado.",
  situation: "Em outra equipe fictícia, a operação reorganizou a passagem de turno. Na semana seguinte, o registro mostrou menos pedidos urgentes. Na mesma semana, o volume de pedidos também caiu.",
  question: "O que cabe registrar na síntese do ciclo?",
  options: [
    {
      label: "A passagem de turno foi reorganizada e houve menos pedidos urgentes no período observado.",
      feedback: "Isso separa a ação registrada da mudança observada. Para avaliar o efeito, acompanhe períodos comparáveis, o volume de trabalho e o relato da equipe.",
    },
    {
      label: "A reorganização da passagem de turno reduziu os pedidos urgentes.",
      feedback: "A síntese pode registrar a queda observada. A mudança de volume também pode ter contribuído. Preserve essa informação e combine nova observação antes de atribuir a queda à intervenção.",
    },
  ],
};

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
  { id: "manter", label: "Manter", detail: "Manter as devolutivas e acompanhar se todos conseguem encontrá-las.", observe: "Peça à equipe para mostrar onde encontra a próxima atualização e anote as dificuldades relatadas." },
  { id: "ajustar", label: "Ajustar", detail: "Mudar o local ou o formato da devolutiva e verificar se ficou mais fácil encontrá-la.", observe: "Confira se a equipe encontra a devolutiva no novo local e se sabe onde acompanhar a próxima." },
  { id: "encerrar", label: "Encerrar", detail: "Encerrar a rotina atual, explicar a decisão e combinar uma alternativa para dar retorno.", observe: "Confirme se a alternativa foi comunicada e se a equipe sabe para onde encaminhar dúvidas." },
] as const;

const reviewPoints = ["Após a próxima devolutiva", "Na próxima reunião de acompanhamento"];

const buttonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

export type Q5PracticeFollowUp = {
  proposal: string;
  reviewPoint: string;
  observation: string;
};

export function Q5SynthesisCase({ onComplete, onNextCycle }: {
  onComplete?: () => void;
  onNextCycle?: (followUp: Q5PracticeFollowUp) => void;
}) {
  const id = useId();
  const title = useRef<HTMLHeadingElement>(null);
  const summaryTitle = useRef<HTMLHeadingElement>(null);
  const [answers, setAnswers] = useState<Array<number | null>>([null, null, null]);
  const [checked, setChecked] = useState(false);
  const [selected, setSelected] = useState("");
  const [reviewPoint, setReviewPoint] = useState("");
  const [closed, setClosed] = useState(false);
  const complete = answers.every((answer, index) => answer === questions[index].expected);
  const next = nextActions.find((item) => item.id === selected);

  useEffect(() => {
    if (closed) summaryTitle.current?.focus();
  }, [closed]);

  function check() {
    setChecked(true);
    title.current?.focus();
  }

  return (
    <section aria-labelledby={id + "-title"} className="min-w-0 rounded-3xl border border-primary/25 bg-card shadow-sm">
      <header className="rounded-t-3xl bg-gradient-to-br from-primary/15 via-primary/5 to-card p-4 sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-widest">Q5 · Consolidar · Caso fictício</p>
        <h2 id={id + "-title"} className="mt-2 font-serif text-2xl sm:text-4xl">O que levamos para o próximo ciclo?</h2>
      </header>
      <div className="space-y-4 p-4 sm:p-7">
        <details className="rounded-xl border border-border bg-background text-sm">
          <summary className="min-h-11 cursor-pointer rounded-xl px-4 py-3 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
            <BookOpen aria-hidden="true" className="mr-2 inline size-4 text-primary" />
            Como o VitalOS organiza as evidências do Q5
          </summary>
          <div className="space-y-2 px-4 pb-4 text-muted-foreground">
            <p>Use os registros para descrever o que aconteceu e os relatos para apontar o que merece revisão. Para avaliar efeito, defina o que medir, quando medir e como interpretar a mudança.</p>
            <a href="https://vitalos.com.br/guia-empresarial?etapa=Q5" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-primary underline">Consultar o Q5 no Guia Empresarial (acesso protegido)</a>
          </div>
        </details>
        <h3 ref={title} tabIndex={-1} className="font-serif text-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{checked ? (complete ? "A classificação está pronta" : "Revise a classificação") : "Separe os três tipos de evidência"}</h3>
        <div className="grid gap-3 lg:grid-cols-3">
          {questions.map(({ label, Icon, question, options, expected, feedback }, index) => (
            <fieldset key={label} className="min-w-0 rounded-xl border border-border px-3 pb-3 pt-1">
              <legend className="px-1 text-sm font-semibold"><span className="inline-flex items-center gap-2"><Icon aria-hidden="true" className="size-4 text-primary" />{label}</span><span className="mt-1 block font-medium">{question}</span></legend>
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
            {next && <p className="rounded-lg bg-muted/30 p-3 text-sm"><strong>O que observar:</strong> {next.observe}</p>}
            <label className="block max-w-sm text-sm font-medium">
              Quando revisar a proposta?
              <select value={reviewPoint} onChange={(event) => { setReviewPoint(event.target.value); setClosed(false); }} className="mt-1 block min-h-11 w-full rounded-xl border border-border bg-background px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                <option value="">Escolha um momento</option>
                {reviewPoints.map((point) => <option key={point}>{point}</option>)}
              </select>
            </label>
            <button type="button" className={buttonClass} disabled={!next || !reviewPoint} onClick={() => { setClosed(true); onComplete?.(); }}>Montar síntese do ciclo</button>
          </fieldset>
        )}
        {closed && next && (
          <div className="space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm">
            <h3 ref={summaryTitle} tabIndex={-1} className="font-serif text-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">Síntese para revisão</h3>
            <p><strong>Executado:</strong> duas devolutivas publicadas.</p>
            <p><strong>Aprendido:</strong> parte da equipe teve dificuldade de encontrá-las.</p>
            <p><strong>Efeito:</strong> ainda não avaliado.</p>
            <p><strong>Proposta:</strong> {next.detail}</p>
            <p><strong>Quem revisa:</strong> liderança e RH com a equipe.</p>
            <p><strong>Quando:</strong> {reviewPoint}.</p>
            <p><strong>O que observar:</strong> {next.observe}</p>
            {onNextCycle && (
              <button
                type="button"
                className={buttonClass}
                onClick={() => onNextCycle({ proposal: next.detail, reviewPoint, observation: next.observe })}
              >
                Levar a proposta ao próximo Q1
                <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </button>
            )}
          </div>
        )}
        {closed && (
          <details className="rounded-xl border border-border bg-background p-3 sm:p-4">
            <summary className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
              <Compass aria-hidden="true" className="size-4 shrink-0 text-primary" />
              Aplicar a síntese em outro cenário
            </summary>
            <div className="space-y-3">
              <PrivatePracticeCase example={nextCycleTransfer} />
              <p className="text-sm text-muted-foreground">
                No próximo Q1, inclua na escuta as condições que mudaram entre os períodos. Isso ajuda a decidir o que vale medir de novo.
              </p>
            </div>
          </details>
        )}
        <p className="text-xs text-muted-foreground">Exercício de síntese. A proposta fica nesta visita.</p>
      </div>
    </section>
  );
}
