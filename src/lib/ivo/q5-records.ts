// Adaptador: planos de ação do ciclo (visão já autorizada e filtrada pelo servidor) → registros do
// contrato de evidências do Q5. Puro. Só leva CONTAGENS, rótulos de recorte já publicados e datas;
// nunca copia o conteúdo livre das evidências nem o título/descrição da ação.
import type { Q5Record } from "@/engine/q5/q5-evidence-contract";
import type { FibtActionPlanView, FibtActionView } from "./ivo-views";
import { EFFICACY_NOT_EVALUATED_REASON } from "./ivo-views";

const STATUS_LABEL: Record<FibtActionView["status"], string> = {
  planejada: "planejada",
  em_execucao: "em execução",
  concluida: "concluída",
  em_vigilancia: "em vigilância",
  interrompida: "interrompida",
};

function executionPeriod(action: FibtActionView): { from: string | null; to: string | null } {
  const stamps = [
    ...action.timeline.filter((t) => t.toStatus && t.toStatus !== "planejada").map((t) => t.occurredAt),
    ...action.evidence.execution.map((e) => e.recordedAt),
  ].sort();
  return { from: stamps[0] ?? null, to: stamps[stamps.length - 1] ?? null };
}

export function q5RecordsFromPlans(plans: readonly FibtActionPlanView[], cycleKey: string): Q5Record[] {
  const out: Q5Record[] = [];
  for (const plan of plans) {
    if ((plan.cycleKeyCanonical ?? plan.cycleKey) !== cycleKey) continue;

    if (plan.activatedAt) {
      out.push({
        id: `plan-${plan.id}-ativado`,
        phase: "decision",
        statement: "Plano de ação do ciclo ativado pelo RH.",
        origin: { lens: "Q2", source: "plano de ação", reference: plan.id },
        period: { from: plan.activatedAt, to: plan.closedAt },
        coverage: { kind: "organization_record" },
      });
    }

    for (const action of plan.actions) {
      const period = executionPeriod(action);
      const executed = action.status !== "planejada" || action.evidence.execution.length > 0;
      if (executed && (period.from || period.to)) {
        const n = action.evidence.execution.length;
        const recorte = action.source.cohortLabel ?? "recorte protegido";
        out.push({
          id: `acao-${action.id}-execucao`,
          phase: "execution",
          statement: `Ação sobre ${action.source.factorName} (${recorte}): ${STATUS_LABEL[action.status]}; ${n} evidência(s) de execução registrada(s).`,
          origin: { lens: "Q2", source: "registro do plano de ação", reference: action.id },
          period,
          coverage: { kind: "organization_record" },
        });
      }
      if (action.efficacy.status === "not_evaluated") {
        out.push({
          id: `acao-${action.id}-eficacia`,
          phase: "evaluated_effect",
          statement: action.efficacy.reason || EFFICACY_NOT_EVALUATED_REASON,
          origin: { lens: "Q2", source: "registro do plano de ação", reference: action.id },
          period: { from: null, to: null },
          coverage: { kind: "organization_record" },
          status: "not_evaluated",
        });
      }
    }
  }
  return out;
}
