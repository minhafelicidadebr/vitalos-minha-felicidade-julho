import { decisionLabels, executionLabels, type FollowUpPlan } from "./follow-up";

export const listeningHash = "#proxima-escuta-criativamente";
export const listeningKey = "vitalos:criativamente:demo-listening:v1";
type ReviewedFollowUp = FollowUpPlan & { review: NonNullable<FollowUpPlan["review"]> };

export function hasReviewedFollowUp(context: FollowUpPlan | null): context is ReviewedFollowUp {
  return Boolean(context?.review);
}

export interface ListeningPlan {
  question: string;
  participants: string;
  decisionCriterion: string;
}

export const listeningFieldLimit = 550;

interface ListeningProgress {
  draft: ListeningPlan;
  reviewed: boolean;
}

export function isReadyToReview(draft: ListeningPlan): boolean {
  return Object.values(draft).every((value) => value.trim());
}

export function serializeListening(context: ReviewedFollowUp, progress: ListeningProgress) {
  return JSON.stringify({ source: JSON.stringify(context), ...progress });
}

export function restoreListening(
  context: ReviewedFollowUp,
  raw: string | null,
): ListeningProgress | null {
  if (!raw || raw.length > 26000) return null;
  try {
    const { source, draft, reviewed } = JSON.parse(raw) as {
      source?: string;
      draft?: Partial<ListeningPlan>;
      reviewed?: boolean;
    };
    if (source !== JSON.stringify(context) || !draft || typeof reviewed !== "boolean") return null;
    const { question, participants, decisionCriterion } = draft;
    const isField = (value: unknown): value is string =>
      typeof value === "string" && value.length <= listeningFieldLimit;
    if (!isField(question) || !isField(participants) || !isField(decisionCriterion)) return null;
    const fields = { question, participants, decisionCriterion };
    return { draft: fields, reviewed: reviewed && isReadyToReview(fields) };
  } catch {
    return null;
  }
}

export function nextListening({ draft, plan, review }: ReviewedFollowUp): ListeningPlan {
  let question: string;
  if (review.execution === "pending") {
    question = "O que impediu a execução e que condição do trabalho tornaria o teste viável?";
  } else if (review.nextDecision === "close") {
    question =
      "O que continuou sem solução e que outra mudança merece ser investigada com a equipe?";
  } else if (review.nextDecision === "adjust") {
    if (draft.theme === "workload") {
      question =
        "Quando as entregas ainda disputaram os mesmos recursos depois do ajuste? O que mudou para os outros turnos?";
    } else if (draft.theme === "voice") {
      question =
        "Como o retorno às sugestões chegou a cada turno depois do ajuste? Que dificuldades ainda aparecem?";
    } else {
      question =
        "O que vocês perceberam depois do ajuste? Que dificuldades, se houver, ainda aparecem?";
    }
  } else {
    question =
      "Em quais situações a medida foi útil, teve pouca utilidade ou trouxe alguma dificuldade?";
  }
  return {
    question,
    participants: draft.audience,
    decisionCriterion:
      review.execution === "pending"
        ? "Verificar com a equipe se a barreira foi removida antes de marcar um novo teste."
        : plan.adjustment,
  };
}

export function listeningText(context: ReviewedFollowUp, draft: ListeningPlan) {
  return [
    "VitalOS · Mensurar · Preparação demonstrativa da próxima escuta",
    "Intervenção de origem\n" + context.draft.title,
    "Execução relatada\n" +
      executionLabels[context.review.execution] +
      ". " +
      context.review.executionNote,
    "Observação relatada\n" +
      (context.review.execution === "pending"
        ? "Ainda não observada."
        : context.review.observed.trim() || "Ainda não observada."),
    "Decisão da revisão\n" +
      decisionLabels[context.review.nextDecision] +
      ". " +
      context.review.rationale,
    "Pergunta para a próxima escuta\n" + draft.question,
    "Quem ouvir\n" + draft.participants,
    "Critério para decidir depois da escuta\n" + draft.decisionCriterion,
    "Uso previsto: escuta qualitativa complementar. A ficha não modifica questionários oficiais nem registra avaliação de efeito.",
  ].join("\n\n");
}
