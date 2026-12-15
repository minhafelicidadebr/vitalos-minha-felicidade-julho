import { useState } from "react";
import { motion } from "framer-motion";

const questions = [
  { prompt: "Qual situação vale investigar como possível experiência de flow?", options: [
    ["Manter vários canais abertos durante uma tarefa.", "Disponibilidade diz pouco sobre como a tarefa foi vivenciada."],
    ["Ficar absorvido em uma tarefa desafiadora que você tem condições de realizar.", "A absorção e a relação entre desafio e habilidade orientam a observação."],
    ["Executar rapidamente uma tarefa repetitiva.", "Velocidade, por si só, não descreve envolvimento."],
  ] },
  { prompt: "Uma tarefa complexa sofre interrupções. Qual acordo vale testar?", options: [
    ["Combinar um intervalo de foco com cobertura para urgências.", "O acordo protege a atenção e mantém um caminho para o atendimento."],
    ["Silenciar todos os canais.", "Sem cobertura, pedidos urgentes podem ficar sem resposta."],
    ["Aumentar o número de entregas.", "A pressão adicional não resolve a origem das interrupções."],
  ] },
  { prompt: "A equipe produziu mais durante o teste. O que isso mostra?", options: [
    ["Que todos vivenciaram flow.", "O volume de entregas não mede a experiência de concentração."],
    ["Que o acordo serve para qualquer equipe.", "O resultado observado pertence a este contexto."],
    ["Que houve mudança no volume. O efeito sobre a atenção ainda precisa ser observado.", "Essa leitura mantém separados o que foi registrado e o que falta investigar."],
  ] },
] as const;

const cards = [
  ["O que observar além da quantidade entregue?", "Como a pessoa viveu a tarefa, quais foram as interrupções e se conseguiu retomar o raciocínio."],
  ["Como proteger a concentração sem deixar urgências sem resposta?", "Combine um intervalo viável, o canal de urgência e quem dará cobertura."],
  ["O que fazer quando o desafio excede os recursos disponíveis?", "Divida a tarefa, melhore a orientação ou combine apoio."],
  ["O que revisar antes de repetir um bloco de foco?", "Se ajudou na concentração, se a cobertura funcionou e se houve custo para colegas."],
] as const;

const button = "min-h-11 rounded-xl border border-border bg-card px-3 py-2 text-left font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
const box = "space-y-3 rounded-xl border border-border bg-background p-4 text-sm";

type QuizQuestion = { prompt: string; options: readonly (readonly [string, string] | readonly string[])[]; correctIndex?: number };

export function FlowQuiz({ items = questions, onComplete }: { items?: readonly QuizQuestion[]; onComplete?: () => void } = {}) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number>();
  const question = items[index];
  const correct = choice !== undefined && choice === question.correctIndex;
  return <div className={box}>
    <p className="font-semibold text-primary">Pergunta {index + 1} de {items.length}</p>
    <h3 className="font-serif text-xl">{question.prompt}</h3>
    <div role="group" aria-label="Alternativas" className="grid gap-2">
      {question.options.map(([label], option) => <button key={label} type="button" className={button + " aria-pressed:border-primary aria-pressed:bg-primary/10"} aria-pressed={choice === option} disabled={question.correctIndex !== undefined && choice !== undefined} onClick={() => {
        setChoice(option);
        if (index === items.length - 1) onComplete?.();
      }}>{label}</button>)}
    </div>
    <div role="status" className={correct ? "relative overflow-hidden rounded-xl border border-primary/35 bg-primary/10 p-3" : undefined}>
      {correct && <>
        <p className="mb-1 font-semibold">Muito bem! Você reconheceu a ideia da palestra.</p>
        <span aria-hidden="true" className="pointer-events-none absolute right-8 top-6 motion-reduce:hidden">
          {[-26, -15, -5, 7, 18, 29].map((offset, index) => (
            <motion.span key={offset} className="absolute size-1.5 rounded-sm bg-[#c9a227]"
              initial={{ opacity: 1, x: 0, y: 0 }}
              animate={{ opacity: 0, x: offset, y: index % 2 ? 18 : -18, rotate: offset * 5 }}
              transition={{ duration: 0.5 }} />
          ))}
        </span>
      </>}
      {choice !== undefined && question.options[choice]?.[1]}
    </div>
    {choice !== undefined && <button type="button" className={button} onClick={() => { setIndex((index + 1) % items.length); setChoice(undefined); }}>{index === items.length - 1 ? "Refazer quiz" : "Próxima pergunta"}</button>}
  </div>;
}

export function FlowCards({ items = cards }: { items?: readonly (readonly string[])[] } = {}) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [review, setReview] = useState<readonly number[]>([]);
  return <div className={box}>
    <p className="font-semibold text-primary">Cartão {index + 1} de {items.length} · {review.length} para rever</p>
    <h3 className="font-serif text-xl">{items[index][0]}</h3>
    <button type="button" className={button} aria-expanded={revealed} onClick={() => setRevealed(!revealed)}>{revealed ? "Ocultar resposta" : "Revelar resposta"}</button>
    {revealed && <><p>{items[index][1]}</p><div className="flex flex-wrap gap-2">
      {[false, true].map((later) => <button key={String(later)} type="button" className={button} onClick={() => {
        setReview((items) => later ? [...new Set([...items, index])] : items.filter((item) => item !== index));
        setIndex((index + 1) % items.length);
        setRevealed(false);
      }}>{later ? "Rever depois" : "Lembrei"}</button>)}
      {review.length > 0 && <button type="button" className={button} onClick={() => { setIndex(review[0]); setRevealed(false); }}>Abrir cartão marcado</button>}
    </div></>}
  </div>;
}

export function FlowSimulation({ onComplete }: { onComplete?: () => void } = {}) {
  const [coverage, setCoverage] = useState<boolean>();
  const [responded, setResponded] = useState<boolean>();
  return <div className={box}>
    <h3 className="font-serif text-xl">Uma urgência durante o bloco de foco</h3>
    <p>Você precisa revisar uma proposta e atender pedidos da equipe. Uma colega pode cobrir o canal durante 20 minutos.</p>
    {coverage === undefined ? <div className="flex flex-wrap gap-2">
      <button type="button" className={button} onClick={() => setCoverage(true)}>Combinar cobertura</button>
      <button type="button" className={button} onClick={() => setCoverage(false)}>Manter o canal comigo</button>
    </div> : <>
      <p>{coverage ? "Chega uma urgência que a colega pode assumir." : "Chega uma urgência. Você é a única pessoa acompanhando o canal."}</p>
      {responded === undefined ? <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={() => { setResponded(true); onComplete?.(); }}>Interromper para responder</button>
        <button type="button" className={button} onClick={() => { setResponded(false); onComplete?.(); }}>Manter o bloco de foco</button>
      </div> : <>
        <p role="status">{responded ? (coverage ? "Você respondeu, mas o acordo de cobertura poderia ter poupado a interrupção." : "Você protegeu o atendimento. Na próxima tentativa, procure combinar cobertura.") : (coverage ? "O pedido foi atendido e você conseguiu continuar a revisão. Confirme se a cobertura foi viável para a colega." : "Você manteve a concentração, mas o pedido aguardou. Reveja o plano para incluir atendimento a urgências.")}</p>
        <button type="button" className={button} onClick={() => { setCoverage(undefined); setResponded(undefined); }}>Refazer cenário</button>
      </>}
    </>}
  </div>;
}

export function FlowExperiment({ onComplete }: { onComplete?: () => void } = {}) {
  const [minutes, setMinutes] = useState("20");
  const [signal, setSignal] = useState("quantas vezes precisei retomar o raciocínio");
  const [plan, setPlan] = useState("");
  const [decision, setDecision] = useState("");
  return <form className={box} onSubmit={(event) => {
    event.preventDefault();
    setPlan(`Se eu começar uma revisão complexa, então vou combinar ${minutes} minutos com cobertura para urgências. No fim, vou observar ${signal}.`);
    setDecision("");
    onComplete?.();
  }}>
    <h3 className="font-serif text-xl">Prepare um teste na sua rotina</h3>
    <label className="grid gap-1">Duração do teste
      <select className={button} value={minutes} onChange={(event) => setMinutes(event.target.value)}>
        {["10", "20", "30"].map((time) => <option key={time} value={time}>{time} minutos</option>)}
      </select>
    </label>
    <label className="grid gap-1">O que você vai observar?
      <select className={button} value={signal} onChange={(event) => setSignal(event.target.value)}>
        <option>quantas vezes precisei retomar o raciocínio</option>
        <option>se algum pedido urgente ficou sem atendimento</option>
      </select>
    </label>
    <button className={button} type="submit">Montar meu plano</button>
    {plan && <>
      <p role="status">{plan}</p>
      <label className="grid gap-1">Decisão depois de observar
        <select className={button} value={decision} onChange={(event) => setDecision(event.target.value)}>
          <option value="">Ainda vou experimentar</option>
          <option>Manter</option><option>Ajustar</option><option>Encerrar</option>
        </select>
      </label>
    </>}
  </form>;
}
