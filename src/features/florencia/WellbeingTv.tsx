import { useState } from "react";
import { episodes, tv } from "@/domain/wellbeing-tv";
import { CineLab } from "./CineLab";
import { TedPlayer } from "./TedPlayer";
import { catalogue } from "./cine-search";
import { embedUrl } from "./discoveries";
import { Poster, posterUrl } from "./CinePoster";

export function WellbeingTv({ id }: { id: string }) {
  const ep = episodes.find((e) => e.id === id);
  if (!ep) return <p role="status">{tv.missing}</p>;
  return <Episode key={ep.id} ep={ep} />;
}
function Episode({ ep }: { ep: (typeof episodes)[number] }) {
  const [playing, setPlaying] = useState(false);
  const [answer, choose] = useState<number>();
  const film = "slug" in ep && catalogue.find((f) => f.slug === ep.slug);
  const button =
    "min-h-11 rounded-xl border px-4 py-2 text-left hover:bg-accent focus-visible:ring-2 aria-pressed:border-primary";
  return (
    <article className="space-y-4 rounded-2xl border bg-card p-4 sm:p-6">
      <h2 className="font-serif text-2xl">{ep.title}</h2>
      <p>{ep.scene}</p>
      {film ? (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <div className="min-w-0 space-y-3">
            <p className="font-semibold">
              {film.title} · {film.author}
            </p>
            {playing ? (
              <TedPlayer src={embedUrl(film)} title={film.title + " · TED"} />
            ) : (
              <Poster film={film} url={posterUrl(film, {})} />
            )}
            <button
              type="button"
              aria-expanded={playing}
              className={button}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? tv.close : tv.play}
            </button>
            <p className="text-sm">{tv.watch}</p>
          </div>
          <div className="min-w-0">
            <CineLab slug={film.slug} />
          </div>
        </div>
      ) : "choices" in ep ? (
        <fieldset className="grid gap-3">
          <legend className="mb-3 font-semibold">{tv.decision}</legend>
          {ep.choices.map(([label], i) => (
            <button
              type="button"
              key={label}
              className={button}
              aria-pressed={answer === i}
              onClick={() => choose(i)}
            >
              {label}
            </button>
          ))}
          <div role="status">
            {answer !== undefined && (
              <>
                <p>{ep.choices[answer]?.[1]}</p>
                <h3 className="mt-4 font-semibold">{tv.practice}</h3>
                <p>{ep.practice}</p>
              </>
            )}
          </div>
        </fieldset>
      ) : (
        <p>{tv.missing}</p>
      )}
    </article>
  );
}
