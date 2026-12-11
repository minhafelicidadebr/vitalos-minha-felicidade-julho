import { useState } from "react";
import { Flag, Gift, Sparkles, Target } from "lucide-react";
import { InstructionalDialog } from "@/components/ui/InstructionalDialog";
import { offers } from "@/app/academia/lojinha-offers";
import {
  actors,
  canContribute,
  challenges,
  progressFor,
  type Actor,
  type Challenge,
} from "@/engine/game/cooperative-challenges";
import { STAGE_LABEL, type RadarStage } from "@/engine/game/game-radar";
import { gameScienceId } from "./game-science";
import "./challenge-feedback.css";

import { useDemoParticipants, recordDemoContribution } from "./challenge-demo-progress";
const scopes = {
  pessoal: "Desafio individual",
  equipe: "Exclusivo do Atendimento",
  aberto: "Aberto a outras equipes",
};

function ChallengeProgress({ challenge: c, actor }: { challenge: Challenge; actor: Actor }) {
  const list = useDemoParticipants(c.id);
  const progress = progressFor(c, actor, list);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-1 text-sm">
        <strong>
          {progress.current} de {c.target} {c.unit}
        </strong>
        <span>{progress.remaining ? `Para a meta: +${progress.remaining}` : "Meta alcançada"}</span>
      </div>
      <div
        role="progressbar"
        aria-label={c.title}
        aria-valuemin={0}
        aria-valuemax={c.target}
        aria-valuenow={progress.current}
        aria-valuetext={`${progress.current} de ${c.target} ${c.unit}`}
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-primary motion-safe:transition-[width] motion-safe:duration-500"
          style={{ width: `${(100 * progress.current) / c.target}%` }}
        />
      </div>
    </div>
  );
}

function ChallengeRule({
  challenge: c,
  actor,
  onActor,
}: {
  challenge: Challenge;
  actor: Actor;
  onActor: (a: Actor) => void;
}) {
  const list = useDemoParticipants(c.id);
  const state = progressFor(c, actor, list);
  const [celebrated, setCelebrated] = useState(false);
  const benefit = offers.find((o) => o.id === c.offer);
  function simulate() {
    if (recordDemoContribution(c, actor)) setCelebrated(true);
  }
  return (
    <InstructionalDialog
      label="Explorar desafio"
      title={c.title}
      eyebrow={`Simulação · ${STAGE_LABEL[c.stage]}`}
      icon={Flag}
    >
      <p className="font-semibold text-primary">{scopes[c.scope]}</p>
      <p>{c.activity}</p>
      <div className="space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-4">
        <h3 className="flex items-center gap-2 font-semibold">
          <Gift size={18} aria-hidden />
          {benefit?.title ?? "Marco da equipe"}
        </h3>
        <p>Quem recebe: {c.beneficiary}.</p>
        <p>{c.delivery}</p>
      </div>
      <label className="grid gap-1 text-sm font-semibold">
        Experimentar como
        <select
          value={actor}
          onChange={(e) => {
            onActor(e.target.value as Actor);
            setCelebrated(false);
          }}
          className="min-h-11 w-full rounded-lg border border-border bg-background px-3"
        >
          {Object.entries(actors).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <ChallengeProgress challenge={c} actor={actor} />
      <p className="text-sm">
        Cada perfil elegível pode simular uma conclusão neste ciclo. Ela soma {c.increment} {c.unit}{" "}
        à meta. O exercício fica nesta aba.
      </p>
      <button
        type="button"
        disabled={!canContribute(c, actor) || state.recorded || !state.remaining}
        onClick={simulate}
        className="min-h-11 rounded-xl bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:bg-muted disabled:text-muted-foreground"
      >
        {!canContribute(c, actor)
          ? "Disponível para o Atendimento"
          : state.recorded
            ? "Contribuição registrada"
            : !state.remaining
              ? "Ciclo concluído"
              : "Simular conclusão da atividade"}
      </button>
      <div role="status" className="relative overflow-hidden text-sm font-semibold">
        {state.recorded && (
          <p className="rounded-lg bg-primary/10 p-3">
            <Sparkles size={16} className="mr-2 inline" aria-hidden />
            {state.remaining
              ? `Muito bem! Sua prática contou. Faltam ${state.remaining} ${c.unit}.`
              : "Muito bem! A meta foi alcançada. Confira acima como acompanhar o próximo passo."}
          </p>
        )}
        {celebrated && state.recorded && (
          <span aria-hidden className="challenge-sparks">
            ✦ · ✧ · ✦
          </span>
        )}
      </div>
    </InstructionalDialog>
  );
}

/** Voluntary attribution after a completed demo case, using the same cycle limit as the panel. */
export function PracticeContribution() {
  const challenge = challenges.find((c) => c.id === "oficina-musica")!;
  const actor = "atendimento";
  const state = progressFor(challenge, actor, useDemoParticipants(challenge.id));
  const [justRecorded, setJustRecorded] = useState(false);
  return (
    <div className="w-full space-y-2 border-t border-primary/20 pt-3">
      <p className="text-sm">Desafio da oficina de música · perfil demonstrativo do Atendimento</p>
      <button
        type="button"
        disabled={state.recorded || !state.remaining}
        className="min-h-11 rounded-xl border border-primary/35 px-3 text-sm font-semibold disabled:text-muted-foreground"
        onClick={() => setJustRecorded(recordDemoContribution(challenge, actor))}
      >
        {state.recorded
          ? "Sua prática já contou neste ciclo"
          : "Somar minha prática à meta demonstrativa"}
      </button>
      <div role="status" className="relative overflow-hidden">
        {justRecorded && (
          <>
            <p>
              Muito bem! Sua revisão somou {challenge.increment} FT ao grupo. Faltam{" "}
              {state.remaining} FT para a oficina.
            </p>
            <span aria-hidden className="challenge-sparks">
              ✦ · ✧ · ✦
            </span>
          </>
        )}
      </div>
    </div>
  );
}

export function OfferChallenge({ offerId }: { offerId: string }) {
  const c = challenges.find((item) => item.offer === offerId);
  const [actor, setActor] = useState<Actor>("atendimento");
  return c ? (
    <div className="space-y-1">
      <p className="text-sm">Desafio vinculado · {c.title}</p>
      <ChallengeRule challenge={c} actor={actor} onActor={setActor} />
    </div>
  ) : (
    <p className="text-sm text-muted-foreground">Escolha livre · sem desafio obrigatório.</p>
  );
}

export function ChallengePanel({
  stage,
  scienceHref = `/vitrine#${gameScienceId}`,
}: {
  stage?: RadarStage;
  scienceHref?: string;
}) {
  const [selected, setSelected] = useState("");
  const [actor, setActor] = useState<Actor>("atendimento");
  const available = challenges.filter((c) => !stage || c.stage === stage);
  const c = available.find((item) => item.id === selected) ?? available[0];
  if (!c) return null;
  return (
    <section
      id="painel-desafios"
      tabIndex={-1}
      aria-label="Painel de desafios"
      className="my-4 grid min-w-0 scroll-mt-24 gap-4 rounded-2xl border border-primary/30 bg-card p-4 sm:p-5 lg:grid-cols-2"
    >
      <div className="space-y-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-primary">
          <Target size={18} aria-hidden />
          Game da Felicidade · demonstração
        </p>
        <h2 className="font-serif text-2xl">Painel de desafios</h2>
        <a
          href={scienceHref}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4"
        >
          Conhecer a base científica
        </a>
        <label className="grid gap-1 text-sm">
          Escolha um desafio
          <select
            className="min-h-11 w-full rounded-xl border border-border bg-background px-2"
            value={c.id}
            onChange={(e) => setSelected(e.target.value)}
          >
            {available.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid min-w-0 content-center justify-items-stretch gap-3">
        <p className="text-sm">
          {scopes[c.scope]} · {offers.find((o) => o.id === c.offer)?.title ?? "Missão sem oferta"}
        </p>
        <ChallengeProgress challenge={c} actor={actor} />
        <div>
          <ChallengeRule key={c.id} challenge={c} actor={actor} onActor={setActor} />
        </div>
      </div>
    </section>
  );
}
