import { useId, useState } from "react";
import {
  GRO_ROLE_IN_SENTENCE,
  GRO_ROLE_LABEL,
  buildFormativeFeedback,
  type GroRole,
  type Q1Projection,
} from "@/domain/survey/q1-formative-feedback";

const ROLES: GroRole[] = ["trabalhador", "lideranca", "sst"];

/** Devolutiva formativa: três perguntas + participação e próximo passo do papel. Sem semáforo. */
/** `lockedRole`: papel resolvido pelo servidor — sem seletor; a pessoa vê só a ação do próprio papel. */
export function Q1FormativeFeedback({
  projection,
  defaultRole = "trabalhador",
  lockedRole,
}: {
  projection: Q1Projection;
  defaultRole?: GroRole;
  lockedRole?: GroRole;
}) {
  const [chosen, setRole] = useState<GroRole>(defaultRole);
  const role = lockedRole ?? chosen;
  const name = useId();
  const fb = buildFormativeFeedback(projection, role);
  return (
    <section aria-labelledby={`${name}-t`} className="min-w-0 space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <header className="space-y-1">
        <h2 id={`${name}-t`} className="font-serif text-xl">Devolutiva do grupo · {projection.label}</h2>
        <p className="text-sm text-muted-foreground">Cenário sintético de demonstração. Leitura descritiva, sem faixas de cor.</p>
      </header>
      {lockedRole ? (
        <p className="text-sm">Visão do seu papel: <strong>{GRO_ROLE_LABEL[lockedRole]}</strong></p>
      ) : (
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Ver a devolutiva como</legend>
        <div className="flex flex-wrap gap-2">
          {ROLES.map((r) => (
            <label key={r} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-border px-3 has-[:checked]:border-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
              <input type="radio" name={name} value={r} checked={role === r} onChange={() => setRole(r)} className="size-4" />
              <span>{GRO_ROLE_LABEL[r]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      )}
      <ol className="space-y-3">
        {fb.questions.map((q, i) => (
          <li key={q.id} className="rounded-lg border border-border bg-background/60 p-3">
            <h3 className="text-sm font-semibold">{i + 1}. {q.title}</h3>
            <p className="mt-1 text-sm leading-relaxed">{q.answer}</p>
          </li>
        ))}
      </ol>
      <div className="rounded-lg border border-primary/25 bg-primary/5 p-3" aria-live="polite">
        <h3 className="text-sm font-semibold">Como {GRO_ROLE_IN_SENTENCE[role]} participa</h3>
        <p className="mt-1 text-sm leading-relaxed">{fb.participation}</p>
      </div>
      <p className="text-sm text-muted-foreground">{fb.reviewRequest}</p>
    </section>
  );
}
