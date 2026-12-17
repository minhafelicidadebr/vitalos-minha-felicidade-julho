import { useId, useState } from "react";
import {
  Q1_GRO_TRAIL,
  Q1_GRO_TRAIL_ANCHORS,
  Q1_GRO_TRAIL_ROLE_ACTION,
} from "@/domain/academia/q1-gro-trail";
import { GRO_ROLE_IN_SENTENCE, GRO_ROLE_LABEL, type GroRole } from "@/domain/survey/q1-formative-feedback";
import type { LabRole } from "./DecisionLab";

export function groRoleForLabRole(role: LabRole | null | undefined): GroRole {
  if (role === "sst") return "sst";
  if (role === "lideranca" || role === "rh" || role === "gestor") return "lideranca";
  return "trabalhador";
}

/** Trilha curta do GRO: três passos, uma verificação por passo, ação do papel. */
export function Q1GroTrail({ defaultRole = "trabalhador" }: { defaultRole?: GroRole }) {
  const [role, setRole] = useState<GroRole>(defaultRole);
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const id = useId();
  const s = Q1_GRO_TRAIL[step]!;
  const chosen = s.check.options.find((o) => o.id === answer);
  const anchors = Q1_GRO_TRAIL_ANCHORS.filter((a) => s.anchorIds.includes(a.id));
  const go = (n: number) => {
    setStep(n);
    setAnswer(null);
  };
  return (
    <section aria-labelledby={`${id}-t`} className="min-w-0 space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <header className="space-y-1">
        <h2 id={`${id}-t`} className="font-serif text-xl">Trilha curta: GRO e participação</h2>
        <p className="text-sm text-muted-foreground">Três passos sobre o que é o GRO, como participar e como pedir revisão.</p>
      </header>
      <label className="flex flex-col gap-1 text-sm sm:max-w-xs">
        <span className="font-semibold">Seu papel nesta trilha</span>
        <select className="min-h-11 rounded-md border border-border bg-background px-2" value={role} onChange={(e) => setRole(e.target.value as GroRole)}>
          {(Object.keys(GRO_ROLE_LABEL) as GroRole[]).map((r) => (
            <option key={r} value={r}>{GRO_ROLE_LABEL[r]}</option>
          ))}
        </select>
      </label>
      <p className="text-sm font-medium" aria-live="polite">Passo {step + 1} de {Q1_GRO_TRAIL.length}: {s.title}</p>
      <p className="text-sm leading-relaxed">{s.body}</p>
      <p className="rounded-lg border border-primary/25 bg-primary/5 p-3 text-sm">
        <span className="font-semibold">Sua ação como {GRO_ROLE_IN_SENTENCE[role].replace(/^(o|a) /, "")}: </span>
        {Q1_GRO_TRAIL_ROLE_ACTION[role][s.id]}
      </p>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">{s.check.question}</legend>
        {s.check.options.map((o) => (
          <label key={o.id} className="flex min-h-11 cursor-pointer items-start gap-2 rounded-md border border-border p-2 text-sm has-[:checked]:border-primary">
            <input type="radio" name={`${id}-${s.id}`} checked={answer === o.id} onChange={() => setAnswer(o.id)} className="mt-1 size-4" />
            <span>{o.text}</span>
          </label>
        ))}
      </fieldset>
      {chosen && (
        <p role="status" className="text-sm">
          {chosen.correct ? "Isso mesmo. " : "Vale rever. "}
          {s.check.feedback}
        </p>
      )}
      <p className="text-xs text-muted-foreground">Base: {anchors.map((a) => a.label).join("; ")}.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="min-h-11 rounded-md border border-border px-4 disabled:opacity-50" disabled={step === 0} onClick={() => go(step - 1)}>Passo anterior</button>
        <button type="button" className="min-h-11 rounded-md bg-primary px-4 text-primary-foreground disabled:opacity-50" disabled={step === Q1_GRO_TRAIL.length - 1} onClick={() => go(step + 1)}>Próximo passo</button>
      </div>
    </section>
  );
}
