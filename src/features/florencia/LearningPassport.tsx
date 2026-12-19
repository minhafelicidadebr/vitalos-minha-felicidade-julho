import "./passport.css";
import { useState } from "react";
import { Check, Compass, Award } from "lucide-react";
import { passportText as copy, recognition as labels } from "@/domain/cine-lessons";
import { themes } from "./discoveries";

const slots = themes.flatMap((theme, i) => theme.items.map((item, j) => ({ item, i, j })));
const arc = 360 / slots.length;
const colors = ["#105441", "#cd982f", "#277570"];
const wheel = slots
  .map((slot, n) => colors[slot.i] + " " + n * arc + "deg " + (n + 1) * arc + "deg")
  .join(",");
export function LearningPassport({
  done,
  onChoose,
}: {
  done: readonly string[];
  onChoose: (theme: number, index: number) => void;
}) {
  const pending = slots.filter((s) => !done.includes(s.item.id));
  const count = slots.length - pending.length;
  const [spin, setSpin] = useState({ turn: 0, index: -1 });
  const selected = slots[spin.index];
  const suggestion = selected && pending.includes(selected) ? selected : null;
  const mode = (spin.turn + 2) % labels.modes.length;
  const angle = spin.turn * 720 - (Math.max(0, spin.index) + 0.5) * arc;
  function draw() {
    const pool = pending.length > 1 ? pending.filter((s) => s !== selected) : pending;
    const result = pool[Math.floor(Math.random() * pool.length)];
    if (result) setSpin({ turn: spin.turn + 1, index: slots.indexOf(result) });
  }
  return (
    <section
      aria-label={copy.title}
      className="rounded-3xl border border-primary/25 bg-gradient-to-br from-card to-primary/5 p-5"
    >
      <header className="aft-banner -mx-5 -mt-5 mb-4 flex flex-col items-start justify-center gap-2 rounded-t-3xl px-5 py-5 sm:px-8">
        <span className="text-xs font-semibold uppercase tracking-[.16em] text-amber-200">
          {copy.kicker}
        </span>
        <h2 className="max-w-[12ch] font-serif text-3xl leading-none sm:text-4xl">{copy.title}</h2>
        <span className="mt-1 flex items-center gap-3 text-sm font-semibold">
          <span className="h-1.5 w-28 overflow-hidden rounded-full bg-white/30">
            <span
              className="block h-full bg-amber-300"
              style={{ width: (count / slots.length) * 100 + "%" }}
            />
          </span>
          {count} / {slots.length}
        </span>
      </header>
      <p className="mt-2 text-xs text-muted-foreground">{copy.notice}</p>
      <div className="mt-5 grid items-center gap-5 sm:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          <p aria-live="polite" className="font-medium">
            {!count ? copy.empty : pending.length ? copy.earned : copy.complete}
          </p>
          {themes.map((t) => (
            <div key={t.name} className="flex flex-wrap items-center gap-1.5">
              <span className="w-full text-xs uppercase tracking-wide text-muted-foreground md:w-24">
                {t.name}
              </span>
              {t.items.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => onChoose(themes.indexOf(t), t.items.indexOf(item))}
                  className="inline-flex min-h-11 items-center gap-1 rounded-xl border bg-card px-2 text-sm data-[marked=true]:border-primary data-[marked=true]:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring"
                  data-marked={done.includes(item.id)}
                >
                  {done.includes(item.id) && (
                    <>
                      <Check aria-hidden className="size-4" />
                      <span className="sr-only">{copy.earned} · </span>
                    </>
                  )}
                  {item.topic}
                </button>
              ))}
            </div>
          ))}
        </div>
        {pending.length > 0 && (
          <div className="flex flex-col items-center gap-2 sm:w-56">
            <div aria-hidden="true" className="aft-rim">
              <div
                className="aft-face"
                style={{
                  background: "conic-gradient(" + wheel + ")",
                  transform: `rotate(${angle}deg)`,
                }}
              >
                {slots.map((s, n) => {
                  const offset = (n + 0.5) * arc;
                  return (
                    <span
                      className="aft-orbit"
                      key={s.item.id}
                      style={{ transform: `rotate(${offset}deg) translateY(-66px)` }}
                    >
                      <span style={{ transform: `rotate(${-angle - offset}deg)` }}>{n + 1}</span>
                    </span>
                  );
                })}
              </div>
              <span className="aft-hub">
                <Compass size={32} />
              </span>
              <svg className="aft-pin" width="26" height="32" viewBox="0 0 26 32">
                <path d="M2 2H24L13 29Z" fill="#123d32" stroke="#ffe4a0" strokeWidth="2" />
              </svg>
            </div>
            <button
              type="button"
              onClick={draw}
              className="min-h-11 rounded-full bg-primary px-8 shadow-md motion-safe:transition-transform active:translate-y-0.5 font-semibold text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              {copy.spin}
            </button>
            <div aria-live="polite" className="text-center text-sm">
              {suggestion ? (
                <button
                  type="button"
                  onClick={() => onChoose(suggestion.i, suggestion.j)}
                  className="min-h-11 font-semibold underline"
                >
                  {copy.open} {spin.index + 1} · {suggestion.item.topic}
                </button>
              ) : (
                copy.offer
              )}
            </div>
          </div>
        )}
      </div>
      {suggestion && (
        <aside aria-live="polite" className="mt-4 rounded-xl border-l-4 border-primary bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {labels.guide}
          </p>
          <h3 className="my-1 font-serif text-lg">
            {labels.modes[mode]} · {suggestion.item.topic}
          </h3>
          {mode !== 0 && (
            <p className="mb-2 text-sm">{mode === 1 ? labels.invite : labels.transfer}</p>
          )}
          <p>{mode === 1 ? suggestion.item.question : suggestion.item.exercise}</p>
        </aside>
      )}
      <div className="mt-5 border-t pt-4">
        <p className="text-sm text-muted-foreground">{labels.rule}</p>
        <div className="mt-3 grid grid-cols-3 gap-2" aria-live="polite">
          {themes.map((t) => {
            const n = t.items.filter((x) => done.includes(x.id)).length;
            const earned = n === t.items.length;
            return (
              <div
                key={t.name}
                data-earned={earned}
                className="flex min-w-0 flex-col items-center gap-1 rounded-xl border border-dashed p-2 text-center text-xs data-[earned=true]:border-solid data-[earned=true]:border-primary data-[earned=true]:bg-primary/10"
              >
                <Award
                  aria-hidden
                  className={earned ? "size-8 text-primary" : "size-8 text-muted-foreground"}
                />
                <strong>{t.name}</strong>
                <span>{earned ? labels.badge : n + " / " + t.items.length}</span>
              </div>
            );
          })}
        </div>
        {count > 0 && (
          <details className="mt-3 rounded-xl border bg-card p-3">
            <summary className="cursor-pointer py-3 font-serif text-lg focus-visible:ring-2">
              {labels.statement}
            </summary>
            <p className="text-sm">{labels.scope}</p>
            <ul className="mt-3 list-inside list-disc text-sm">
              {slots
                .filter((s) => done.includes(s.item.id))
                .map(({ item }) => (
                  <li key={item.id}>
                    {item.topic} · {item.title}
                  </li>
                ))}
            </ul>
          </details>
        )}
      </div>
    </section>
  );
}
