import { tv } from "@/domain/wellbeing-tv";
import { useCinemaVisit } from "./CineVisit";
import { progress } from "./cine-progress";
import type { Film } from "./cine-search";
import { Statement } from "./Statement";
import { ImpactWheel } from "./ImpactWheel";
import { useWheelSound } from "./useWheelSound";
import { Award } from "lucide-react";

export function TvReflection({ film, open }: { film: Film; open: (id: string) => void }) {
  const { marks, toggleMark, cards, setCards } = useCinemaVisit();
  const { stamps, earned, count } = progress(marks);
  const stamp = stamps[film.batch - 1]!;
  const sound = useWheelSound(false);
  return (
    <section
      aria-label={tv.passport}
      className="space-y-4 rounded-2xl bg-gradient-to-br from-emerald-950 via-teal-950 to-black p-5 text-white sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-serif text-2xl text-amber-200">
          <Award aria-hidden />
          {tv.passport}
        </h2>
        <span role="status">
          {count}/45 {tv.done} · {earned}/9 {tv.badges}
        </span>
      </div>
      <p>
        {stamp.title} · {stamp.count}/5
      </p>
      <div className="flex gap-2" aria-hidden>
        {stamp.films.map((f) => (
          <span
            key={f.id}
            className={
              "h-2 flex-1 rounded-full motion-safe:transition-colors " +
              (marks.has(f.id) ? "bg-amber-300" : "bg-white/25")
            }
          />
        ))}
      </div>
      <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-white/30 p-3">
        <input
          type="checkbox"
          className="size-5 shrink-0 accent-amber-300"
          checked={marks.has(film.id)}
          onChange={() => toggleMark(film)}
        />
        {tv.mark}
      </label>
      <p className="text-sm text-white/85">{tv.note}</p>
      {stamp.earned && (
        <>
          <Statement done={[...marks]} batch={stamp.batch} />
          <button
            type="button"
            className="min-h-11 underline aria-pressed:text-amber-200"
            aria-pressed={sound.enabled}
            onClick={sound.toggle}
          >
            {tv.sound}
          </button>
          <ImpactWheel
            film={film}
            marks={marks}
            play={sound.play}
            visit={(f) => open(f.id)}
            saved={cards.has(film.id)}
            toggle={() =>
              setCards((old) => {
                const updated = new Set(old);
                if (!updated.delete(film.id)) updated.add(film.id);
                return updated;
              })
            }
          />
        </>
      )}
    </section>
  );
}
