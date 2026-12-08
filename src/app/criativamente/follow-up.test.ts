import { expect, test } from "bun:test";
import { actionDraftFromDecision, type ReviewFields } from "./action-transfer";
import { recommend } from "./decision";
import { followUpSummary, parseFollowUp, type FollowUpReview } from "./follow-up";

const draft = actionDraftFromDecision({
  theme: "voice",
  proposal: recommend("voice", "demo")[0],
  approvedOn: "",
})!;
const plan: ReviewFields = {
  owner: "Liderança",
  reviewDate: "2026-12-19",
  execution: "Prazo combinado",
  outcome: "Equipe conhece o canal",
  adjustment: "Rever o canal se houver barreira",
};
const review: FollowUpReview = {
  execution: "partial",
  executionNote: "Primeiro turno recebeu retorno",
  observed: "Primeiro turno identificou o canal",
  nextDecision: "adjust",
  rationale: "Incluir o segundo turno no teste",
};

test("conserva plano, execução observada e próxima decisão em uma síntese demonstrativa", () => {
  const model = parseFollowUp(JSON.stringify({ draft, plan, review }))!;
  expect(model.review).toEqual(review);
  const summary = followUpSummary(model, model.review!);
  expect(summary).toContain("Execução relatada · Executada em parte");
  expect(summary).toContain("Próxima decisão · Ajustar");
  expect(summary).toContain("19/12/2026");
  expect(summary).toContain("Avaliação de efeito · Não avaliado");
});

test("omite observações quando a intervenção está pendente e recusa enum inválido", () => {
  const model = parseFollowUp(
    JSON.stringify({ draft, plan, review: { ...review, execution: "pending" } }),
  )!;
  expect(model.review?.observed).toBe("");
  expect(followUpSummary(model, model.review!)).toContain("Ainda não observado");
  expect(
    parseFollowUp(JSON.stringify({ draft, plan, review: { ...review, nextDecision: "PUBLICAR" } })),
  ).toBeNull();
});
