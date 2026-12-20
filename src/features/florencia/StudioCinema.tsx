import { FeedReflection } from "./CineVisit";
import { useState } from "react";
import { catalogue, dimensions, findFilms, type Film } from "./cine-search";
import { lessonBySlug, type Activity } from "./cine-activities";
import { embedUrl } from "./discoveries";
import { LearningActivity } from "./CineLab";
import { showReviewed, useStudioDemo, ready } from "./studio-demo";

const field =
  "block mt-1 w-full min-w-0 min-h-11 rounded-xl bg-background text-foreground border px-3";
const action =
  "min-h-11 rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground disabled:opacity-50";
export function StudioCinema({ onPublish }: { onPublish: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-amber-600/50 bg-card p-4 text-sm text-card-foreground">
      <button
        type="button"
        aria-expanded={open}
        className="w-full min-h-11 text-left font-serif text-xl"
        onClick={() => setOpen(!open)}
      >
        CineTED · {catalogue.length} situações de aprendizagem {open ? "−" : "+"}
      </button>
      <p>Escolha uma palestra e revise a prática que acompanhará o vídeo no feed.</p>
      {open && <Picker onPublish={onPublish} />}
    </div>
  );
}
function Picker({ onPublish }: { onPublish: () => void }) {
  const [query, setQuery] = useState("");
  const [pillar, setPillar] = useState("");
  const [slug, setSlug] = useState("");
  const results = findFilms(query, pillar);
  const film = results.find((f) => f.slug === slug) ?? results[0];
  return (
    <div className="mt-4 space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="min-w-0">
          Buscar palestra, tema ou autor
          <input
            type="search"
            className={field}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="min-w-0">
          Dimensão PERMA+V
          <select className={field} value={pillar} onChange={(e) => setPillar(e.target.value)}>
            <option value="">Todas as dimensões</option>
            {Object.entries(dimensions).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p role="status">
        {results.length
          ? results.length + " de " + catalogue.length + " palestras"
          : "Nenhuma palestra encontrada. Mude o tema ou a dimensão."}
      </p>
      {film && (
        <>
          <label className="block min-w-0">
            Palestra para revisão
            <select className={field} value={film.slug} onChange={(e) => setSlug(e.target.value)}>
              {results.map((f) => (
                <option key={f.id} value={f.slug}>
                  {f.id} · {f.title} — {f.author}
                </option>
              ))}
            </select>
          </label>
          <Review key={film.slug} film={film} onPublish={onPublish} />
        </>
      )}
    </div>
  );
}
function Review({ film, onPublish }: { film: Film; onPublish: () => void }) {
  const [checked, setChecked] = useState(false);
  const active = useStudioDemo();
  const lesson = lessonBySlug.get(film.slug);
  if (!lesson || !ready(lesson)) return <p>Roteiro indisponível para revisão.</p>;
  const running = active?.filmSlug === film.slug;
  return (
    <div className="space-y-3 rounded-xl bg-muted p-4">
      <p>
        {film.author} · {film.labels.join(" · ")}
      </p>
      <h4 className="font-serif text-xl">{lesson.title}</h4>
      <p>{lesson.scenario}</p>
      <details>
        <summary className="cursor-pointer py-3 underline">
          Revisar cartões, alternativas e aplicação
        </summary>
        {(
          [
            ["Cartões", lesson.cards],
            ["Decisões e comentários", lesson.choices],
            ["Aplicação", [lesson.transfer]],
          ] as const
        ).map(([name, rows]) => (
          <div key={name}>
            <h5 className="mt-3 font-semibold">{name}</h5>
            {rows.map(([a, b]) => (
              <div key={a} className="my-2 rounded-lg bg-card p-3">
                <strong>{a}</strong>
                <p>{b}</p>
              </div>
            ))}
          </div>
        ))}
      </details>
      <label className="flex min-h-11 gap-2 items-center">
        <input
          type="checkbox"
          checked={checked}
          disabled={running}
          onChange={(e) => setChecked(e.target.checked)}
        />
        Revisei este roteiro e a indicação da palestra
      </label>
      <button
        type="button"
        className={action}
        disabled={running || !checked}
        onClick={() => {
          if (showReviewed(lesson, checked ? lesson : null, film.slug)) {
            setChecked(false);
            onPublish();
          }
        }}
      >
        {running
          ? "Palestra no feed"
          : active
            ? "Substituir atividade do feed pelo CineTED"
            : "Exibir CineTED na demo"}
      </button>
    </div>
  );
}
export function CinemaFeed({ slug, lesson }: { slug: string; lesson: Activity }) {
  const film = catalogue.find((f) => f.slug === slug);
  const [play, setPlay] = useState(false);
  if (!film) return null;
  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-2xl bg-[#082f29] p-5 text-white">
        <p className="text-sm text-amber-200">FlorêncIA · Seleção do RH · {film.id}</p>
        <h3 className="font-serif text-2xl">
          {film.title} · {film.author}
        </h3>
        <p>
          Por que esta prática? O RH escolheu trabalhar {film.labels.join(" e ").toLowerCase()}.{" "}
          {film.practice}
        </p>
        {play && (
          <iframe
            title={film.title + " · TED"}
            className="aspect-video w-full rounded-xl bg-black"
            src={embedUrl(film)}
            allowFullScreen
            referrerPolicy="no-referrer"
          />
        )}
        <button
          type="button"
          className="min-h-11 rounded-full bg-amber-200 px-4 text-[#082f29]"
          aria-expanded={play}
          onClick={() => setPlay(!play)}
        >
          {play ? "Fechar vídeo" : "Assistir aqui com o player do TED"}
        </button>
        <p className="text-sm">
          Ao abrir, você se conecta ao TED. Pode praticar abaixo mesmo sem o vídeo.
        </p>
      </div>
      <LearningActivity lesson={lesson} reflection={<FeedReflection film={film} />} />
    </div>
  );
}
