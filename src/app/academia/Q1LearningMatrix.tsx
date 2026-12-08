import { useState } from "react";
import { ArrowUpRight, BookOpen, CalendarCheck, ClipboardCheck, Compass, FileText, ListChecks, MessagesSquare, ScanSearch } from "lucide-react";
import { nr1Requirements, q1LearningMatrix } from "./q1-learning-matrix";

import { searchQ1Evidence } from "./q1-evidence-search";

import demandsAtWork from "../../assets/academia/q1-themes/demands_at_work.jpg";
import influenceDevelopment from "../../assets/academia/q1-themes/influence_development.jpg";
import meaningCommitment from "../../assets/academia/q1-themes/meaning_commitment.jpg";
import interpersonalRelationships from "../../assets/academia/q1-themes/interpersonal_relationships.jpg";
import leadership from "../../assets/academia/q1-themes/leadership.jpg";
import jobSatisfaction from "../../assets/academia/q1-themes/job_satisfaction.jpg";
import workFamilyConflicts from "../../assets/academia/q1-themes/work_family_conflicts.jpg";
import valuesAtWorkplace from "../../assets/academia/q1-themes/values_at_workplace.jpg";
import generalHealth from "../../assets/academia/q1-themes/general_health.jpg";
import burnoutStress from "../../assets/academia/q1-themes/burnout_stress.jpg";
import offensiveBehaviours from "../../assets/academia/q1-themes/offensive_behaviours.jpg";

const themePhotos: Record<string, string> = {
  demands_at_work: demandsAtWork,
  influence_development: influenceDevelopment,
  meaning_commitment: meaningCommitment,
  interpersonal_relationships: interpersonalRelationships,
  leadership: leadership,
  job_satisfaction: jobSatisfaction,
  work_family_conflicts: workFamilyConflicts,
  values_at_workplace: valuesAtWorkplace,
  general_health: generalHealth,
  burnout_stress: burnoutStress,
  offensive_behaviours: offensiveBehaviours,
};
const preventionIcons = {
  "1.5.3.3": MessagesSquare,
  "1.5.4": ScanSearch,
  "1.5.5.2": CalendarCheck,
  "1.5.5.3": ListChecks,
  "1.5.7": FileText,
};
const sourceLink = "inline-flex min-h-11 items-center gap-2 rounded-lg border border-primary/35 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

export function Q1LearningMatrix() {
  const [selected, setSelected] = useState(q1LearningMatrix[0]);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<ReturnType<typeof searchQ1Evidence>>({ kind: "empty" });
  const themePhoto = themePhotos[selected.id];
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
        <div className="flex items-center overflow-hidden rounded-2xl border border-primary/30 bg-linear-to-br from-primary/10 via-card to-background sm:items-stretch">
          <div aria-live="polite" className="min-w-0 flex-1 p-3 sm:p-5">
            <h3 className="flex items-start gap-2 font-serif text-lg leading-tight sm:text-2xl"><Compass aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" /> {selected.title}</h3>
            <p className="mt-2 text-sm leading-relaxed">{selected.question}</p>
            <p className="mt-3 border-t border-primary/20 pt-2 text-xs leading-relaxed text-muted-foreground">Referência COPSOQ II-Br curta · Itens {selected.items.join(", ")}</p>
          </div>
          {themePhoto && <div className="relative w-18 shrink-0 sm:w-1/3 sm:max-w-56 sm:border-l sm:border-primary/25">
            <img key={selected.id} src={themePhoto} alt="" width={560} height={420} loading="lazy" decoding="async" className="aspect-[5/4] w-full rounded-l-lg object-cover sm:absolute sm:inset-0 sm:size-full sm:rounded-none" />
          </div>}
        </div>
        <div className="grid items-start gap-3 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <section className="min-w-0 space-y-3 rounded-2xl border border-border bg-background/55 p-3 sm:p-4">
            <h3 className="flex items-center gap-2 font-serif text-xl"><ClipboardCheck aria-hidden="true" className="size-5 shrink-0 text-primary" /> Do sinal à prevenção</h3>
            <ol className="divide-y divide-border text-sm">
              {nr1Requirements.map(({ id, title, action }) => {
                const Icon = preventionIcons[id];
                return <li key={id} className="flex items-start gap-2.5 py-3 first:pt-1">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-primary/25 bg-primary/8 text-primary"><Icon aria-hidden="true" className="size-4" /></span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <strong>{title}</strong><span className="rounded border border-border px-1.5 text-xs tabular-nums text-muted-foreground">{id}</span>
                    </div>
                    <p className="mt-1 leading-relaxed text-muted-foreground">{action}</p>
                  </div>
                </li>;
              })}
            </ol>
            <a className={sourceLink} href={selected.guidance.url} target="_blank" rel="noreferrer">Consultar o MTE <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></a>
          </section>
          <section className="min-w-0 rounded-2xl border border-border bg-background/55 p-3 sm:p-4">
            <h3 className="flex items-center gap-2 font-serif text-xl"><BookOpen aria-hidden="true" className="size-5 shrink-0 text-primary" /> Evidência para o exercício</h3>
            {selected.evidence.length ? selected.evidence.map((study) => (
              <div key={study.url} className="mt-3 space-y-2 text-sm">
                <h4 className="font-semibold">{study.title}</h4>
                <dl className="grid gap-2 leading-relaxed">
                  <div className="rounded-lg border border-border bg-card p-3"><dt className="font-semibold">O que o estudo observou</dt><dd className="mt-1 text-muted-foreground">{study.observed}</dd></div>
                  <div className="rounded-lg border border-border bg-card p-3"><dt className="font-semibold">Limite neste caso</dt><dd className="mt-1 text-muted-foreground">{study.limits}</dd></div>
                </dl>
                <a className={sourceLink} href={study.url} target="_blank" rel="noreferrer">Consultar a fonte do estudo <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></a>
              </div>
            )) : <p className="mt-3 text-sm text-muted-foreground">A curadoria científica deste tema ainda está em preparação.</p>}
          </section>
        </div>
      </div>
    </details>
  );
}
