import { describe, expect, test } from "bun:test";
import { actionDraftFromDecision } from "./action-transfer";
import { recommend } from "./decision";
import { renderNextListeningPdf } from "./pdf";
import {
  hasReviewedFollowUp,
  listeningText,
  nextListening,
  restoreListening,
  serializeListening,
} from "./next-listening";

const context = {
  draft: actionDraftFromDecision({
    theme: "voice",
    proposal: recommend("voice", "demo")[0],
    approvedOn: "",
  })!,
  plan: {
    owner: "Liderança",
    reviewDate: "2026-12-20",
    execution: "Retorno no prazo",
    outcome: "Conhecimento do canal",
    adjustment: "Ajustar se houver barreira por turno",
  },
  review: {
    execution: "partial",
    executionNote: "Um turno recebeu retorno",
    observed: "A equipe apontou o canal",
    nextDecision: "adjust",
    rationale: "Incluir o segundo turno",
  },
} as const;

describe("Próxima escuta do Criativamente", () => {
  test("retoma a revisão e exige nova conferência após editar na mesma aba", () => {
    const draft = { ...nextListening(context), question: "Como o retorno chegou a cada turno?" };
    const reviewed = { draft, reviewed: true };
    expect(restoreListening(context, serializeListening(context, reviewed))).toEqual(reviewed);
    const edited = { draft: { ...draft, question: "" }, reviewed: false };
    expect(restoreListening(context, serializeListening(context, edited))).toEqual(edited);
    expect(
      restoreListening(context, serializeListening(context, { ...edited, reviewed: true })),
    ).toEqual(edited);
  });

  test("recusa o rascunho de outra devolutiva e conteúdo inválido", () => {
    const draft = nextListening(context);
    const saved = serializeListening(context, { draft, reviewed: true });
    const revised = { ...context, review: { ...context.review, rationale: "Novo critério" } };
    expect(restoreListening(revised, saved)).toBeNull();
    expect(restoreListening(context, "texto inválido")).toBeNull();
    expect(
      restoreListening(
        context,
        serializeListening(context, {
          draft: { ...draft, question: "x".repeat(551) },
          reviewed: true,
        }),
      ),
    ).toBeNull();
  });

  test("apresenta a barreira de execução quando o teste está pendente", () => {
    const pending = { ...context, review: { ...context.review, execution: "pending" as const } };
    const draft = nextListening(pending);
    expect(draft.question).toContain("impediu a execução");
    const text = listeningText(pending, draft);
    expect(text).toContain("Ainda não observada.");
    expect(text).not.toContain(context.review.observed);
  });

  test("mantém a origem de uma devolutiva revisada no arquivo com a pergunta editada", () => {
    expect(hasReviewedFollowUp({ draft: context.draft, plan: context.plan })).toBe(false);
    expect(nextListening(context).question).toContain("depois do ajuste");
    expect(
      nextListening({ ...context, review: { ...context.review, nextDecision: "close" } }).question,
    ).toContain("outra mudança");
    const text = listeningText(context, {
      ...nextListening(context),
      question: "Como o retorno chegou a cada turno?",
    });
    expect(text).toContain(context.review.rationale);
    expect(text).toContain("Como o retorno chegou a cada turno?");
    expect(text).toContain("escuta qualitativa complementar");
  });

  test("gera PDF demonstrativo com a pergunta e o limite de interpretação", () => {
    const pdf = renderNextListeningPdf(context, nextListening(context)).output();
    expect(pdf).toContain("Da devolutiva à próxima conversa");
    expect(pdf).toContain("Como o retorno às sugestões chegou a cada turno depois do ajuste?");
    expect(pdf).toContain("não avaliam, por si só, a eficácia");
  });

  test("leva o piloto de carga do Q1 à escuta pelo contexto das entregas", () => {
    const [investigation, proposal] = recommend("workload", "demo");
    expect(investigation.kind).toBe("investigation");
    const draft = actionDraftFromDecision({ theme: "workload", proposal, approvedOn: "" })!;
    const listening = nextListening({ ...context, draft });
    expect(listening.question).toContain("entregas ainda disputaram");
    expect(listening.participants).toBe(draft.audience);
  });
});
