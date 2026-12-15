import { leaderSignal } from "../guide/leader-progress";
import type { GuideServerContext } from "@/lib/guide/guide-entry";
import { nextOperation } from "@/lib/guide/next-operation";
import { centralGuidance } from "./central-guidance";

const limits = {
  rh: "A publicação permite priorizar temas coletivos. Ela não identifica a causa de um resultado nem demonstra a eficácia de uma intervenção.",
  lideranca:
    "Um registro descreve o que foi feito. Para saber se a medida ajudou, ainda é preciso avaliar o efeito.",
  sst: "O encaminhamento permite revisar a versão recebida. Ele não comprova conformidade nem autoriza iniciar uma coleta.",
  colaborador:
    "Uma iniciativa coletiva não permite concluir como você se sente, avaliar sua saúde ou medir seu desempenho.",
  direcao:
    "A devolutiva informa compromissos coletivos. Ela não demonstra retorno financeiro, evolução do IVO ou efeito das medidas.",
} as const;

const missing = {
  kind: "abstain",
  fact: "Não consegui confirmar a base desta orientação.",
  limit: "Ainda não há suporte para tirar uma conclusão.",
  check: "Consulte novamente a Central antes de decidir.",
} as const;

export function cycleAnswer(ctx: GuideServerContext) {
  const { perspective, operation, activeStage } = ctx;
  if (
    !operation ||
    ctx.unavailable ||
    ctx.environment === "demonstracao" ||
    perspective === "plataforma"
  )
    return null;
  const { signal, action } = operation;
  if (perspective === "lideranca" && (action || signal === "idle") && signal !== leaderSignal(ctx))
    return null;
  const guide = centralGuidance(perspective, signal, !!action);
  if (!guide) return null;
  const expected = nextOperation(ctx, signal).action;
  if (expected?.href !== action?.href || expected?.label !== action?.label) return null;
  const scope = { perspective, signal, stage: activeStage };
  if (!action) {
    if (guide.mode !== "waiting") return null;
    return {
      ...scope,
      kind: "abstain" as const,
      fact: guide.explanation,
      limit: guide.answer,
      check: "Confira a próxima atualização da Central antes de interpretar resultados.",
    };
  }
  const stage = ["review", "no_wave", "disabled"].includes(signal) ? "Q1" : "Q2";
  if (activeStage !== stage || !ctx.availableLenses.includes(stage)) return null;
  if (guide.mode !== "preparation") return null;
  const limit =
    perspective === "rh" && signal !== "available"
      ? stage === "Q1"
        ? "A preparação não libera a coleta nem confirma a publicação do Q2."
        : "A situação do plano não comprova que as medidas tiveram efeito."
      : limits[perspective];
  return {
    ...scope,
    kind: "supported" as const,
    fact: guide.explanation,
    limit,
    check: guide.answer,
  };
}

// Somente a resposta editorial integral é elegível. Não renderizar campos do candidato.
export function verifyCycleAnswer(ctx: GuideServerContext, candidate: unknown) {
  const expected = cycleAnswer(ctx);
  if (!expected || !candidate || typeof candidate !== "object" || Array.isArray(candidate))
    return missing;
  const entries = Object.entries(expected);
  if (
    Object.keys(candidate).length !== entries.length ||
    entries.some(
      ([key, value]) =>
        !Object.hasOwn(candidate, key) || (candidate as Record<string, unknown>)[key] !== value,
    )
  )
    return missing;
  return expected;
}
