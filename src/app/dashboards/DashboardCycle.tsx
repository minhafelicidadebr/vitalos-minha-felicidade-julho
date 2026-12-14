import { OperationNotice } from "@/features/central/OperationNotice";
import { cycleContinuity } from "@/lib/central/cycle-continuity";
import { verifyCycleAnswer } from "@/lib/central/answer-fidelity";
import { ClipboardCheck, CalendarClock } from "lucide-react";
import { CentralGuidance } from "@/features/central/CentralGuidance";
import type { CentralOutcome } from "@/lib/central/central-context.server";
import { nextOperation } from "@/lib/guide/next-operation";
import type { MeteRole } from "@/engine/season/mete-map";
import { MeteMapCard } from "./MeteMapCard";

// A mesma resposta da sessão alimenta a operação e o estudo. Nenhuma segunda consulta.
export function DashboardCycle({
  role,
  data,
  retry,
}: {
  role: MeteRole;
  data: CentralOutcome;
  retry?: () => void;
}) {
  if (data.ok && data.context.perspective !== role)
    return (
      <div className="rounded-xl border bg-card p-4 text-sm">
        <p role="status">O perfil deste painel é diferente do perfil confirmado na sessão.</p>
        <a
          href="/central"
          className="inline-flex min-h-11 items-center font-medium text-primary underline focus-visible:ring-2"
        >
          Consultar meu perfil na Central
        </a>
      </div>
    );
  const operation =
    data.ok && data.context.operation
      ? data.context.operation
      : nextOperation(null, !data.ok && data.category !== "backend" ? "denied" : "error");
  if (role === "rh" || role === "colaborador") {
    const review =
      data.ok && verifyCycleAnswer(data.context, data.answer).kind === "supported"
        ? cycleContinuity(data.context)
        : null;
    return (
      <div className="min-w-0 space-y-4">
        <OperationNotice operation={operation} retry={retry} />
        {review && (
          <dl
            aria-label="Acompanhamento do ciclo"
            className="grid min-w-0 gap-3 rounded-xl border bg-card p-4 text-sm sm:grid-cols-2 sm:gap-6"
          >
            <div>
              <dt className="flex items-center gap-2 font-semibold text-primary">
                <ClipboardCheck aria-hidden className="size-4 shrink-0" />
                {role === "rh" ? "Evidência a conferir" : "O que observar"}
              </dt>
              <dd className="mt-1 leading-relaxed">{review.evidence}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-2 font-semibold text-primary">
                <CalendarClock aria-hidden className="size-4 shrink-0" />
                {role === "rh" ? "Quando revisar" : "Como acompanhar"}
              </dt>
              <dd className="mt-1 leading-relaxed">{review.revisit}</dd>
            </div>
          </dl>
        )}
        <details className="min-w-0 rounded-xl border bg-card px-4" key={operation.signal}>
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-primary focus-visible:ring-2">
            Ver as quatro etapas da Matriz IFT
          </summary>
          <div className="pb-4">
            <MeteMapCard role={role} operation={operation} heading={false} overview />
          </div>
        </details>
        {data.ok && <CentralGuidance data={data} dashboard />}
      </div>
    );
  }
  return (
    <div className="min-w-0 space-y-3">
      <MeteMapCard role={role} operation={operation} retry={retry} />
      {data.ok && <CentralGuidance data={data} dashboard />}
    </div>
  );
}
