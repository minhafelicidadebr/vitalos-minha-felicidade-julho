import { useState } from "react";
import { BookOpen, ClipboardCheck, Compass } from "lucide-react";
import { nr1Requirements, q1LearningMatrix } from "./q1-learning-matrix";

import { searchQ1Evidence } from "./q1-evidence-search";

export function Q1LearningMatrix() {
  const [selected, setSelected] = useState(q1LearningMatrix[0]);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<ReturnType<typeof searchQ1Evidence>>({ kind: "empty" });
  return (
    <details className="mb-4 rounded-2xl border border-border bg-card p-4">
      <summary className="min-h-11 cursor-pointer rounded-lg py-2 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
        Explorar temas do COPSOQ e da NR-1
      </summary>
      <div className="mt-3 space-y-4">
        <form className="space-y-2 rounded-xl border border-border p-3" onSubmit={(event) => {
          event.preventDefault();
          setResult(searchQ1Evidence(query));
        }}>
          <label className="block text-sm font-semibold" htmlFor="q1-evidence-query">Consultar evidências do Q1</label>
          <div className="flex flex-wrap gap-2">
            <input id="q1-evidence-query" value={query} maxLength={180} onChange={(event) => { setQuery(event.target.value); setResult({ kind: "empty" }); }} placeholder="O COPSOQ é obrigatório?" className="min-h-11 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 focus-visible:outline focus-visible:outline-2" />
            <button className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" disabled={!query.trim()}>Consultar</button>
          </div>
          <div aria-live="polite" className="text-sm">
            {result.kind === "answer" && <><p>{result.text}</p><a href={result.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline">{result.source}</a></>}
            {result.kind === "unmatched" && <p>A base curada do Q1 ainda não tem uma referência para essa consulta. Você pode selecionar um tema abaixo.</p>}
            {result.kind === "themes" && <p>{result.rows.length} {result.rows.length === 1 ? "tema encontrado" : "temas encontrados"}. Selecione para ver os fundamentos.</p>}
          </div>
          {result.kind === "themes" && <div className="flex flex-wrap gap-2">{result.rows.map((row) => <button key={row.id} type="button" onClick={() => setSelected(row)} className="min-h-11 rounded-lg border border-border px-3 text-sm focus-visible:outline focus-visible:outline-2" aria-pressed={selected.id === row.id}>{row.title}</button>)}</div>}
        </form>
        <label className="block max-w-lg space-y-1 text-sm font-medium">
          <span>Tema para investigar</span>
          <select value={selected.id} onChange={(event) => {
            const next = q1LearningMatrix.find(({ id }) => id === event.target.value);
            if (next) setSelected(next);
          }} className="min-h-11 w-full rounded-xl border border-border bg-background px-3 text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
            {q1LearningMatrix.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          </select>
        </label>
        <div className="rounded-xl border border-primary/25 bg-primary/5 p-4">
          <h3 className="flex gap-2 font-semibold"><Compass aria-hidden="true" className="size-5 shrink-0 text-primary" /> {selected.title}</h3>
          <p className="mt-2 text-sm">{selected.question}</p>
          <p className="mt-2 text-xs text-muted-foreground">Referência COPSOQ II-Br curta · Itens {selected.items.join(", ")}</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <section className="min-w-0 rounded-xl border border-border p-4">
            <h3 className="flex gap-2 font-semibold"><ClipboardCheck aria-hidden="true" className="size-5 shrink-0 text-primary" /> Do sinal à prevenção</h3>
            <ol className="mt-3 space-y-3 text-sm">
              {nr1Requirements.map(({ id, title, action }) => <li key={id}><strong>{title}</strong> <span className="text-xs text-muted-foreground">· {id}</span><p className="mt-1">{action}</p></li>)}
            </ol>
            <a className="inline-flex min-h-11 items-center text-sm underline focus-visible:outline focus-visible:outline-2" href={selected.guidance.url} target="_blank" rel="noreferrer">Consultar o MTE</a>
          </section>
          <section className="min-w-0 rounded-xl border border-border p-4">
            <h3 className="flex gap-2 font-semibold"><BookOpen aria-hidden="true" className="size-5 shrink-0 text-primary" /> Evidência para o exercício</h3>
            {selected.evidence.length ? selected.evidence.map((study) => (
              <div key={study.url} className="mt-3 space-y-2 text-sm">
                <p className="font-medium">{study.title}</p>
                <p>{study.observed}</p>
                <p className="text-muted-foreground">{study.limits}</p>
                <a className="inline-flex min-h-11 items-center underline focus-visible:outline focus-visible:outline-2" href={study.url} target="_blank" rel="noreferrer">Consultar a fonte do estudo</a>
              </div>
            )) : <p className="mt-3 text-sm text-muted-foreground">A curadoria científica deste tema ainda está em preparação.</p>}
          </section>
        </div>
      </div>
    </details>
  );
}


