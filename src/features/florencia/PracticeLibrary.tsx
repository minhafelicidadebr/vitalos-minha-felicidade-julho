import { useState } from "react";
import { practices } from "./practices";
import { PracticePair } from "./PracticePair";

const catalog = Object.entries(practices);
export function PracticeLibrary() {
  const [selected, select] = useState("");
  const lesson = catalog.find(([id]) => id === selected)?.[1];
  return (
    <details className="min-w-0 rounded-xl border border-border bg-background p-4 text-sm leading-relaxed [overflow-wrap:anywhere]">
      <summary className="min-h-11 cursor-pointer py-2 text-base font-semibold focus-visible:ring-2 focus-visible:ring-ring">
        Praticar com a FlorêncIA
      </summary>
      <p>
        Escolha uma habilidade e experimente duas decisões em situações fictícias. A atividade
        funciona sem pesquisa publicada e não registra respostas nem gera pontos.
      </p>
      <label className="my-3 block font-medium">
        O que você quer praticar?
        <select
          className="mt-1 block min-h-11 w-full min-w-0 rounded-md border border-border bg-background px-2 text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          value={selected}
          onChange={(event) => select(event.target.value)}
        >
          <option value="">Escolha uma prática</option>
          {catalog.map(([id, item]) => (
            <option key={id} value={id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      {lesson && (
        <>
          <p className="mb-2 font-medium">{lesson.title}</p>
          <PracticePair lesson={lesson} />
        </>
      )}
    </details>
  );
}
