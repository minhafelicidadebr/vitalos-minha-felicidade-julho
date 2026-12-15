import { validDay } from "./local-date";
// Visão de trabalho da liderança, calculada só do que o servidor já autorizou (ações atribuídas ao próprio
// usuário). Pura. Não mede desempenho de pessoas: fala de ações, prazos e registros, nunca de ranking.
import type { FibtActionPlanView, FibtActionView } from "./ivo-views";

export type AttentionReason =
  "hoje" | "proxima" | "prazo_vencido" | "interrompida" | "sem_evidencia" | "sem_prazo";

export interface LeaderActionItem {
  action: FibtActionView;
  reason: AttentionReason | null;
  /** Texto curto do que fazer, já no tom do produto. */
  nextStep: string;
}

export interface LeaderWork {
  cycleKey: string | null;
  attention: LeaderActionItem[];
  following: LeaderActionItem[];
  done: LeaderActionItem[];
  total: number;
  /** Única frase de próximo passo da página. */
  headline: string;
}

const STEP: Record<AttentionReason, string> = {
  hoje: "A revisão é hoje. Confira o que foi executado e o que ainda depende da equipe.",
  proxima:
    "A revisão está prevista para os próximos três dias. Prepare os registros e identifique pendências.",
  prazo_vencido:
    "O momento de revisão passou: registre o que aconteceu ou combine um novo prazo com o RH.",
  interrompida: "Está interrompida: registre o motivo ou combine com o RH se ajusta ou encerra.",
  sem_evidencia: "Está em andamento sem registro: anote o que já foi feito.",
  sem_prazo: "Ainda sem prazo de revisão: combine a data com o RH.",
};

export interface AttentionInput {
  status: string;
  dueOn: string | null;
  // Ausência de informação não comprova ausência de registro.
  evidence?: { execution: readonly unknown[] };
}

export function reasonFor(a: AttentionInput, today: string): AttentionReason | null {
  if (a.status === "interrompida") return "interrompida";
  if (a.status !== "planejada" && a.status !== "em_execucao") return null;
  const due = validDay(a.dueOn) ? a.dueOn : null;
  if (due && validDay(today)) {
    if (due < today) return "prazo_vencido";
    if (due === today) return "hoje";
    if (Date.parse(due) - Date.parse(today) <= 3 * 86400000) return "proxima";
  }
  if (
    a.status === "em_execucao" &&
    Array.isArray(a.evidence?.execution) &&
    a.evidence.execution.length === 0
  )
    return "sem_evidencia";
  if (!due) return "sem_prazo";
  return null;
}

const PRIORITY: AttentionReason[] = [
  "interrompida",
  "prazo_vencido",
  "hoje",
  "proxima",
  "sem_evidencia",
  "sem_prazo",
];

export interface LeaderAttention {
  breakdown: { reason: AttentionReason; count: number }[];
  priority: AttentionReason;
  count: number;
  total: number;
  asOf: string;
}

export function summarizeAttention(
  items: readonly AttentionInput[],
  today: string,
): LeaderAttention | null {
  if (!validDay(today)) return null;
  const counts = new Map<AttentionReason, number>();
  let total = 0;
  for (const item of items) {
    const reason = reasonFor(item, today);
    if (!reason) continue;
    counts.set(reason, (counts.get(reason) ?? 0) + 1);
    total++;
  }
  const breakdown = PRIORITY.flatMap((reason) => {
    const count = counts.get(reason);
    return count ? [{ reason, count }] : [];
  });
  const first = breakdown[0];
  return first
    ? { priority: first.reason, count: first.count, total, asOf: today, breakdown }
    : null;
}

export function buildLeaderWork(plans: readonly FibtActionPlanView[], today: string): LeaderWork {
  const active = plans.filter((p) => p.status === "active");
  const cycles = new Set(active.map((p) => p.cycleKeyCanonical ?? p.cycleKey));
  const cycleKey = cycles.size === 1 ? [...cycles][0] : null;
  const actions = active.flatMap((p) => p.actions);
  const items: LeaderActionItem[] = actions.map((action) => {
    const reason = reasonFor(action, today);
    return {
      action,
      reason,
      nextStep: reason
        ? STEP[reason] +
          (["hoje", "proxima", "prazo_vencido"].includes(reason) &&
          action.status === "em_execucao" &&
          !action.evidence.execution.length
            ? " Se já houve execução, anote o que foi feito."
            : "")
        : action.status === "concluida"
          ? "Concluída: veja na síntese do ciclo o que ela deixa para o próximo."
          : "Em dia: continue acompanhando e registrando.",
    };
  });
  const attention = items
    .filter((i) => i.reason)
    .sort(
      (a, b) =>
        PRIORITY.indexOf(a.reason!) - PRIORITY.indexOf(b.reason!) ||
        (a.action.dueOn ?? "").localeCompare(b.action.dueOn ?? "") ||
        a.action.rank - b.action.rank,
    );
  const done = items.filter((i) => i.action.status === "concluida");
  const following = items.filter((i) => !i.reason && i.action.status !== "concluida");
  const headline = !items.length
    ? "Ainda não há ações atribuídas a você neste ciclo. Quando o RH atribuir uma, ela aparece aqui."
    : attention.length
      ? `${attention.length} ${attention.length === 1 ? "ação pede" : "ações pedem"} sua atenção agora.`
      : done.length === items.length
        ? "Todas as suas ações estão concluídas. Veja a síntese do ciclo."
        : "Suas ações estão em dia. Continue registrando o que for feito.";
  return { cycleKey, attention, following, done, total: items.length, headline };
}
