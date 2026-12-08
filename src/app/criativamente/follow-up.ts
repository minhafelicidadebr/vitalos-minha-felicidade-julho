import {
  displayReviewValue,
  parseActionDraft,
  reviewFields,
  type ReviewFields,
} from "./action-transfer";

export const followUpHash = "#revisao-criativamente";
export const followUpKey = "vitalos:criativamente:demo-follow-up:v1";

export const executionLabels = {
  pending: "Ainda não executada",
  partial: "Executada em parte",
  completed: "Executada conforme o combinado",
} as const;

export const decisionLabels = { keep: "Manter", adjust: "Ajustar", close: "Encerrar" } as const;

export interface FollowUpReview {
  execution: keyof typeof executionLabels;
  executionNote: string;
  observed: string;
  nextDecision: keyof typeof decisionLabels;
  rationale: string;
}

type ActionDraft = NonNullable<ReturnType<typeof parseActionDraft>>;
export interface FollowUpPlan {
  draft: ActionDraft;
  plan: ReviewFields;
  review?: FollowUpReview;
}

function text(value: unknown, max: number, mandatory = true): value is string {
  return (
    typeof value === "string" && value.length <= max && (!mandatory || value.trim().length > 0)
  );
}

export function parseFollowUp(raw: string | null): FollowUpPlan | null {
  if (!raw || raw.length > 13000) return null;
  try {
    const { draft: initial, plan, review } = JSON.parse(raw) as Partial<FollowUpPlan>;
    const draft = parseActionDraft(JSON.stringify(initial ?? null));
    if (!draft || !plan) return null;
    if (!reviewFields.every(({ key }) => text(plan[key], key === "owner" ? 120 : 550))) return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(plan.reviewDate)) return null;
    const { owner, reviewDate, execution, outcome, adjustment } = plan;
    const validated: FollowUpPlan = {
      draft,
      plan: { owner, reviewDate, execution, outcome, adjustment },
    };
    if (review) {
      const { execution, executionNote, observed, nextDecision, rationale } = review;
      if (
        !Object.hasOwn(executionLabels, execution) ||
        !Object.hasOwn(decisionLabels, nextDecision)
      )
        return null;
      if (!text(executionNote, 550) || !text(rationale, 550) || !text(observed, 550, false))
        return null;
      validated.review = {
        execution,
        executionNote,
        observed: execution === "pending" ? "" : observed,
        nextDecision,
        rationale,
      };
    }
    return validated;
  } catch {
    return null;
  }
}

export function followUpSummary({ draft, plan }: FollowUpPlan, review: FollowUpReview) {
  const observed = review.execution !== "pending" && review.observed.trim();
  return [
    "VitalOS · Evoluir · Devolutiva demonstrativa",
    draft.title,
    "Revisão prevista no plano · " + displayReviewValue("reviewDate", plan.reviewDate),
    "Critério de execução combinado\n" + plan.execution,
    "Execução relatada · " + executionLabels[review.execution] + "\n" + review.executionNote,
    "Resultado que seria observado\n" + plan.outcome,
    "Observação relatada\n" + (observed || "Ainda não observado."),
    "Próxima decisão · " + decisionLabels[review.nextDecision] + "\n" + review.rationale,
    "Avaliação de efeito · Não avaliado. Esta síntese registra o que a equipe relatou no cenário demonstrativo.",
  ].join("\n\n");
}
