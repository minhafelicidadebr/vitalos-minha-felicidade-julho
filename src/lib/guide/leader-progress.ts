import type { GuideServerContext } from "./guide-entry";

function validDay(day: string | null): day is string {
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(day + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day;
}

// Somente medidas do próprio usuário nos planos ativos projetados pelo servidor.
export function leaderProgress(ctx: GuideServerContext) {
  const items = ctx.tasks.filter(
    (t) => t.lens === "Q2" && t.capability === "q2.execucao_lideranca",
  );
  const open = items.filter((t) => t.status === "planejada" || t.status === "em_execucao");
  const days = open
    .map((t) => t.dueOn)
    .filter(validDay)
    .sort();
  const due = days[0]?.split("-").reverse().join("/");
  return {
    open: open.length,
    done: items.filter((t) => t.status === "concluida").length,
    interrupted: items.filter((t) => t.status === "interrompida").length,
    review: due
      ? `Primeiro prazo de revisão informado em ${due}.${days.length < open.length ? " Confirme os prazos restantes com o RH." : ""}`
      : "Combine o prazo de revisão com o RH.",
  };
}
