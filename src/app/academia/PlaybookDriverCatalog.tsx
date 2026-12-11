import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, BookOpen, Compass } from "lucide-react";
import { NR1_CROSSWALK } from "../../mocks/nr1-crosswalk-mock";
import { AcademyEditorialHeader } from "./AcademyEditorialHeader";
import { driverJourney, driverPracticeNotes, playbookDrivers, playbookEdition, playbookFamilies } from "./playbook-drivers";

const relationshipLabel = {
  direto: "Correspondência temática direta",
  parcial: "Correspondência temática parcial",
  lacuna: "Sem driver operacional específico",
};
const labels = new Map(NR1_CROSSWALK.drivers.map(({ id, label }) => [id, label]));
const field = "min-h-11 w-full rounded-xl border border-border bg-background px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const practiceByRole = {
  q1: "SST investiga os horários críticos. A liderança pactua prioridades e encaminha restrições de capacidade.",
  q2: "A liderança combina o retorno à equipe. O RH ajuda quando mudar o encaminhamento depende de outra área.",
};

export function PlaybookDriverCatalog({ onPractice, initialDriver }: {
  onPractice?: (lens: "q1" | "q2", trigger: HTMLButtonElement) => void;
  initialDriver?: string;
}) {
  const heading = useId();
  const searchFieldId = useId();
  const [family, setFamily] = useState("");
  const [arrival] = useState(() => playbookDrivers.find(({ id }) => id === initialDriver));
  const [query, setQuery] = useState(arrival?.title ?? "");
  const arrivalSummary = useRef<HTMLElement>(null);
  useEffect(() => {
    const summary = arrivalSummary.current;
    const details = summary?.closest("details");
    if (details) details.open = true;
    summary?.focus();
  }, []);
  const [practiceOnly, setPracticeOnly] = useState(false);
  const drivers = playbookDrivers.filter((driver) =>
    (!family || driver.family === family)
    && (!practiceOnly || Boolean(driver.next))
    && normalize(`${driver.title} ${driver.original}`).includes(normalize(query.trim())));

  return <section aria-labelledby={heading} className="space-y-4 rounded-3xl border border-primary/25 bg-card p-4 sm:p-6">
    <AcademyEditorialHeader section="drivers" headingId={heading} targetId={searchFieldId} actionLabel="Buscar um driver" />
    <a href={playbookEdition.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">{playbookEdition.label}</a>
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="grid gap-1 text-sm">Buscar driver<input id={searchFieldId} type="search" value={query} onChange={(event) => setQuery(event.target.value)} className={field} /></label>
      <label className="grid gap-1 text-sm">Família do Playbook<select value={family} onChange={(event) => setFamily(event.target.value)} className={field}>
        <option value="">Todas as famílias</option>
        {Object.entries(playbookFamilies).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
      </select></label>
    </div>
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border px-3 text-sm">
      <input type="checkbox" className="accent-primary" checked={practiceOnly} onChange={(event) => setPracticeOnly(event.target.checked)} />
      Mostrar só drivers com prática guiada
    </label>
    <p role="status" className="text-sm text-muted-foreground">{drivers.length} de {playbookDrivers.length} drivers</p>
    {drivers.length === 0 && <p className="text-sm">Nenhum driver corresponde aos filtros. Ajuste a busca, a família ou a opção de prática guiada.</p>}
    <ul className="grid gap-2 sm:grid-cols-2">
      {drivers.map((driver) => {
        const notes = driverPracticeNotes[driver.id];
        const evidence = driver.next ? driverJourney[driver.next].evidence : undefined;
        return <li key={driver.id} className="min-w-0">
        <details className="rounded-xl border border-border bg-background px-3">
          <summary ref={driver.id === arrival?.id ? arrivalSummary : undefined} className="min-h-11 cursor-pointer py-3 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{driver.title}</summary>
          <div className="space-y-2 pb-3 text-sm">
            <p className="text-muted-foreground">{driver.original} · {playbookFamilies[driver.family]}</p>
            <p><strong>{relationshipLabel[driver.relationship]}</strong>{driver.operational.length > 0 && ` · ${driver.operational.map((id) => labels.get(id) ?? id).join(", ")}`}</p>
            <dl className="grid gap-2">
              <div><dt className="font-semibold">Q1 · Tema candidato</dt><dd>{driver.q1 ?? "Sem vínculo editorial específico."}</dd></div>
              <div><dt className="font-semibold">Q2 · Tema candidato</dt><dd>{driver.q2 ?? "Sem vínculo editorial específico."}</dd></div>
              {notes && <>
                <div><dt className="font-semibold">Exercício sugerido</dt><dd>{notes.practice}</dd></div>
                <div><dt className="font-semibold">Hipótese para investigar</dt><dd>{notes.hypothesis}</dd></div>
              </>}
              <div className="rounded-xl border border-border bg-card p-3"><dt className="flex items-center gap-2 font-semibold"><BookOpen aria-hidden="true" className="size-4 shrink-0 text-primary" /> Estudo e limites</dt><dd>{evidence ? <>
                <a href={evidence.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-semibold text-primary underline">{evidence.label}</a>
                <p className="text-muted-foreground">{evidence.limit}</p>
              </> : "Driver localizado no Playbook 2.0. A hipótese ainda aguarda revisão de evidência específica."}</dd></div>
            </dl>
            {driver.next && <div className="space-y-1 rounded-xl border border-primary/25 bg-primary/5 p-3">
              <p className="flex items-center gap-2 font-semibold"><Compass aria-hidden="true" className="size-4 shrink-0 text-primary" /> Como cada perfil aplica</p>
              <p>{practiceByRole[driver.next]}</p>
              <p className="text-muted-foreground">Ao abrir pela biblioteca, a origem registrada é sua escolha.</p>
            </div>}
            {driver.next && onPractice ? <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-primary/40 px-3 font-semibold text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              onClick={(event) => { if (driver.next) onPractice(driver.next, event.currentTarget); }}>
              Praticar no caso fictício {driver.next.toUpperCase()} <ArrowRight aria-hidden="true" className="size-4" />
            </button> : <p className="text-muted-foreground">{driver.next ? "Percurso demonstrativo identificado." : "Prática específica ainda em curadoria."}</p>}
          </div>
        </details>
      </li>;
      })}
    </ul>
  </section>;
}
