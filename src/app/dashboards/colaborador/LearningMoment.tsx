import landscape from "@/assets/academia/academia-viva-hero.webp";
import { useState } from "react";
import { HeartHandshake, Lightbulb, Shuffle, Waypoints } from "lucide-react";
import { practices as ideas } from "@/app/academia/quick-practices";
import { editionState, editionLabels } from "@/app/academia/quick-practice-policy";
import { practiceReview } from "@/app/academia/quick-practice-review";
import { todayInSaoPaulo } from "@/lib/ivo/local-date";
import { practices } from "@/features/florencia/practices";
import { PracticePair } from "@/features/florencia/PracticePair";
import { PracticeBreak } from "./PracticeBreak";

const modes = [
  { minutes: 1, label: "Uma ideia", icon: Lightbulb },
  { minutes: 2, label: "Decisões", icon: Waypoints },
  { minutes: 5, label: "Gratidão", icon: HeartHandshake },
] as const;

export function LearningMoment({ continuation }: { continuation?: import("react").ReactNode }) {
  const [mode, setMode] = useState<1 | 2 | 5>(1);
  return (
    <section
      aria-label="Aprender com a FlorêncIA"
      className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card text-sm text-card-foreground shadow-sm [overflow-wrap:anywhere]"
    >
      <div className="relative isolate overflow-hidden bg-[#103e3e] p-5 text-white sm:p-6">
        {continuation ? (
          <>
            <img
              src={landscape}
              alt=""
              className="absolute inset-0 -z-20 size-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-gradient-to-r from-[#042b25] via-[#042b25]/85 to-[#042b25]/20"
            />
          </>
        ) : (
          <svg
            aria-hidden="true"
            className="absolute bottom-0 right-0 -z-10 h-full w-2/5"
            viewBox="0 0 240 140"
            preserveAspectRatio="xMaxYMax meet"
          >
            <circle cx="158" cy="77" r="69" fill="none" stroke="#8bcdc0" strokeDasharray="2 7" />
            <circle cx="158" cy="77" r="52" fill="#ffdd88" opacity=".12" />
            <circle
              cx="158"
              cy="77"
              r="37"
              fill="#ffda83"
              className="motion-safe:transition-transform motion-safe:duration-500"
              style={{ transform: "translateY(" + (5 - mode) * 4 + "px)" }}
            />
            <path d="M0 140Q65 72 146 101T260 66V140H0" fill="#419889" />
            <path d="M20 140Q146 139 191 91T260 79V140" fill="#23695f" />
            <path d="M66 140Q118 112 160 119T250 91" fill="none" stroke="#92d6bb" strokeWidth="2" />
          </svg>
        )}
        <p className="text-xs font-semibold tracking-wide text-[#a5e4d0]">Academia · FlorêncIA</p>
        <h2 className="mt-2 max-w-[80%] font-serif text-2xl leading-tight sm:text-3xl">
          {continuation ? "Seu momento de florescer" : "Quanto tempo você tem?"}
        </h2>
        <p className="mt-2 max-w-[65%] text-sm text-white/90">
          Ciência da felicidade no trabalho · tempos estimados
        </p>
      </div>
      <div className="space-y-4 p-3 sm:p-5">
        <div role="group" aria-label="Tempo e atividade" className="grid grid-cols-3 gap-2">
          {modes.map(({ minutes, label, icon: Icon }) => (
            <button
              key={minutes}
              type="button"
              aria-pressed={mode === minutes}
              onClick={() => setMode(minutes)}
              className="flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-border px-1 py-2 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary motion-safe:transition-colors sm:flex-row sm:gap-2"
            >
              <Icon aria-hidden className="size-4 shrink-0" />
              <strong>{minutes} min</strong>
              <span className="text-xs">{label}</span>
            </button>
          ))}
        </div>
        <div hidden={mode !== 1}>
          <DailyIdea />
        </div>
        <div hidden={mode !== 2}>
          <PracticeBreak />
        </div>
        <div hidden={mode !== 5}>
          <Gratitude />
        </div>
        {continuation}
      </div>
    </section>
  );
}
function DailyIdea() {
  const [index, next] = useState(
    () => Math.floor(Date.parse(todayInSaoPaulo()) / 86400000) % ideas.length,
  );
  const idea = ideas[index]!;
  const review = practiceReview(idea.topic);
  const state = review ? editionState(review.id + "@" + review.version) : "invalid";
  return (
    <>
      <div aria-live="polite" aria-atomic="true" className="space-y-2">
        <p className="font-medium text-primary">Para experimentar hoje · {idea.topic}</p>
        <h3 className="font-serif text-xl leading-tight">{idea.title}</h3>
        {state === "review" || state === "approved" ? (
          <p className="leading-relaxed">{idea.apply}</p>
        ) : null}
        <p className="text-xs leading-relaxed text-muted-foreground">
          {editionLabels[state]} · Rodízio diário da Academia, sem uso de respostas pessoais.
        </p>
      </div>
      <button
        type="button"
        onClick={() => next((i) => (i + 1) % ideas.length)}
        className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-3 font-medium focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Shuffle className="size-4" aria-hidden />
        Outra ideia
      </button>
    </>
  );
}
const examples = {
  Ajuda:
    "Agradeço por organizar a passagem de turno. Com o resumo, consegui retomar o atendimento sem pedir tudo de novo.",
  Escuta:
    "Agradeço por ouvir minha ideia até o fim. Sua pergunta me ajudou a explicar o que eu precisava.",
  Clareza:
    "Agradeço por sinalizar a mudança de prazo. Consegui reorganizar as entregas com antecedência.",
};
function Gratitude() {
  const [topic, setTopic] = useState<keyof typeof examples>("Ajuda");
  return (
    <div className="space-y-3">
      <p className="font-medium">O que alguém fez que facilitou o seu dia?</p>
      <p>
        Treine com dois casos da Academia e experimente transformar um gesto em agradecimento. Suas
        escolhas ficam nesta tela.
      </p>
      <PracticePair lesson={practices.wellbeing} />
      <details className="rounded-xl border border-border p-3">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold focus-visible:ring-2 focus-visible:ring-ring">
          Ensaiar um Kudo em particular
        </summary>
        <p>
          Escolha um gesto e veja como explicar o efeito dele. São exemplos fictícios. Nada é
          enviado.
        </p>
        <div className="my-2 flex flex-wrap gap-2">
          {(Object.keys(examples) as Array<keyof typeof examples>).map((key) => (
            <button
              type="button"
              key={key}
              onClick={() => setTopic(key)}
              aria-pressed={topic === key}
              className="min-h-11 rounded-full border px-3 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {key}
            </button>
          ))}
        </div>
        <blockquote aria-live="polite" className="rounded-xl bg-primary/10 p-4 font-serif text-lg">
          {examples[topic]}
        </blockquote>
        <p className="mt-3">
          Leve para sua rotina · Use suas palavras em uma conversa privada. Antes de compartilhar
          com o grupo, pergunte se a pessoa se sente confortável.
        </p>
      </details>
    </div>
  );
}
