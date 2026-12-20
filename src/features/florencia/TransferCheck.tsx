import { useState } from "react";
import type { Activity } from "./cine-activities";

export function TransferCheck({ lesson }: { lesson: Activity }) {
  const [picked, choose] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const target = attempt === 0 ? 0 : 2;
  const hint =
    attempt === 0
      ? "Uma pessoa chega no meio do trabalho e quer começar pela segunda ação. Ninguém confirmou o início. Qual ação você precisa verificar primeiro?"
      : "Uma colega registrou as duas primeiras ações e precisou sair. O que falta para fechar o procedimento?";
  return (
    <div className="space-y-3 rounded-xl border bg-background p-3">
      <h4 className="font-serif text-lg">Agora é com você</h4>
      <fieldset className="grid min-w-0 gap-2">
        <legend className="mb-2 font-semibold">{hint}</legend>
        {(attempt === 0 ? [1, 0, 2] : [2, 0, 1]).map((i) => (
          <button
            type="button"
            className="min-h-11 rounded-xl border p-3 text-left aria-pressed:border-primary aria-pressed:bg-primary/10 focus-visible:ring-2"
            key={i}
            aria-pressed={picked === i}
            onClick={() => choose(i)}
          >
            {lesson.cards[i]![1]}
          </button>
        ))}
      </fieldset>
      <p aria-live="polite">
        {picked === null
          ? "Tente lembrar antes de consultar o roteiro."
          : picked === target
            ? attempt === 0
              ? "Você identificou a ação inicial que ainda não tinha sido confirmada."
              : "Você identificou o fechamento. Como saberia, na prática, que ele aconteceu?"
            : attempt === 0
              ? "Essa ação vem depois. Qual etapa prepara as demais?"
              : "Essa ação já foi realizada. Procure o que ainda falta."}
      </p>
      {picked === target && (
        <button
          type="button"
          className="min-h-11 font-semibold underline"
          onClick={() => {
            choose(null);
            setAttempt(1 - attempt);
          }}
        >
          {attempt === 0 ? "Experimentar outra situação" : "Praticar de novo"}
        </button>
      )}
      <details>
        <summary className="cursor-pointer py-2 font-semibold">
          Conferir a sequência revisada
        </summary>
        <ol className="list-decimal space-y-2 pl-5">
          {lesson.cards.map(([q, a]) => (
            <li key={q}>{a}</li>
          ))}
        </ol>
      </details>
      <p className="text-xs text-muted-foreground">
        Na próxima troca de tarefa, tente reconstruir a sequência de memória e confira o que faltou.
        Sua resposta fica nesta atividade.
      </p>
    </div>
  );
}
