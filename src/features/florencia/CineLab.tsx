import { TransferCheck } from "./TransferCheck";
import { useState } from "react";
import { controls } from "@/domain/cine-lessons";

import { lessonBySlug, type Activity } from "./cine-activities";
const button =
  "min-h-11 rounded-xl border border-border bg-card px-4 py-2 text-left text-sm font-medium transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:bg-primary/10";

export function CineLab({ slug }: { slug: string }) {
  const lesson = lessonBySlug.get(slug);
  return lesson ? <LearningActivity key={slug} lesson={lesson} /> : null;
}
export function LearningActivity({
  lesson,
  guide = controls.guide,
  studio = false,
  reflection,
}: {
  lesson: Activity;
  guide?: string;
  studio?: boolean;
  reflection?: import("react").ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);

  const card = lesson.cards[index];
  return (
    <section
      aria-label={lesson.title}
      className="min-w-0 [overflow-wrap:anywhere] space-y-3 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-card p-4"
    >
      <h3 className="font-serif text-xl">{lesson.title}</h3>
      {studio && (
        <p className="rounded-xl bg-primary/10 p-3 text-sm">
          <strong>Seu objetivo</strong> ·{" "}
          {lesson.objective ??
            "Reconstruir três ações na ordem e decidir como retomar o trabalho após uma interrupção."}
        </p>
      )}
      <p className="text-sm text-muted-foreground">{controls.intro}</p>
      {card ? (
        <>
          <div aria-live="polite" aria-atomic="true" className="cine-study" key={index}>
            <div className="cine-face" key={String(shown)}>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#ffda86]">
                {controls.progress(index + 1, lesson.cards.length)}
              </span>
              <p className={shown ? "font-semibold" : "font-serif text-2xl leading-tight"}>
                {card[0]}
              </p>
              {shown && (
                <p className="border-t border-white/25 pt-3 text-sm leading-relaxed">{card[1]}</p>
              )}
              <span aria-hidden="true" className="flex gap-1">
                {lesson.cards.map(([key], i) => (
                  <span
                    key={key}
                    className={`h-1 w-7 rounded-full ${i <= index ? "bg-[#ffda86]" : "bg-white/25"}`}
                  />
                ))}
              </span>
            </div>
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
          <fieldset className="grid min-w-0 gap-2">
            <legend className="mb-3 font-semibold">{lesson.scenario}</legend>
            {lesson.choices.map(([label], i) => (
              <button
                key={label}
                type="button"
                className={button}
                aria-pressed={choice === i}
                onClick={() => {
                  setChoice(i);
                }}
              >
                {label}
              </button>
            ))}
          </fieldset>
          <div
            className={
              choice === null ? "" : "rounded-xl border-l-4 border-amber-500 bg-card p-4 space-y-2"
            }
          >
            {choice !== null && <p className="text-sm font-semibold">{guide}</p>}
            <p role="status" className="text-sm">
              {choice !== null && lesson.choices[choice][1]}
            </p>
            {choice !== null && (
              <div key={choice} className="space-y-2 pt-2 text-sm">
                {studio && !lesson.objective && <TransferCheck lesson={lesson} />}
                <h4 className="font-serif text-lg">{controls.transfer}</h4>
                <p>{lesson.transfer[0]}</p>
                <details>
                  <summary className="min-h-11 cursor-pointer py-3 font-semibold underline">
                    {controls.example}
                  </summary>
                  <p>{lesson.transfer[1]}</p>
                </details>
                {reflection}
              </div>
            )}
          </div>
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
