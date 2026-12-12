import { useRef, useState } from "react";

const cases = [
  {
    question:
      "Duas reuniões em sequência deixaram você sem tempo para se reorganizar. O que experimentar?",
    choices: [
      "Incluir uma pausa curta entre as próximas reuniões",
      "Responder mensagens enquanto troca de sala",
    ],
    best: 0,
    why: "Trocar uma tarefa por outra mantém a demanda. Uma pausa breve pode ajudar a recuperar energia.",
  },
  {
    question: "No atendimento, a fila impede as pausas da equipe. Como aplicar a mesma ideia?",
    choices: [
      "Pedir que cada pessoa encontre tempo sozinha",
      "Combinar um revezamento com a liderança",
    ],
    best: 1,
    why: "Quando a barreira é a organização do trabalho, a equipe precisa de cobertura e tempo para fazer a pausa.",
  },
];

export function PracticeBreak() {
  const [step, setStep] = useState(0);
  const [choice, choose] = useState<number | null>(null);
  const item = cases[step];
  const scenario = useRef<HTMLDivElement>(null);
  return (
    <section
      aria-labelledby="practice-title"
      className="space-y-3 rounded-2xl border border-primary/30 bg-card p-5 text-sm"
    >
      <p className="font-semibold text-primary">Academia · Prática opcional · 2 min</p>
      <h2 id="practice-title" className="font-serif text-xl">
        Como abrir espaço para uma pausa?
      </h2>
      <p className="text-muted-foreground">
        Sugestão geral, independente de pesquisas. Suas escolhas ficam apenas nesta tela.
      </p>
      <div ref={scenario} tabIndex={-1} aria-live="polite" className="space-y-2">
        {item ? (
          <>
            <fieldset className="grid min-w-0 gap-2">
              <legend className="mb-2 font-medium">
                {step + 1} de 2 · {item.question}
              </legend>
              {item.choices.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={choice === i}
                  className="min-h-11 rounded-xl border px-3 py-2 text-left aria-pressed:border-primary aria-pressed:bg-primary/10 focus-visible:ring-2"
                  onClick={() => choose(i)}
                >
                  {label}
                </button>
              ))}
            </fieldset>
            {choice !== null && (
              <p>
                {choice === item.best ? "Boa escolha. " : "Vale reconsiderar. "}
                {item.why}
              </p>
            )}
          </>
        ) : (
          <p>
            Na próxima troca de tarefa, experimente um minuto sem mensagens. Se a rotina impedir a
            pausa, converse com a equipe sobre como garantir esse tempo.
          </p>
        )}
      </div>
      <button
        type="button"
        disabled={!!item && choice === null}
        className="min-h-11 font-medium text-primary underline disabled:opacity-50"
        onClick={() => {
          choose(null);
          setStep(item ? step + 1 : 0);
          scenario.current?.focus();
        }}
      >
        {step === 0
          ? "Aplicar em outro cenário"
          : item
            ? "Levar para o meu dia"
            : "Praticar novamente"}
      </button>
    </section>
  );
}
