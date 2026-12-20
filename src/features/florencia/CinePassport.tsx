import { Award } from "lucide-react";
import { progress, suggest, interests, interestMatches } from "./cine-progress";
import { type Film } from "./cine-search";

export function CinePassport({
  interest,
  setInterest,
  ids,
  matches,
  filter,
  open,
  choose,
}: {
  interest: (typeof interests)[number] | undefined;
  setInterest: (value: (typeof interests)[number] | undefined) => void;
  ids: ReadonlySet<string>;
  matches: readonly Film[];
  filter: string;
  open: (film: Film, origin: HTMLButtonElement) => void;
  choose: (batch: number) => void;
}) {
  const { count, stamps, pillars, earned } = progress(ids);

  const eligible = interestMatches(matches, interest);
  const pick = suggest(eligible, ids);
  return (
    <div
      className="mt-3 rounded-2xl border border-amber-200/30 bg-black/20 p-4"
      data-cine-passport=""
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-amber-200">
        <h3 className="font-serif text-xl">Passaporte Cine TED</h3>
        <span className="text-sm tabular-nums" aria-live="polite">
          {count} de 45 reflexões · {earned} de 9 selos
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed">
        Progresso pessoal desta visita. Marque a reflexão de cada aula para formar uma coleção. As
        nove práticas da declaração têm registro separado.
      </p>
      <fieldset className="mt-4">
        <legend className="font-serif text-xl">O que você quer praticar hoje?</legend>
        <p className="my-2 text-xs leading-relaxed text-emerald-100">
          Opcional. Sua escolha orienta só a sugestão desta visita. A galeria continua disponível.
          Não usamos pesquisas nem o IVO.
        </p>
        <div className="flex flex-wrap gap-2">
          {interests.map((item) => (
            <button
              type="button"
              key={item.label}
              aria-pressed={interest === item}
              onClick={() => setInterest(interest === item ? undefined : item)}
              className="min-h-11 rounded-2xl border border-white/40 px-3 py-2 text-left text-sm focus-visible:ring-2 aria-pressed:bg-amber-200 aria-pressed:text-[#083c33]"
            >
              {item.label}
            </button>
          ))}
          {interest && (
            <button
              type="button"
              className="min-h-11 px-2 text-sm underline"
              onClick={() => setInterest(undefined)}
            >
              Limpar interesse
            </button>
          )}
        </div>
      </fieldset>
      <div
        aria-live="polite"
        aria-atomic="true"
        className="my-3 rounded-xl border border-amber-200/30 bg-black/20 p-4"
      >
        {pick ? (
          <>
            <p className="text-xs font-semibold text-amber-200">
              FlorêncIA sugere · {pick.collection.title}
            </p>
            <h4 className="my-2 font-serif text-xl">{pick.film.title}</h4>
            <p className="text-sm">{pick.film.practice}</p>
            <p className="mt-3 text-xs leading-relaxed text-emerald-100">
              {interest && (
                <>
                  Você escolheu “{interest.label}”. A curadoria associou esta aula a esse
                  interesse.{" "}
                </>
              )}
              {pick.collection.count
                ? "Entre as opções disponíveis, priorizei a coleção mais avançada, com " +
                  pick.collection.count +
                  " de 5 reflexões marcadas."
                : "Esta é a primeira reflexão disponível na ordem do catálogo."}{" "}
              {filter && <>Filtros ativos · {filter}. </>}PERMA+V · {pick.film.labels.join(" · ")}
            </p>
            <button
              type="button"
              className="mt-2 min-h-11 rounded-full bg-amber-200 px-4 py-2 text-sm font-semibold text-[#083c33] focus-visible:ring-2"
              onClick={(e) => open(pick.film, e.currentTarget)}
            >
              Explorar {pick.film.id} · {pick.film.author}
            </button>
          </>
        ) : (
          <p className="text-sm">
            {count === 45
              ? "Você reuniu os nove selos. Escolha uma ideia para revisitar."
              : !matches.length
                ? "Nenhuma sugestão com estes filtros. Ajuste a busca ou a coleção."
                : !eligible.length
                  ? "Seu interesse não coincide com os filtros atuais. Limpe o interesse ou ajuste os filtros."
                  : "Você marcou todas as reflexões desta seleção. Escolha outro interesse ou altere os filtros."}
          </p>
        )}
      </div>
      <details>
        <summary className="cursor-pointer py-3 text-sm font-semibold focus-visible:ring-2">
          Minhas coleções e dimensões PERMA+V
        </summary>
        <p className="mb-3 text-xs">
          Escolha uma coleção para ver suas cinco aulas e substituir os filtros atuais.
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          {stamps.map((c) => (
            <button
              key={c.batch}
              type="button"
              onClick={() => choose(c.batch)}
              className={`rounded-xl border p-3 text-left text-sm focus-visible:ring-2 ${c.earned ? "border-amber-200 bg-amber-100 text-[#07352e]" : "border-white/20 bg-white/5 hover:bg-white/10"}`}
            >
              <span className="flex items-center justify-between text-xs">
                <span>
                  {c.earned ? "Selo conquistado" : "Coleção 0" + c.batch} · {c.count}/5
                </span>
                <Award size={20} aria-hidden />
              </span>
              <span className="my-2 block font-semibold">{c.title}</span>
              <span className="flex gap-1" aria-hidden>
                {c.films.map((f) => (
                  <span
                    key={f.id}
                    className={`h-1.5 flex-1 rounded-full ${ids.has(f.id) ? "bg-amber-400" : "bg-white/20"}`}
                  />
                ))}
              </span>
            </button>
          ))}
        </div>
        <h4 className="mt-5 font-serif text-lg">Dimensões exploradas</h4>
        <p className="mb-3 text-xs">
          Uma reflexão pode abordar várias dimensões. As barras contam atividades, sem avaliar seu
          bem-estar.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {pillars.map((p) => (
            <label key={p.key} className="text-sm">
              {p.title} · {p.count}/{p.total}
              <progress
                className="block h-2 w-full accent-amber-300"
                max={p.total}
                value={p.count}
              />
            </label>
          ))}
        </div>
      </details>
    </div>
  );
}
