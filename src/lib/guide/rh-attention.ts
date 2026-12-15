import { reasonFor, type AttentionInput } from "../ivo/leader-work";
import { validDay } from "../ivo/local-date";

export type Plan = {
  status: string;
  actions: (AttentionInput & {
    id: string;
    source?: { waveId: string };
    owner: { isCurrentUser: boolean } | null;
    executionMetric?: object | null;
  })[];
};

export function summarizeRh(
  plans: Plan[],
  waveId: string,
  stage: "active" | "draft",
  today: string,
) {
  if (!waveId || !validDay(today)) return null;
  const items = plans
    .filter((p) => p.status === stage)
    .flatMap((p) => p.actions.filter((a) => a.source?.waveId === waveId));
  if (
    !items.length ||
    items.some((a) => !a.id) ||
    new Set(items.map((a) => a.id)).size !== items.length
  )
    return null;
  const counts = {
    interrupted: 0,
    overdue: 0,
    today: 0,
    soon: 0,
    owner: 0,
    deadline: 0,
    metric: 0,
    record: 0,
  };
  let pending = 0,
    done = 0;
  for (const item of items) {
    if (item.status === "concluida") {
      done++;
      continue;
    }
    if (item.status === "em_vigilancia") continue;
    if (item.status === "interrompida") {
      counts.interrupted++;
      pending++;
      continue;
    }
    if (item.status !== "planejada" && item.status !== "em_execucao") return null;
    let flagged = false;
    if (item.owner === null) {
      counts.owner++;
      flagged = true;
    }
    if (!validDay(item.dueOn)) {
      counts.deadline++;
      flagged = true;
    }
    if (item.executionMetric === null) {
      counts.metric++;
      flagged = true;
    }
    if (stage === "active") {
      const reason = reasonFor(item, today);
      if (reason === "prazo_vencido") {
        counts.overdue++;
        flagged = true;
      }
      if (reason === "hoje") {
        counts.today++;
        flagged = true;
      }
      if (reason === "proxima") {
        counts.soon++;
        flagged = true;
      }
      if (
        item.status === "em_execucao" &&
        Array.isArray(item.evidence?.execution) &&
        item.evidence.execution.length === 0
      ) {
        counts.record++;
        flagged = true;
      }
    }
    if (flagged) pending++;
  }
  return { stage, asOf: today, pending, done, counts };
}
export type RhAttention = NonNullable<ReturnType<typeof summarizeRh>>;

export const rhChecks = {
  interrupted: [
    "Interrompidas",
    "Revise o impedimento com a liderança antes de decidir sobre ajuste ou encerramento.",
  ],
  overdue: [
    "Prazo vencido",
    "Confira o que foi executado e combine com a liderança se o prazo precisa mudar.",
  ],
  today: ["Revisão hoje", "Confira os registros de execução com a liderança hoje."],
  owner: ["Sem responsável", "Defina quem vai assumir a medida e confirme a atribuição."],
  deadline: ["Sem prazo válido", "Combine uma data de revisão com a pessoa responsável."],
  metric: ["Sem indicador", "Defina o indicador de execução, a referência inicial e a meta."],
  soon: ["Revisão em até três dias", "Prepare os registros para a revisão com a liderança."],
  record: [
    "Sem registro de execução",
    "Confirme com a liderança se houve execução antes de solicitar o registro.",
  ],
} as const;

export function rhPriorities(summary: RhAttention) {
  return (Object.keys(rhChecks) as (keyof typeof rhChecks)[]).filter((k) => summary.counts[k] > 0);
}
