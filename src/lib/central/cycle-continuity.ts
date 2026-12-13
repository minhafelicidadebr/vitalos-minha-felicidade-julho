import { executiveDecision } from "../guide/executive-summary";
import { rhChecks, rhPriorities } from "../guide/rh-attention";
import type { GuideServerContext } from "@/lib/guide/guide-entry";
import { operationalCta } from "@/lib/guide/guide-entry";
import { leaderProgress } from "@/lib/guide/leader-progress";
import { confirmedGuidanceSignal } from "./conversation-prompt";
import type { Signal } from "@/lib/guide/next-operation";

const preparation = {
  evidence: "Comunicado, controles existentes e versão encaminhada ao SST.",
  revisit: "Antes de convidar a equipe, confirme separadamente a autorização da coleta.",
};
const checkpoints: Partial<Record<Signal, { evidence: string; revisit: string }>> = {
  no_wave: preparation,
  disabled: preparation,
  review: {
    evidence: "Versão atribuída e justificativa técnica para cada lacuna encontrada.",
    revisit: "Antes de devolver o parecer, confira se a versão e a designação continuam vigentes.",
  },
  available: {
    evidence: "Fator coletivo publicado, medida proposta e indicador para acompanhar a mudança.",
    revisit: "Ao definir a medida, combine com a liderança quando comparar o indicador.",
  },
  draft: {
    evidence: "Responsável, prazo e indicador de execução para cada medida.",
    revisit: "Confira as pendências antes de ativar o plano.",
  },
  active: {
    evidence: "Registro datado da execução e observações sobre o indicador acordado.",
    revisit: "Na revisão combinada, avalie o efeito separadamente da execução.",
  },
  interrupted: {
    evidence:
      "Impedimento registrado sem relatos pessoais e decisão combinada entre RH e liderança.",
    revisit: "Antes de retomar, confirme a decisão sobre ajuste ou encerramento e reveja o prazo.",
  },
  assigned: {
    evidence:
      "Registro do que foi feito, data e indicador de execução. A eficácia exige avaliação própria.",
    revisit: "Combine o prazo de revisão com o RH.",
  },
  feedback: {
    evidence: "Iniciativas comunicadas à equipe e estágio informado de cada uma.",
    revisit: "Na próxima devolutiva, confira o que avançou e pergunte ao RH sobre as pendências.",
  },
};

export function cycleContinuity(ctx: GuideServerContext) {
  const { operation, perspective } = ctx;
  if (!operation || ctx.unavailable || ctx.environment === "demonstracao") return null;
  const signal = confirmedGuidanceSignal(ctx);
  if (
    perspective === "lideranca" &&
    ctx.activeStage === "Q2" &&
    ctx.availableLenses.includes("Q2") &&
    operationalCta("q2.execucao_lideranca", ctx)
  ) {
    const { done, open, interrupted, review } = leaderProgress(ctx);
    const finished =
      operation.signal === "idle" && !operation.action && done > 0 && !open && !interrupted;
    if (finished)
      return {
        progress: `Medidas próprias marcadas como concluídas nos planos ativos · ${done}.`,
        evidence: "A conclusão registra execução. Ainda é preciso verificar o efeito.",
        revisit: "Na próxima revisão com o RH, confira o indicador combinado.",
      };
    if (
      (signal === "assigned" && (!open || interrupted)) ||
      (signal === "interrupted" && !interrupted)
    )
      return null;
    if (signal === "assigned" || signal === "interrupted") {
      const point = checkpoints[signal]!;
      return {
        ...point,
        progress: `Suas medidas nos planos ativos · ${done} ${done === 1 ? "concluída" : "concluídas"}, ${open} em aberto e ${interrupted} ${interrupted === 1 ? "interrompida" : "interrompidas"}.`,
        revisit: signal === "assigned" ? review : point.revisit,
      };
    }
  }
  if (signal === "feedback" && perspective === "direcao" && operation.executive)
    return {
      progress: "A devolutiva coletiva do Q2 está disponível para consulta.",
      decision: executiveDecision(operation.executive),
      evidence:
        "Para avaliar o efeito, peça a fonte, o período, a cobertura e o indicador acordado.",
      revisit: "Antes de comparar períodos, confirme se a população e o método são comparáveis.",
    };
  const point = signal && checkpoints[signal];
  if (point && perspective === "rh" && operation.rhAttention) {
    const priority = rhPriorities(operation.rhAttention)[0];
    if (priority) return { ...point, progress: null, decision: rhChecks[priority][1] };
  }
  return point ? { ...point, progress: null } : null;
}
