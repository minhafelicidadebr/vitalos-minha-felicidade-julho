import { useId, useRef, useState } from "react";

const turns = [
  {
    speaker: "Pessoa da equipe",
    line: "As demandas urgentes chegam por três canais. Sugeri combinar um só, mas nunca soube se alguém analisou.",
    question: "Como você receberia a sugestão?",
    better: "Você consegue me contar quando isso atrapalhou o trabalho? Quero entender o que precisa mudar.",
    other: "Mande a sugestão outra vez no formulário e aguarde.",
    feedback: "Pedir um exemplo ajuda a entender a condição de trabalho e reconhece que a pessoa já tentou contribuir.",
    retry: "Pedir outro envio aumenta o esforço da pessoa. Explore primeiro o que aconteceu e como a sugestão foi recebida.",
  },
  {
    speaker: "Pessoa da equipe",
    line: "O atendimento também usa esses canais. Quem decide é a coordenação, e eu prefiro que meu nome não circule.",
    question: "Como você encaminharia o problema?",
    better: "Posso levar o problema à coordenação sem citar seu nome. Antes, vamos combinar quais detalhes podem ser compartilhados.",
    other: "Vou repassar sua mensagem inteira e decidir com eles até amanhã.",
    feedback: "Sua resposta respeita a preferência de privacidade e explicita quem decide. O acordo sobre detalhes reduz o risco de identificação indireta.",
    retry: "Repassar a mensagem inteira pode expor quem falou. Combine quais detalhes podem circular e identifique quem tem autonomia para decidir.",
  },
  {
    speaker: "Coordenação",
    line: "Ainda preciso ouvir o atendimento antes de decidir. Consigo conversar com a equipe na próxima semana.",
    question: "Que retorno você consegue dar hoje?",
    better: "O tema já está com a coordenação. Na sexta-feira eu atualizo você, mesmo se a decisão ainda estiver em aberto.",
    other: "Quando estiver tudo decidido, eu aviso o que mudou.",
    feedback: "Você oferece um retorno que pode cumprir. A pessoa sabe onde o assunto está e quando voltará a ter notícia.",
    retry: "Esperar a decisão final deixa a pessoa sem referência. Combine uma data de atualização que dependa de você.",
  },
] as const;

const action = "min-h-11 rounded-xl border border-primary/40 px-3 py-2 text-sm font-semibold text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";

function VoiceTransferCase({ onScheduleReview }: { onScheduleReview: () => string }) {
  const [choice, setChoice] = useState("");
  const [reason, setReason] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [scheduleMessage, setScheduleMessage] = useState("");
  const supported = choice === "authorize" && reason === "access";
  const groupId = useId();

  return <details className="rounded-xl border border-primary/35 bg-background p-3">
    <summary className="min-h-11 cursor-pointer py-2 font-semibold text-primary">Volte em outro caso</summary>
    <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); if (choice && reason) setReviewed(true); }}
      onChange={() => setReviewed(false)}>
      <p>Em outra equipe fictícia, quem trabalha à noite pede uma mudança no repasse de turno. A liderança decide sobre o repasse, mas o único canal de consulta funciona de manhã.</p>
      <fieldset className="space-y-2">
        <legend className="font-semibold">Qual seria seu primeiro passo?</legend>
        <label className="flex min-h-11 items-center gap-2"><input type="radio" name={`${groupId}-choice`} value="refer" checked={choice === "refer"} onChange={() => setChoice("refer")} /> Encaminhar à coordenação e aguardar uma decisão.</label>
        <label className="flex min-h-11 items-center gap-2"><input type="radio" name={`${groupId}-choice`} value="authorize" checked={choice === "authorize"} onChange={() => setChoice("authorize")} /> Abrir uma escuta acessível aos turnos, explicar o que posso decidir e combinar a devolutiva.</label>
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="font-semibold">Qual informação sustenta sua escolha?</legend>
        <label className="flex min-h-11 items-center gap-2"><input type="radio" name={`${groupId}-reason`} value="access" checked={reason === "access"} onChange={() => setReason("access")} /> Quem trabalha à noite tem uma barreira de participação e a liderança tem autonomia sobre o repasse.</label>
        <label className="flex min-h-11 items-center gap-2"><input type="radio" name={`${groupId}-reason`} value="centralize" checked={reason === "centralize"} onChange={() => setReason("centralize")} /> Toda sugestão precisa subir à coordenação antes de ser discutida.</label>
      </fieldset>
      <button type="submit" className={`${action} disabled:opacity-50`} disabled={!choice || !reason}>Conferir a aplicação em outro caso</button>
      {reviewed && <p role="status" className="rounded-xl border border-border bg-card p-3">
        {supported ? "Você adaptou sua decisão. Aqui, a liderança pode agir sobre o repasse e precisa incluir quem trabalha à noite antes de decidir. Combine uma data de retorno para os dois turnos." : choice !== "authorize" ? "Neste caso, o repasse está sob a responsabilidade da liderança. Reconsidere como incluir o turno da noite antes de escalar a decisão." : "A escuta acessível é um bom começo. Compare as justificativas e identifique a barreira de horário e quem pode decidir sobre o repasse."}
      </p>}
      {reviewed && supported && <button type="button" className={action} onClick={() => setScheduleMessage(onScheduleReview())}>Agendar revisão em Meu aprendizado</button>}
      {scheduleMessage && <p role="status">{scheduleMessage}</p>}
    </form>
  </details>;
}

export function VoiceRehearsal({ evidence, onScheduleReview }: { evidence: React.ReactNode; onScheduleReview: () => string }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<"better" | "other" | null>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const question = useRef<HTMLHeadingElement>(null);
  const turn = turns[index];
  const complete = index === turns.length;

  function move(next: number) {
    setChoice(null);
    setIndex(next);
    requestAnimationFrame(() => question.current?.focus());
  }

  return <details className="rounded-2xl border border-primary/35 bg-card p-4 sm:p-5">
    <summary className="min-h-11 cursor-pointer py-2 font-serif text-xl text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">Sala de Ensaio · Conversa de devolutiva</summary>
    <div className="mt-2 space-y-4 text-sm">
      <p className="text-muted-foreground">Conversa fictícia · Pratique como acolher, encaminhar e devolver uma sugestão de trabalho.</p>
      <progress className="h-2 w-full accent-primary" aria-label="Progresso do ensaio" value={index} max={turns.length} />
      <h3 tabIndex={-1} ref={question} className="font-serif text-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{complete ? "Você fechou a conversa de devolutiva" : turn.question}</h3>
      {complete ? <>
        <p role="status" className="rounded-xl bg-primary/10 p-3">Você ouviu a situação, combinou o encaminhamento e deu um prazo de retorno que cabe ao seu papel.</p>
        <details className="rounded-xl border border-border p-3"><summary className="min-h-11 cursor-pointer py-2 font-semibold">Ver as três respostas que você praticou</summary>
          <ol className="list-decimal space-y-2 pl-5">{turns.map((item) => <li key={item.question}>{item.better}</li>)}</ol>
        </details>
        <VoiceTransferCase onScheduleReview={onScheduleReview} />
        <p>Continue o Laboratório para concluir o percurso do Diplominha.</p>
        <button type="button" onClick={() => move(0)} className={action}>Ensaiar novamente</button>
      </> : <>
        <blockquote className="space-y-1 rounded-xl border-l-4 border-primary/60 bg-background p-3">
          <p className="font-semibold">{turn.speaker}</p><p>{turn.line}</p>
        </blockquote>
        <ul className="grid gap-2 sm:grid-cols-2">{(index === 1 ? ["better", "other"] as const : ["other", "better"] as const).map((option) => <li key={option} className="min-w-0">
          <button type="button" aria-pressed={choice === option} className={`${action} h-full w-full text-left aria-pressed:bg-primary/10`} onClick={() => { setChoice(option); requestAnimationFrame(() => feedback.current?.focus()); }}>{turn[option]}</button>
        </li>)}</ul>
        {choice && <div className="space-y-2 rounded-xl border border-primary/25 bg-background p-3">
          <p ref={feedback} tabIndex={-1} className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{choice === "better" ? turn.feedback : turn.retry}</p>
          {choice === "better" && <button type="button" className={action} onClick={() => move(index + 1)}>{index === 2 ? "Concluir ensaio" : "Avançar na conversa"}</button>}
        </div>}
      </>}
      {evidence}
    </div>
  </details>;
}
