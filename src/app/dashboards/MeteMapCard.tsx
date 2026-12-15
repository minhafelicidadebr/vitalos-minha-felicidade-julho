// Mapa Mensurar · Educar · Transformar · Evoluir da visão geral (apresentação). Dados vêm de `buildMeteMap`.
// O estado é dito em TEXTO ("Agora", "Concluído", "Disponível"), não só por cor; o passo atual leva `aria-current`.
import { OperationNotice } from "@/features/central/OperationNotice";
import type { NextOperation } from "@/lib/guide/next-operation";
import { buildMeteMap, type MeteRole, type MeteStepState } from "@/engine/season/mete-map";

const STATE_LABEL: Record<MeteStepState, string> = {
  agora: "Agora",
  feito: "Concluído",
  disponivel: "Disponível",
};

export function MeteMapCard({
  role,
  operation,
  retry,
  heading = true,
  overview = false,
}: {
  role: MeteRole;
  operation: NextOperation | null;
  retry?: () => void;
  heading?: boolean;
  overview?: boolean;
}) {
  const map = buildMeteMap(role, operation);
  return (
    <section aria-labelledby="mete-map-title" data-testid="mete-map" className="space-y-3">
      {heading ? (
        <h2 id="mete-map-title" className="font-serif text-xl text-foreground">
          Seu ciclo: Mensurar · Educar · Transformar · Evoluir
        </h2>
      ) : (
        <h2 id="mete-map-title" className="sr-only">
          Seu ciclo: Mensurar, Educar, Transformar e Evoluir
        </h2>
      )}
      {!overview && operation && <OperationNotice operation={operation} retry={retry} />}
      <ol className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        {map.steps.map((s, i) => (
          <li
            key={s.id}
            aria-current={s.state === "agora" ? "step" : undefined}
            className={`flex min-w-0 flex-col gap-1 rounded-xl border p-3 ${s.state === "agora" ? "border-primary bg-primary/5" : "border-border bg-card"}`}
          >
            <p className="flex items-center justify-between gap-2">
              <span className="font-semibold">
                {i + 1}. {s.label}
              </span>
              <span className="rounded-full border border-border px-2 py-0.5 text-xs">
                {STATE_LABEL[s.state]}
              </span>
            </p>
            <p className="text-muted-foreground">{s.summary}</p>
            {s.task ? (
              <a
                href={s.task.to}
                className="mt-auto inline-flex min-h-11 items-center gap-1 font-medium text-primary underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                {s.task.label}
                <span className="sr-only"> ({s.label})</span>
              </a>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
