import type { ExecutiveSummary } from "./executive-summary";
import type { RhAttention } from "./rh-attention";
import type { LeaderAttention } from "../ivo/leader-work";
import { leaderProgress } from "./leader-progress";
import { operationalCta, resolveGuideEntry, type GuideServerContext } from "./guide-entry";

export type Signal =
  | "no_wave"
  | "collecting"
  | "no_data"
  | "protected"
  | "available"
  | "disabled"
  | "error"
  | "denied"
  | "idle"
  | "review"
  | "interrupted"
  | "draft"
  | "active"
  | "feedback"
  | "closed"
  | "assigned";
const reasons: Record<Signal, string> = {
  no_wave: "Ainda não há campanha do Q2. Confira a preparação do ciclo com a administração.",
  collecting: "A coleta está em andamento. Aguarde a publicação para analisar resultados.",
  no_data: "Ainda não há leitura publicada. Confira o andamento da campanha.",
  protected: "A leitura está protegida ou aguarda publicação. Aguarde uma leitura elegível.",
  available:
    "Há uma leitura publicada. Analise apenas os resultados disponíveis para escolher uma prioridade.",
  disabled: "O módulo está desabilitado. Consulte a administração da organização.",
  error: "Não foi possível consultar o ciclo. Tente novamente antes de decidir.",
  denied: "A operação não está liberada para esta sessão.",
  idle: "Não há tarefa atribuída a você nesta etapa.",
  review: "A preparação vigente foi encaminhada para sua revisão técnica.",
  interrupted:
    "Há uma medida interrompida. Revise o motivo e combine com o RH se cabe ajustar ou encerrar.",
  draft: "Há um plano em elaboração. Confira responsáveis e prazos antes de ativá-lo.",
  active: "Há medidas em andamento. Confira os registros e as pendências do plano.",
  feedback: "Há uma devolutiva coletiva disponível para sua equipe.",
  closed: "Este plano foi encerrado. Consulte o histórico antes de iniciar outro ciclo.",
  assigned: "Há ações atribuídas a você. Confira o que precisa de registro.",
};

function capabilityFor(ctx: GuideServerContext | null, signal: Signal) {
  switch (signal) {
    case "disabled":
    case "no_wave":
      return ctx?.grantedCapabilities.includes("q1.preparacao") ? "q1.preparacao" : undefined;
    case "review":
      return "q1.revisao";
    case "available":
      return "q2.leitura";
    case "feedback":
      return "q2.devolutiva_coletiva";
    case "active":
    case "draft":
    case "assigned":
    case "interrupted":
      return ctx?.perspective === "lideranca" ? "q2.execucao_lideranca" : "q2.leitura_plano";
    default:
      return undefined;
  }
}

export function nextOperation(ctx: GuideServerContext | null, signal: Signal) {
  const capability = capabilityFor(ctx, signal);
  const link = operationalCta(capability, ctx);
  let reason = reasons[signal];
  let label = link?.label;
  if (signal === "disabled")
    reason =
      ctx?.perspective === "sst"
        ? "O módulo Q1 está desabilitado. Consulte a administração da organização."
        : "O módulo Q2 está desabilitado. Consulte a administração da organização.";
  if (signal === "interrupted") {
    label = "Revisar medida interrompida";
    if (ctx?.perspective === "rh")
      reason =
        "Há uma medida interrompida. Revise o motivo com a liderança antes de decidir como prosseguir.";
  }
  if (signal === "assigned" && resolveGuideEntry(ctx).kind === "map")
    label = "Conferir minhas ações";
  if (signal === "assigned" && ctx?.perspective === "lideranca" && link) {
    const { open, review } = leaderProgress(ctx);
    if (open)
      reason =
        (open === 1 ? "Você tem uma medida em aberto." : `Você tem ${open} medidas em aberto.`) +
        ` ${review} Registre o que foi feito para orientar a revisão.`;
  }
  if (signal === "idle" && ctx?.perspective === "direcao")
    reason =
      "Ainda não há devolutiva coletiva disponível para esta sessão. Confirme com o RH a próxima atualização.";
  if (signal === "idle" && ctx?.perspective === "colaborador")
    reason =
      "Ainda não há devolutiva coletiva disponível para você. Você pode estudar na Academia enquanto aguarda.";
  if (signal === "idle" && ctx?.perspective === "sst")
    reason =
      "Não há tarefa de revisão atribuída a você nesta etapa. Aguarde o encaminhamento do RH.";
  if (signal === "no_wave" && link)
    reason =
      "Ainda não há campanha do Q2. Confira o comunicado e os controles do Q1 antes da coleta.";
  if (capability && !link)
    reason += " O acesso operacional ainda não foi confirmado neste ambiente.";
  return { signal, reason, action: link && label ? { href: link.href, label } : null };
}
export type NextOperation = ReturnType<typeof nextOperation> & {
  executive?: ExecutiveSummary;
  rhAttention?: RhAttention;
  attention?: LeaderAttention;
};
