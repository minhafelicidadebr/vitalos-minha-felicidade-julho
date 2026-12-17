// Mapa Mensurar · Educar · Transformar · Evoluir da visão geral (apresentação). Dados vêm de `buildMeteMap`.
// O estado é dito em TEXTO ("Agora", "Concluído", "Disponível"), não só por cor; o passo atual leva `aria-current`.
import { ArrowRight } from "lucide-react";
import {
  buildMeteMap,
  type CycleProgress,
  type MeteMap,
  type MeteRole,
  type MeteStepState,
} from "@/engine/season/mete-map";

const STATE_LABEL: Record<MeteStepState, string> = {
  agora: "Agora",
  feito: "Concluído",
  disponivel: "Disponível",
};

export function MeteMapView({ map, heading = true }: { map: MeteMap; heading?: boolean }) {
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
      {map.next ? (
        <p className="rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm">
          <span className="font-semibold">
            Sua próxima tarefa · {map.steps.find((s) => s.id === map.next!.step)?.label}:{" "}
          </span>
          <a
            href={map.next.to}
            className="inline-flex min-h-11 items-center gap-1 font-medium text-primary underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            {map.next.label} <ArrowRight aria-hidden="true" className="size-4" />
          </a>
        </p>
      ) : null}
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

export function MeteMapCard({
  role,
  progress,
  heading = true,
}: {
  role: MeteRole;
  progress: CycleProgress;
  heading?: boolean;
}) {
  return <MeteMapView map={buildMeteMap(role, progress)} heading={heading} />;
}
