// Estudo 2 · Plano Se–Então (Q2 → ação), inspirado em WOOP.
// Desejo → obstáculo → plano "se… então quem fará o quê" → revisão combinada → revisão de transferência.
import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  completeActivity,
  updateActivity,
  type ProgressDoc,
} from "@/engine/learning/study-progress";
import {
  CATALOG,
  ROLE_LABEL,
  SE_ENTAO,
  checkPlan,
  type StudyRole,
} from "@/domain/academia/ciencia-em-pratica";
import {
  ChoiceList,
  EvidenceDialog,
  StageLinks,
  StepHeader,
  StudyOpening,
  primaryBtn,
  secondaryBtn,
} from "./StudyParts";
import { Done } from "./RadarStudy";

const record = CATALOG.find((c) => c.id === "plano-se-entao")!;
const ROLES: StudyRole[] = ["colaborador", "lideranca", "rh", "sst"];
const TOTAL = 4;

function splitExample(text: string) {
  const m = /^Se (.+?), (?:vou )?(.+)\.$/.exec(text);
  return m
    ? { trigger: `Se ${m[1]}`, action: m[2]!.replace(/^vou /, "") }
    : { trigger: "", action: text };
}

export function SeEntaoStudy({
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
  const c = a?.choices ?? {};
  const perspective = (c.perspective as StudyRole | undefined) ?? role ?? "colaborador";
  const heading = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (step > 0) heading.current?.focus();
  }, [step]);
  const set = (patch: Record<string, string>) =>
    save(updateActivity(doc, record.id, { choices: patch }, now()));
  const go = (s: number) => save(updateActivity(doc, record.id, { step: s }, now()));
  const obstacle = SE_ENTAO.obstacles.find((o) => o.id === c.obstacle) ?? null;
  const plan = {
    trigger: c.trigger ?? "",
    owner: c.owner ?? "",
    action: c.action ?? "",
    review: c.review ?? "",
  };
  const issues = checkPlan(plan, obstacle?.control ?? null);

  if (step === 0 && mode === "study")
    return (
      <StudyOpening
        record={record}
        situation={SE_ENTAO.situation}
        primaryLabel="Montar um plano"
        onStart={() => go(1)}
        why={[
          { title: "O que você vai praticar", text: SE_ENTAO.why.practice },
          { title: "Como isso ajuda no Q2", text: SE_ENTAO.why.q2 },
          { title: "O que a fonte permite concluir", text: SE_ENTAO.why.allows },
        ]}
      />
    );

  const nav = (
    prev: number | null,
    next: (() => void) | null,
    label = "Continuar",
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
          {label} <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      )}
    </div>
  );
  const input =
    "mt-1 min-h-11 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm";

  return (
    <section
      data-ciencia
      aria-labelledby="se-title"
      className="space-y-4 rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-7"
    >
      <div ref={heading} tabIndex={-1} className="outline-none">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Plano Se–Então · caso fictício
        </p>
        <h2 id="se-title" className="font-serif text-2xl">
          {record.question}
        </h2>
      </div>

      {step === 1 && (
        <div className="space-y-3">
          <StepHeader step={1} total={TOTAL} title="Desejo e resultado" />
          <p className="text-sm text-muted-foreground">{SE_ENTAO.situation}</p>
          <ChoiceList
            name="se-wish"
            legend="O que a equipe quer alcançar?"
            choices={SE_ENTAO.wishes.map((w) => ({
              ...w,
              fits: true,
              feedback:
                "Bom ponto de partida: um resultado que a equipe consegue reconhecer quando acontece.",
            }))}
            selected={c.wish}
            onSelect={(id) => set({ wish: id })}
          />
          {nav(0, () => go(2), "Identificar o obstáculo", !c.wish)}
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <StepHeader step={2} total={TOTAL} title="Obstáculo" />
          <ChoiceList
            name="se-obstacle"
            legend="Qual situação costuma impedir o acordo de funcionar?"
            choices={SE_ENTAO.obstacles.map((o) => ({
              id: o.id,
              label: o.label,
              fits: o.control === "equipe",
              feedback: o.feedback,
            }))}
            selected={c.obstacle}
            onSelect={(id) => set({ obstacle: id })}
          />
          {obstacle?.control === "superior" && (
            <p className="text-xs text-muted-foreground">
              Você pode seguir com este obstáculo: o plano precisará levar o tema a quem decide.
            </p>
          )}
          {nav(1, () => go(3), "Construir o plano", !c.obstacle)}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <StepHeader
            step={3}
            total={TOTAL}
            title="Plano: se [situação], então [quem] fará [ação]"
          />
          <label className="block text-sm font-semibold" htmlFor="se-perspective">
            Praticar como
          </label>
          <select
            id="se-perspective"
            value={perspective}
            onChange={(e) => set({ perspective: e.target.value })}
            className="min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm sm:w-64"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]}
                {r === role ? " (seu papel)" : ""}
              </option>
            ))}
          </select>
          <div className="rounded-xl border border-dashed border-border p-3 text-sm">
            <p className="font-semibold">Exemplo para {ROLE_LABEL[perspective]}</p>
            <p className="mt-1">“{SE_ENTAO.examples[perspective]}”</p>
            <button
              type="button"
              className={`${secondaryBtn} mt-2`}
              onClick={() => {
                const e = splitExample(SE_ENTAO.examples[perspective]);
                set({
                  trigger: e.trigger,
                  action: e.action,
                  owner: perspective === "colaborador" ? "Eu" : ROLE_LABEL[perspective],
                });
              }}
            >
              Usar este exemplo e editar
            </button>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <label className="text-sm font-semibold">
              Se (situação observável)
              <input
                className={input}
                value={plan.trigger}
                onChange={(e) => set({ trigger: e.target.value })}
              />
            </label>
            <label className="text-sm font-semibold">
              Então quem
              <input
                className={input}
                value={plan.owner}
                onChange={(e) => set({ owner: e.target.value })}
              />
            </label>
            <label className="text-sm font-semibold">
              Fará (ação específica)
              <input
                className={input}
                value={plan.action}
                onChange={(e) => set({ action: e.target.value })}
              />
            </label>
          </div>
          {nav(2, () => go(4), "Combinar a revisão", !plan.trigger || !plan.owner || !plan.action)}
        </div>
      )}

      {step === 4 && (
        <div className="space-y-3">
          <StepHeader step={4} total={TOTAL} title="Combinar a revisão" />
          <fieldset className="space-y-2">
            <legend className="mb-1 font-semibold">Quando revisar</legend>
            {SE_ENTAO.reviewMoments.map((m) => (
              <label
                key={m}
                className="flex min-h-11 items-center gap-3 rounded-xl border border-border p-3 text-sm has-[:checked]:border-primary"
              >
                <input
                  type="radio"
                  name="se-moment"
                  checked={c.moment === m}
                  onChange={() => set({ moment: m, review: `${m}: ${c.signal ?? ""}` })}
                  className="size-4"
                />
                {m}
              </label>
            ))}
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="mb-1 font-semibold">Que sinal observar</legend>
            {SE_ENTAO.reviewSignals.map((s) => (
              <label
                key={s}
                className="flex min-h-11 items-center gap-3 rounded-xl border border-border p-3 text-sm has-[:checked]:border-primary"
              >
                <input
                  type="radio"
                  name="se-signal"
                  checked={c.signal === s}
                  onChange={() => set({ signal: s, review: `${c.moment ?? ""}: ${s}` })}
                  className="size-4"
                />
                {s}
              </label>
            ))}
          </fieldset>
          <div
            aria-live="polite"
            className="rounded-xl border border-border bg-background/60 p-4 text-sm"
          >
            <p className="font-semibold">Seu plano</p>
            <p className="mt-1">
              {plan.trigger || "Se …"}, então {plan.owner || "…"} fará: {plan.action || "…"}.
              Revisão: {plan.review || "…"}
            </p>
            {issues.length ? (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-amber-700 dark:text-amber-400">
                {issues.map((i) => (
                  <li key={i}>
                    <span className="sr-only">Ajuste: </span>
                    {i}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 font-semibold text-primary">
                Plano com gatilho, responsável, ação e revisão.
              </p>
            )}
          </div>
          <EvidenceDialog record={record} />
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
            !c.moment || !c.signal || issues.length > 0,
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
          <p className="text-sm">{SE_ENTAO.transfer.situation}</p>
          <ChoiceList
            name="se-t-plan"
            legend="Como adaptar o plano?"
            choices={SE_ENTAO.transfer.choices}
            selected={c.tPlan}
            onSelect={(id) => set({ tPlan: id })}
          />
          <fieldset className="space-y-2">
            <legend className="mb-1 font-semibold">O que será observado?</legend>
            {SE_ENTAO.transfer.signals.map((s) => (
              <label
                key={s}
                className="flex min-h-11 items-center gap-3 rounded-xl border border-border p-3 text-sm has-[:checked]:border-primary"
              >
                <input
                  type="radio"
                  name="se-t-signal"
                  checked={c.tSignal === s}
                  onChange={() => set({ tSignal: s })}
                  className="size-4"
                />
                {s}
              </label>
            ))}
          </fieldset>
          <button
            type="button"
            className={primaryBtn}
            disabled={!c.tPlan || !c.tSignal}
            onClick={() => {
              const ok = !!SE_ENTAO.transfer.choices.find((x) => x.id === c.tPlan)?.fits;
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
