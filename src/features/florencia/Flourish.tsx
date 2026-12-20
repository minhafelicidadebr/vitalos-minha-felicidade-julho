import { revealShelf } from "./DiscoveryShelf";
import { Poster, posterUrl } from "./CinePoster";
import { LearningMoment } from "@/app/dashboards/colaborador/LearningMoment";
import { useCinemaVisit } from "./CineVisit";
import { interests, interestMatches, suggest } from "./cine-progress";
import { findFilms } from "./cine-search";

export function Flourish() {
  const { covers, marks, interest, setInterest, query, pillar, batch, labs, open } =
    useCinemaVisit();
  const eligible = interestMatches(findFilms(query, pillar, batch, labs), interest);
  const pick = suggest(eligible, marks);
  const filtered = Boolean(query.trim() || pillar || batch || labs);
  return (
    <LearningMoment
      continuation={
        <section
          aria-label="Continuar no CineTED"
          className="space-y-3 rounded-2xl bg-gradient-to-br from-[#124d41] to-[#061f1e] p-4 text-white sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-amber-200">
            <span>FlorêncIA · CineTED</span>
            <span>{marks.size} de 45 reflexões nesta visita</span>
          </div>
          <h3 className="font-serif text-xl">Quer aprofundar um tema?</h3>
          <label className="block text-sm">
            Interesse opcional
            <select
              className="mt-1 block min-h-11 w-full rounded-xl bg-white px-2 text-[#07352e]"
              value={interest?.label ?? ""}
              onChange={(e) => setInterest(interests.find((i) => i.label === e.target.value))}
            >
              <option value="">Sem preferência</option>
              {interests.map((i) => (
                <option key={i.label}>{i.label}</option>
              ))}
            </select>
          </label>
          <p className="text-xs text-emerald-100">
            A escolha vale só nesta visita e também orienta o Passaporte. A palestra é opcional e
            tem duração própria.
          </p>
          <div aria-live="polite" className="space-y-2 border-t border-white/25 pt-3">
            {pick ? (
              <div className="space-y-3">
                <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                  <button
                    type="button"
                    aria-label={"Ver detalhes de " + pick.film.title}
                    className="group relative block w-full overflow-hidden rounded-xl shadow-lg ring-1 ring-white/25 focus-visible:ring-2 focus-visible:ring-amber-200"
                    onClick={(e) => open.current?.(pick.film, e.currentTarget)}
                  >
                    <Poster
                      film={pick.film}
                      key={pick.film.id}
                      url={posterUrl(pick.film, covers)}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-amber-200 text-lg text-[#07352e] shadow-lg motion-safe:transition-transform motion-safe:group-hover:scale-110"
                    >
                      ▶
                    </span>
                  </button>
                  <div className="min-w-0 space-y-2">
                    <p className="text-xs font-semibold text-amber-200">
                      {pick.collection.title} · {pick.collection.count} de 5 reflexões
                    </p>
                    <div aria-hidden="true" className="flex gap-1">
                      {pick.collection.films.map((_, i) => (
                        <span
                          key={i}
                          className={
                            "h-1.5 flex-1 rounded-full motion-safe:transition-colors " +
                            (i < pick.collection.count ? "bg-amber-300" : "bg-white/25")
                          }
                        />
                      ))}
                    </div>
                    <h4 className="font-serif text-2xl leading-tight">{pick.film.title}</h4>
                    <p className="text-sm text-emerald-100">{pick.film.author}</p>
                  </div>
                </div>
                <div className="rounded-xl border-l-2 border-amber-200 bg-white/10 p-3">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-amber-200">
                    Da ideia à prática
                  </p>
                  <p>{pick.film.practice}</p>
                </div>
                <p className="text-xs leading-relaxed text-emerald-100">
                  {interest ? "A curadoria relacionou esta aula ao seu interesse. " : ""}
                  {filtered ? "Considerei os filtros da galeria. " : ""}
                  {pick.collection.count
                    ? "Priorizei a coleção mais avançada entre as opções disponíveis."
                    : "É a primeira reflexão disponível na ordem do catálogo."}
                </p>
                <button
                  type="button"
                  className="min-h-11 rounded-full bg-amber-200 hover:bg-amber-100 motion-safe:transition-colors px-4 py-2 font-semibold text-[#07352e]"
                  onClick={(e) => open.current?.(pick.film, e.currentTarget)}
                >
                  Abrir aula {pick.film.id}
                </button>
              </div>
            ) : (
              <p>
                {marks.size === 45
                  ? "Você reuniu os nove selos. Revisite uma coleção no Passaporte."
                  : eligible.length
                    ? "Você marcou todas as reflexões desta seleção. Escolha outro interesse ou ajuste os filtros."
                    : "Nenhuma aula compatível. Troque de interesse ou ajuste os filtros no Passaporte."}
              </p>
            )}
          </div>
          <a
            href="#passaporte-cineted"
            onClick={revealShelf}
            className="inline-flex min-h-11 items-center underline"
          >
            Ver Passaporte e filtros
          </a>
        </section>
      }
    />
  );
}
