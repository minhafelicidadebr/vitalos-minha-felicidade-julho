import { useState } from "react";
import { controls, lessons } from "@/domain/cine-lessons";

const button =
  "min-h-11 rounded-xl border border-border bg-card px-4 py-2 text-left text-sm font-medium transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:bg-primary/10";

export function CineLab({ slug }: { slug: string }) {
  return <Activity key={slug} slug={slug} />;
}
function Activity({ slug }: { slug: string }) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const lesson = lessons.find((item) => item.slug === slug);
  if (!lesson) return null;
  const card = lesson.cards[index];
  return (
    <section
      aria-label={lesson.title}
      className="space-y-3 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-card p-4"
    >
      <h3 className="font-serif text-xl">{lesson.title}</h3>
      <p className="text-sm text-muted-foreground">{controls.intro}</p>
      {card ? (
        <>
          <div aria-live="polite" aria-atomic="true" className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider">
              {controls.progress(index + 1, lesson.cards.length)}
            </p>
            <p className="font-semibold">{card[0]}</p>
            {shown && <p>{card[1]}</p>}
          </div>
          <button
            type="button"
            className={button}
            onClick={() => {
              if (shown) {
                setIndex(index + 1);
                setShown(false);
              } else setShown(true);
            }}
          >
            {!shown
              ? controls.reveal
              : index === lesson.cards.length - 1
                ? controls.challenge
                : controls.next}
          </button>
        </>
      ) : (
        <>
          <fieldset className="grid gap-2">
            <legend className="mb-3 font-semibold">{lesson.scenario}</legend>
            {lesson.choices.map(([label], i) => (
              <button
                key={label}
                type="button"
                className={button}
                aria-pressed={choice === i}
                onClick={() => setChoice(i)}
              >
                {label}
              </button>
            ))}
          </fieldset>
          <p role="status" className="text-sm">
            {choice !== null && lesson.choices[choice][1]}
          </p>
          <button
            type="button"
            className={button}
            onClick={() => {
              setIndex(0);
              setChoice(null);
            }}
          >
            {controls.restart}
          </button>
        </>
      )}
    </section>
  );
}
