// Bem-Estar TV — estúdio de aprendizagem por palestra.
// Sequência baseada em ciência da aprendizagem, com a COMPREENSÃO DO VÍDEO no centro:
//   1 Prever  (pré-teste + confiança → atenção dirigida; hipercorreção ao revelar)
//   2 Assistir
//   3 Lembrar (flashcards com virada + SM-2, reaproveita o FlashcardDeck da Academia)
//   4 Verificar (quiz com distratores reais de outras palestras → discriminação intercalada)
//   5 Explicar (autoexplicação + conferência das ideias-chave → metacognição)
//   6 Levar   (ponte VitalOS PERMA+V — só depois da compreensão; aberta, sem nota)
// Toda a lógica vive no motor puro (engine/learning/talk-learning-engine). Aqui: só UI.

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { FlashcardDeck } from "@/app/academia/FlashcardDeck";
import { initialSchedule } from "@/engine/learning/sm2-engine";
import {
  buildLearningKit,
  calibrate,
  explanationCoverage,
  primaryDimension,
  type Confidence,
  type QuizQuestion,
  type TalkKnowledge,
} from "@/engine/learning/talk-learning-engine";
import { BRIDGE_BY_DIMENSION, LEARNING_COPY, TED_TALKS, UI } from "@/domain/bem-estar-tv/learning-content";
import type { Flashcard as DeckCard } from "@/mocks/flashcard-mock";

type Step = keyof typeof UI.steps;
const STEPS = Object.keys(UI.steps) as Step[];

const btn =
  "min-h-11 rounded-xl px-4 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50";
const btnPrimary = `${btn} bg-primary text-primary-foreground hover:opacity-90`;
const btnGhost = `${btn} border border-border bg-card text-foreground hover:bg-muted`;
const panel = "rounded-2xl border border-border bg-card p-4 sm:p-6";

function embedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const slug = url.split("/talks/")[1];
  return slug ? `https://embed.ted.com/talks/${slug}?language=pt-br` : null;
}

// ── Opções de escolha única (previsão e quiz) ─────────────────────────────────
function Choice({
  q,
  picked,
  onPick,
  locked,
}: {
  q: QuizQuestion;
  picked: string | null;
  onPick: (id: string) => void;
  locked: boolean;
}) {
  const name = useId();
  return (
    <fieldset className="space-y-2">
      <legend className="mb-3 font-medium">{q.prompt}</legend>
      {q.options.map((o) => {
        const isPicked = picked === o.id;
        const tone = !locked
          ? isPicked
            ? "border-primary bg-primary/5"
            : "border-border"
          : o.correct
            ? "border-primary bg-primary/10"
            : isPicked
              ? "border-accent bg-accent/10"
              : "border-border opacity-70";
        return (
          <label key={o.id} className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm ${tone}`}>
            <input
              type="radio"
              name={name}
              className="mt-1 size-4 accent-[var(--primary)]"
              checked={isPicked}
              disabled={locked}
              onChange={() => onPick(o.id)}
            />
            <span>
              {o.text}
              {locked && (isPicked || o.correct) && (
                <span className="mt-1 block text-xs text-muted-foreground">{o.feedback}</span>
              )}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

// ── 1 · Prever ────────────────────────────────────────────────────────────────
function PredictStep({
  q,
  onDone,
}: {
  q: QuizQuestion;
  onDone: (r: { picked: string; confidence: Confidence }) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">{UI.toolIntro}</p>
      <Choice q={q} picked={picked} onPick={setPicked} locked={false} />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{UI.confidenceQuestion}</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(UI.confidence) as Confidence[]).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={confidence === c}
              onClick={() => setConfidence(c)}
              className={confidence === c ? btnPrimary : btnGhost}
            >
              {UI.confidence[c]}
            </button>
          ))}
        </div>
      </fieldset>
      <button
        type="button"
        className={btnPrimary}
        disabled={!picked || !confidence}
        onClick={() => picked && confidence && onDone({ picked, confidence })}
      >
        {UI.confirmPrediction}
      </button>
    </div>
  );
}

// ── 2 · Assistir + revelação calibrada ──────────────────────────────────────
function WatchStep({
  talk,
  q,
  bet,
  onNext,
}: {
  talk: TalkKnowledge & { url?: string | null };
  q: QuizQuestion;
  bet: { picked: string; confidence: Confidence } | null;
  onNext: () => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const src = embedUrl(talk.url);
  const correct = bet ? !!q.options.find((o) => o.id === bet.picked)?.correct : false;
  const liveRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (revealed) liveRef.current?.focus();
  }, [revealed]);
  return (
    <div className="space-y-5">
      {src ? (
        <div className="relative aspect-video overflow-hidden rounded-xl border border-border">
          <iframe
            src={src}
            title={`${talk.title} — ${talk.speaker}`}
            className="absolute inset-0 size-full"
            allowFullScreen
            loading="lazy"
          />
        </div>
      ) : null}
      {bet && !revealed && (
        <button type="button" className={btnPrimary} onClick={() => setRevealed(true)}>
          {UI.watchedCta}
        </button>
      )}
      {bet && revealed && (
        <div ref={liveRef} tabIndex={-1} aria-live="polite" className="space-y-3 outline-none">
          <Choice q={q} picked={bet.picked} onPick={() => {}} locked />
          <p className="rounded-xl bg-muted p-3 text-sm">{UI.calibration[calibrate(correct, bet.confidence)]}</p>
          <button type="button" className={btnPrimary} onClick={onNext}>
            {UI.next}
          </button>
        </div>
      )}
      {!bet && (
        <button type="button" className={btnPrimary} onClick={onNext}>
          {UI.next}
        </button>
      )}
    </div>
  );
}

// ── 4 · Verificar ─────────────────────────────────────────────────────────────
function QuizStep({ quiz, onNext }: { quiz: QuizQuestion[]; onNext: () => void }) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [locked, setLocked] = useState(false);
  const done = i >= quiz.length;
  const score = quiz.filter((q) => q.options.find((o) => o.id === answers[q.id])?.correct).length;
  if (done)
    return (
      <div className="space-y-4" aria-live="polite">
        <p>{UI.quizDone(score, quiz.length)}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnGhost} onClick={() => (setI(0), setAnswers({}), setLocked(false))}>
            {UI.restart}
          </button>
          <button type="button" className={btnPrimary} onClick={onNext}>
            {UI.next}
          </button>
        </div>
      </div>
    );
  const q = quiz[i];
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">{UI.questionOf(i + 1, quiz.length)}</p>
      <Choice
        key={q.id}
        q={q}
        picked={answers[q.id] ?? null}
        locked={locked}
        onPick={(id) => {
          setAnswers((a) => ({ ...a, [q.id]: id }));
          setLocked(true);
        }}
      />
      {locked && (
        <button type="button" className={btnPrimary} onClick={() => (setI(i + 1), setLocked(false))}>
          {UI.next}
        </button>
      )}
    </div>
  );
}

// ── 5 · Explicar e conferir ──────────────────────────────────────────────────
function ExplainStep({ keyIdeas, onNext }: { keyIdeas: string[]; onNext: () => void }) {
  const [text, setText] = useState("");
  const [checking, setChecking] = useState(false);
  const [checked, setChecked] = useState<boolean[]>(() => keyIdeas.map(() => false));
  const [submitted, setSubmitted] = useState(false);
  const id = useId();
  const cov = explanationCoverage(checked);
  return (
    <div className="space-y-4">
      <label htmlFor={id} className="block font-medium">
        {UI.explainPrompt}
      </label>
      <textarea
        id={id}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        placeholder={UI.explainPlaceholder}
        className="w-full rounded-xl border border-border bg-background p-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
      />
      <p className="text-xs text-muted-foreground">{UI.privacy}</p>
      {!checking ? (
        <button type="button" className={btnPrimary} disabled={text.trim().length < 15} onClick={() => setChecking(true)}>
          {UI.next}
        </button>
      ) : (
        <fieldset className="space-y-2">
          <legend className="mb-2 font-medium">{UI.explainCheck}</legend>
          {keyIdeas.map((k, i) => (
            <label key={k} className="flex gap-3 rounded-xl border border-border p-3 text-sm">
              <input
                type="checkbox"
                className="mt-1 size-4 accent-[var(--primary)]"
                checked={checked[i]}
                disabled={submitted}
                onChange={() => setChecked((c) => c.map((v, j) => (j === i ? !v : v)))}
              />
              <span>{k}</span>
            </label>
          ))}
          {!submitted ? (
            <button type="button" className={btnPrimary} onClick={() => setSubmitted(true)}>
              {UI.explainSubmit}
            </button>
          ) : (
            <div className="space-y-3" aria-live="polite">
              <p className="rounded-xl bg-muted p-3 text-sm">{UI.coverage(cov.covered, cov.total)}</p>
              <button type="button" className={btnPrimary} onClick={onNext}>
                {UI.next}
              </button>
            </div>
          )}
        </fieldset>
      )}
    </div>
  );
}

// ── Estúdio ──────────────────────────────────────────────────────────────────
export function TalkLearningStudio({ talkId }: { talkId: string }) {
  const talk = TED_TALKS.find((t) => t.id === talkId) as (TalkKnowledge & { url?: string; year?: number }) | undefined;
  const kit = useMemo(() => {
    if (!talk) return null;
    try {
      return buildLearningKit(talk, TED_TALKS, LEARNING_COPY);
    } catch {
      return undefined;
    }
  }, [talk]);
  const [step, setStep] = useState<Step>("prever");
  const [bet, setBet] = useState<{ picked: string; confidence: Confidence } | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    setStep("prever");
    setBet(null);
  }, [talkId]);
  const go = (s: Step) => {
    setStep(s);
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  if (!talk) return <p className={panel}>{UI.empty}</p>;
  if (kit === undefined) return <p role="alert" className={panel}>{UI.error}</p>;
  if (!kit) return <p className={panel}>{UI.loading}</p>;

  const citation = `TED · ${talk.speaker} · “${talk.title}”${talk.year ? ` (${talk.year})` : ""}`;
  const deck = kit.flashcards.map((f) => ({
    id: f.id,
    card: { id: f.id, driverId: talk.id, driverLabel: talk.speaker, front: f.front, back: f.back, citation } as DeckCard,
    schedule: initialSchedule(),
  }));
  const bridge = BRIDGE_BY_DIMENSION[primaryDimension(talk.permaPredominant)];
  const idx = STEPS.indexOf(step);
  const nextOf = (s: Step) => () => go(STEPS[STEPS.indexOf(s) + 1] ?? s);

  return (
    <section aria-labelledby="talk-heading" className="space-y-4">
      <header>
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{UI.toolName}</p>
        <h2 id="talk-heading" className="font-serif text-xl">
          {talk.title} <span className="text-muted-foreground">— {talk.speaker}</span>
        </h2>
      </header>

      <nav aria-label={UI.toolName}>
        <ol className="flex gap-1 overflow-x-auto pb-1">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => go(s)}
                aria-current={s === step ? "step" : undefined}
                className={`${btn} min-h-9 whitespace-nowrap px-3 text-xs ${
                  s === step ? "bg-primary text-primary-foreground" : i < idx ? "bg-primary/10" : "bg-muted"
                }`}
              >
                {i + 1}. {UI.steps[s]}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className={panel}>
        <h3 ref={headingRef} tabIndex={-1} className="mb-4 text-lg font-medium outline-none">
          {UI.steps[step]}
        </h3>
        {step === "prever" && (
          <PredictStep
            q={kit.prediction}
            onDone={(r) => {
              setBet(r);
              go("assistir");
            }}
          />
        )}
        {step === "assistir" && <WatchStep talk={talk} q={kit.prediction} bet={bet} onNext={nextOf("assistir")} />}
        {step === "lembrar" && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{UI.flashHint}</p>
            <FlashcardDeck key={talk.id} cards={deck} />
            <button type="button" className={btnPrimary} onClick={nextOf("lembrar")}>
              {UI.next}
            </button>
          </div>
        )}
        {step === "verificar" && <QuizStep key={talk.id} quiz={kit.quiz} onNext={nextOf("verificar")} />}
        {step === "explicar" && <ExplainStep key={talk.id} keyIdeas={kit.keyIdeas} onNext={nextOf("explicar")} />}
        {step === "levar" && (
          <div className="space-y-3">
            <p className="text-base">{bridge ? bridge(talk) : null}</p>
            <p className="text-xs text-muted-foreground">{UI.bridgeNote}</p>
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        {UI.source}: {citation}. {UI.synthNote}
      </p>
    </section>
  );
}
