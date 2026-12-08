import { expect, test } from "bun:test";
import { actionDraftFromDecision, actionPlanText, parseActionDraft } from "./action-transfer";
import { recommend } from "./decision";

test("encaminha apenas intervenções e descarta campos fora da ficha", () => {
  const [action, benefit] = recommend("voice", "demo");
  expect(actionDraftFromDecision({ theme: "voice", approvedOn: "", proposal: benefit })).toBeNull();
  const draft = actionDraftFromDecision({ theme: "voice", approvedOn: "", proposal: action });
  expect(draft?.title).toBe(action.title);
  expect(parseActionDraft(JSON.stringify({ ...action, theme: "voice", published: true }))).toEqual(
    draft,
  );
  expect(parseActionDraft(JSON.stringify(action))?.theme).toBeUndefined();
  expect(parseActionDraft(JSON.stringify({ ...action, owner: "  " }))).toBeNull();
});

test("mantém execução, resultado e ajuste independentes na ficha", () => {
  const [proposal] = recommend("voice", "demo");
  const draft = actionDraftFromDecision({ theme: "voice", approvedOn: "", proposal })!;
  const file = actionPlanText(draft, {
    owner: "Liderança do turno",
    reviewDate: "2026-12-18",
    execution: "Retornos no prazo",
    outcome: "A equipe identifica o canal de retorno",
    adjustment: "Trocar de canal se houver barreira",
  });
  expect(file).toContain("O que comprova a execução?\nRetornos no prazo");
  expect(file).toContain("O que a equipe espera observar?\nA equipe identifica o canal de retorno");
  expect(file).toContain("Quando ajustar ou interromper?\nTrocar de canal se houver barreira");
});
