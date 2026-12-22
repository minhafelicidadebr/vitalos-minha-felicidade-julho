import { useVisitProgress } from "./VisitProgress";
import { useState } from "react";
import { tv, episodes } from "@/domain/wellbeing-tv";
import { catalogue, dimensions, findFilms, type Film } from "./cine-search";
import { collections } from "./cine-progress";
import { Poster, posterUrl } from "./CinePoster";

export function tvFilm(id: string) {
  const legacy = episodes.find((e) => e.id === id);
  return catalogue.find(
    (f) => f.id === id || (legacy && "slug" in legacy && legacy.slug === f.slug),
  );
}
export function TvSeasons({ id, open }: { id: string; open: (id: string) => void }) {
  const current = tvFilm(id);
  const [season, setSeason] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [interest, setInterest] = useState("");
  const activeSeason = season ?? (query.trim() || interest ? "" : String(current?.batch ?? 1));
  const films = findFilms(query, interest, activeSeason);
  const { marks } = useVisitProgress();
  const candidates = films.filter((f) => f !== current && !marks.has(f.id));
  const next = candidates.find((f) => !current || f.id > current.id) ?? candidates[0];
  const field = "block w-full min-w-0 rounded-xl border bg-background px-3 min-h-11";
  function card(f: Film) {
    return (
      <button
        key={f.id}
        type="button"
        aria-pressed={f === current}
        onClick={() => open(f.id)}
        className="group flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card text-left motion-safe:transition-shadow hover:shadow-lg focus-visible:ring-2 aria-pressed:ring-2 aria-pressed:ring-primary"
      >
        <span className="w-full">
          <Poster film={f} url={posterUrl(f, {})} />
        </span>
        <span className="p-3 font-serif text-lg leading-tight">{f.title}</span>
        <span className="mt-auto px-3 pb-3 text-sm text-muted-foreground">
          {f.author}
          {marks.has(f.id) && (
            <span className="block font-semibold text-primary">✓ {tv.marked}</span>
          )}
          {f === current && " · " + tv.active}
        </span>
      </button>
    );
  }
  return (
    <section aria-label={tv.seasons} className="space-y-4 rounded-2xl bg-muted/50 p-4">
      <h2 className="font-serif text-2xl">
        {tv.seasons} · {catalogue.length} {tv.count}
      </h2>
      <div className="grid gap-3 text-sm md:grid-cols-3">
        <label>
          {tv.season}
          <select
            className={field}
            value={activeSeason}
            onChange={(e) => setSeason(e.target.value)}
          >
            <option value="">{tv.seasons}</option>
            {collections.map((c) => (
              <option key={c.batch} value={c.batch}>
                {c.batch} · {c.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          {tv.interest}
          <select
            className={field}
            value={interest}
            onChange={(e) => {
              setInterest(e.target.value);
              setSeason(null);
            }}
          >
            <option value="">{tv.all}</option>
            {Object.entries(dimensions).map(([key, name]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {tv.search}
          <input
            className={field}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSeason(null);
            }}
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span role="status">
          {films.length === 1 ? tv.single : films.length ? films.length + " " + tv.count : tv.empty}
        </span>
        <button
          className="min-h-11 underline"
          type="button"
          onClick={() => {
            setInterest("");
            setSeason(null);
            setQuery("");
          }}
        >
          {tv.clear}
        </button>
      </div>
      {next && (
        <button
          type="button"
          onClick={() => open(next.id)}
          className="block min-h-11 w-full rounded-xl bg-primary px-4 py-3 text-left text-primary-foreground"
        >
          <span className="block text-sm">
            {interest
              ? tv.reason + " " + dimensions[interest as keyof typeof dimensions]
              : current?.batch === next.batch
                ? tv.same
                : tv.next}
          </span>
          <strong>{next.title} →</strong>
        </button>
      )}
      <div
        className="grid max-h-[26rem] grid-cols-1 gap-4 overflow-auto p-1 sm:grid-cols-2 lg:grid-cols-5"
        key={activeSeason + interest + query}
      >
        {films.map(card)}
      </div>
    </section>
  );
}
