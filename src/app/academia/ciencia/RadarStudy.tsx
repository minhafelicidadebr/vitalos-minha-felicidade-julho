// Estudo 1 · Radar de Atenção (Q1). Prever → experimentar → comparar → aplicar → revisão de transferência.
import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ClipboardList, Microscope, Search } from "lucide-react";
import {
  completeActivity,
  updateActivity,
  type ProgressDoc,
} from "@/engine/learning/study-progress";
import { CATALOG, RADAR, ROLE_LABEL, type StudyRole } from "@/domain/academia/ciencia-em-pratica";
import {
  ChoiceList,
  EvidenceDialog,
  StageLinks,
  StepHeader,
  StudyOpening,
  primaryBtn,
  secondaryBtn,
} from "./StudyParts";

const record = CATALOG.find((c) => c.id === "radar-atencao")!;
const ROLES: StudyRole[] = ["colaborador", "lideranca", "rh", "sst"];
const TOTAL = 4;

export function RadarStudy({
  doc,
  save,
  role,
  now,
  mode,
  onExit,
}: {
  doc: ProgressDoc;
  save: (d: ProgressDoc) => void;
  role: StudyRole | null;
  now: () => Date;
  mode: "study" | "review";
  onExit: () => void;
}) {
  const a = doc.activities[record.id];
  const step = mode === "review" ? 99 : (a?.step ?? 0);
  const choices = a?.choices ?? {};
  const perspective = (choices.perspective as StudyRole | undefined) ?? role ?? "colaborador";
  const heading = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (step > 0) heading.current?.focus();
  }, [step]);

  const set = (patch: Record<string, string>) =>
    save(updateActivity(doc, record.id, { choices: patch }, now()));
  const go = (s: number) => save(updateActivity(doc, record.id, { step: s }, now()));

  if (step === 0 && mode === "study")
    return (
      <StudyOpening
        record={record}
        situation={RADAR.situation}
        primaryLabel="Examinar o caso"
        onStart={() => go(1)}
        why={[
          { title: "O que você vai praticar", text: RADAR.why.practice },
          { title: "Como isso ajuda no Q1", text: RADAR.why.q1 },
          { title: "O que o estudo permite concluir", text: RADAR.why.allows },
        ]}
      />
    );

  const nav = (
    prev: number | null,
    next: (() => void) | null,
    nextLabel = "Continuar",
    disabled = false,
  ) => (
    <div className="flex flex-wrap gap-2 pt-2">
      {prev !== null && (
        <button type="button" className={secondaryBtn} onClick={() => go(prev)}>
          <ArrowLeft aria-hidden="true" className="size-4" /> Voltar
        </button>
      )}
      {next && (
        <button type="button" className={primaryBtn} onClick={next} disabled={disabled}>
          {nextLabel} <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      )}
    </div>
  );

  return (
    <section
      data-ciencia
      aria-labelledby="radar-title"
      className="space-y-4 rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-7"
    >
      <div ref={heading} tabIndex={-1} className="outline-none">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Radar de Atenção · caso fictício
        </p>
        <h2 id="radar-title" className="font-serif text-2xl">
          {record.question}
        </h2>
      </div>

      {step === 1 && (
        <div className="space-y-3">
          <StepHeader step={1} total={TOTAL} title="Prever" />
          <p className="text-sm text-muted-foreground">{RADAR.situation}</p>
          <ChoiceList
            name="radar-predict"
            legend={RADAR.predict.prompt}
            choices={RADAR.predict.choices}
            selected={choices.predict}
            onSelect={(id) => set({ predict: id })}
          />
          {nav(0, () => go(2), "Experimentar cenários", !choices.predict)}
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <StepHeader step={2} total={TOTAL} title="Experimentar: mude uma variável e observe" />
          <p className="text-xs text-muted-foreground">
            Consequências ilustrativas, não resultados medidos.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <fieldset className="space-y-2">
              <legend className="mb-2 font-semibold">Escolha um cenário</legend>
              {RADAR.scenarios.map((s) => (
                <label
                  key={s.id}
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border bg-background p-3 text-sm has-[:checked]:border-primary has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary"
                >
                  <input
                    type="radio"
                    name="radar-scenario"
                    checked={choices.scenario === s.id}
                    onChange={() => set({ scenario: s.id })}
                    className="size-4 shrink-0"
                  />
                  {s.label}
                </label>
              ))}
            </fieldset>
            <div
              aria-live="polite"
              className="rounded-xl border border-border bg-background/60 p-4 text-sm"
            >
              {(() => {
                const s = RADAR.scenarios.find((x) => x.id === choices.scenario);
                if (!s)
                  return (
                    <p className="text-muted-foreground">
                      Escolha um cenário para ver o que muda e o que fica.
                    </p>
                  );
                return (
                  <dl className="space-y-3">
                    <div>
                      <dt className="font-semibold">Cenário: {s.label}</dt>
                    </div>
                    <div>
                      <dt className="font-semibold">O que muda</dt>
                      <dd className="mt-1">{s.changes}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold">O que permanece para investigar</dt>
                      <dd className="mt-1">{s.remains}</dd>
                    </div>
                  </dl>
                );
              })()}
            </div>
          </div>
          {nav(1, () => go(3), "Comparar com a pesquisa", !choices.scenario)}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <StepHeader step={3} total={TOTAL} title="Comparar" />
          <div className="grid gap-3 md:grid-cols-3">
            <article className="rounded-xl border border-border p-4 text-sm">
              <h4 className="flex items-center gap-2 font-semibold">
                <ClipboardList aria-hidden="true" className="size-4 text-primary" /> O que aconteceu
                na simulação
              </h4>
              {(() => {
                const s = RADAR.scenarios.find((x) => x.id === choices.scenario);
                if (!s || s.id === "silenciar")
                  return <p className="mt-2">{RADAR.feedbackExample}</p>;
                return (
                  <p className="mt-2">
                    Você testou “{s.label}”. {s.changes} {s.remains} Antes de escolher uma ação,
                    descubra quem define a prioridade e em que condições a equipe pode renegociá-la.
                  </p>
                );
              })()}
            </article>
            <article className="rounded-xl border border-border p-4 text-sm">
              <h4 className="flex items-center gap-2 font-semibold">
                <Microscope aria-hidden="true" className="size-4 text-primary" /> O que a pesquisa
                observou
              </h4>
              <p className="mt-2">{record.sources[0]!.observed}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Limite: o estudo não tratou de interrupções no trabalho.
              </p>
            </article>
            <article className="rounded-xl border border-dashed border-border p-4 text-sm">
              <h4 className="flex items-center gap-2 font-semibold">
                <Search aria-hidden="true" className="size-4 text-primary" /> O que podemos
                investigar aqui
              </h4>
              <p className="mt-2">{RADAR.investigateHere}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Hipótese a investigar, não conclusão.
              </p>
            </article>
          </div>
          <EvidenceDialog record={record} />
          <StageLinks record={record} sessionRole={role} perspective={role ?? "colaborador"} />
          {nav(2, () => go(4), "Aplicar no meu papel")}
        </div>
      )}

      {step === 4 && (
        <div className="space-y-3">
          <StepHeader step={4} total={TOTAL} title="Aplicar no papel" />
          <label className="block text-sm font-semibold" htmlFor="radar-perspective">
            Praticar como
          </label>
          <select
            id="radar-perspective"
            value={perspective}
            onChange={(e) => set({ perspective: e.target.value, apply: "" })}
            className="min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm sm:w-64"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]}
                {r === role ? " (seu papel)" : ""}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">
            Mudar a perspectiva só muda este exercício fictício; não altera seu papel nem seu
            acesso.
          </p>
          <p className="text-sm">
            <strong>O que cabe a {ROLE_LABEL[perspective]}:</strong>{" "}
            {RADAR.apply[perspective].expected}
          </p>
          <ChoiceList
            name={`radar-apply-${perspective}`}
            legend="Qual ação você escolhe?"
            choices={RADAR.apply[perspective].choices}
            selected={choices.apply || undefined}
            onSelect={(id) => set({ apply: id })}
          />
          {nav(
            3,
            () =>
              save(
                completeActivity(
                  updateActivity(doc, record.id, { step: 5 }, now()),
                  record.id,
                  now(),
                ),
              ),
            "Concluir e agendar revisão",
            !RADAR.apply[perspective].choices.find((c) => c.id === choices.apply)?.fits,
          )}
          {!!choices.apply &&
            !RADAR.apply[perspective].choices.find((c) => c.id === choices.apply)?.fits && (
              <p className="text-xs text-muted-foreground">
                Escolha a ação que cabe a este papel para concluir.
              </p>
            )}
        </div>
      )}

      {step === 5 && (
        <Done onExit={onExit} dueAt={a?.reviewDueAt ?? null}>
          <StageLinks record={record} sessionRole={role} perspective={perspective} />
        </Done>
      )}

      {step === 99 && (
        <div className="space-y-3">
          <StepHeader step={1} total={1} title="Revisão com um caso diferente" />
          <p className="text-sm">{RADAR.transfer.situation}</p>
          <ChoiceList
            name="radar-t-observe"
            legend={RADAR.transfer.observe.prompt}
            choices={RADAR.transfer.observe.choices}
            selected={choices.tObserve}
            onSelect={(id) => set({ tObserve: id })}
          />
          <ChoiceList
            name="radar-t-act"
            legend={RADAR.transfer.act.prompt}
            choices={RADAR.transfer.act.choices}
            selected={choices.tAct}
            onSelect={(id) => set({ tAct: id })}
          />
          <button
            type="button"
            className={primaryBtn}
            disabled={!choices.tObserve || !choices.tAct}
            onClick={() => {
              const ok =
                !!RADAR.transfer.observe.choices.find((c) => c.id === choices.tObserve)?.fits &&
                !!RADAR.transfer.act.choices.find((c) => c.id === choices.tAct)?.fits;
              save(updateActivity(doc, record.id, { transferOk: ok }, now()));
              onExit();
            }}
          >
            Registrar revisão
          </button>
        </div>
      )}
    </section>
  );
}

export function Done({
  onExit,
  dueAt,
  children,
}: {
  onExit: () => void;
  dueAt: string | null;
  children?: ReactNode;
}) {
  return (
    <div
      className="space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm"
      role="status"
    >
      <p className="font-semibold">Estudo concluído.</p>
      <p>
        {dueAt
          ? `Revisão com um caso diferente disponível a partir de ${new Date(dueAt).toLocaleDateString("pt-BR")}.`
          : "Revisão registrada."}{" "}
        Concluir o exercício mostra o que você praticou; aplicar no trabalho e avaliar efeito são
        passos distintos.
      </p>
      {children}
      <button type="button" className={secondaryBtn} onClick={onExit}>
        <ArrowLeft aria-hidden="true" className="size-4" /> Voltar a Meu aprendizado
      </button>
    </div>
  );
}
