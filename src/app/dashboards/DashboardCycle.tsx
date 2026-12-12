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
  return (
    <div className="min-w-0 space-y-3">
      <MeteMapCard role={role} operation={operation} retry={retry} />
      {data.ok && <CentralGuidance data={data} dashboard />}
    </div>
  );
}
