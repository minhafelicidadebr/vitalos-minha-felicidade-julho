import { validDay } from "../ivo/local-date";
import type { GuideServerContext } from "./guide-entry";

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

export function leaderSignal(ctx: GuideServerContext) {
  const { interrupted, open } = leaderProgress(ctx);
  if (interrupted) return "interrupted";
  return open ? "assigned" : "idle";
}
