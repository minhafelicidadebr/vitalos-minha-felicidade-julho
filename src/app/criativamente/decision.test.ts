import { describe, expect, test } from "bun:test";
import {
  communicationBrief,
  decisionSections,
  recommend,
  themes,
  type DecisionDocument,
  type ThemeId,
} from "./decision";
import { renderCriativamentePdf } from "./pdf";

describe("Criativamente", () => {
  test("ajusta o benefício à condição de acesso sem retirar a intervenção", () => {
    const ready = recommend("voice", "demo", "team", "confirmed");
    for (const schedule of ["unknown", "unavailable"] as const) {
      const pending = recommend("voice", "demo", "team", schedule);
      expect(pending[0]).toEqual(ready[0]);
      expect(pending[1].title).toBe("Preparar o acesso à atividade");
      const document = {
        theme: "voice" as const,
        proposal: pending[1],
        approvedOn: "2026-12-04T12:00:00Z",
        schedule,
      };
      const condition = decisionSections(document).find(
        ({ label }) => label === "Condição informada na comparação",
      );
      expect(condition?.body).toContain(schedule === "unknown" ? "em verificação" : "Sem horário");
      expect(renderCriativamentePdf(document).output()).toContain("Preparar o acesso");
    }
  });
  test("mantém a intervenção em Q2 e adapta o benefício ao destinatário", () => {
    const team = recommend("voice", "demo", "team");
    const individual = recommend("voice", "demo", "individual");
    const community = recommend("voice", "demo", "community");
    expect(team.map(({ kind }) => kind)).toEqual(["action", "benefit"]);
    expect(individual[0]).toEqual(team[0]);
    expect(community[0]).toEqual(team[0]);
    expect(new Set([team[1].title, individual[1].title, community[1].title]).size).toBe(3);
  });

  for (const theme of Object.keys(themes) as ThemeId[]) {
    test("a leitura protegida não retorna propostas para " + theme, () => {
      expect(recommend(theme, "protected")).toEqual([]);
    });
  }

  test("oferece investigação para uma lente sem vínculo de intervenção", () => {
    const document: DecisionDocument = {
      theme: "strengths",
      proposal: recommend("strengths", "demo")[0],
      approvedOn: "2026-12-04T12:00:00Z",
    };
    expect(document.proposal.kind).toBe("investigation");
    expect(decisionSections(document).some(({ label }) => label === "Limite da orientação")).toBe(
      true,
    );
  });

  test("exporta o documento aprovado e mantém texto particular fora do briefing padrão", () => {
    const document: DecisionDocument = {
      theme: "voice",
      proposal: {
        ...recommend("voice", "demo")[0],
        title: "Retorno piloto confirmado",
        description: "Marcador privado de teste",
      },
      approvedOn: "2026-12-04T12:00:00Z",
    };
    const pdf = renderCriativamentePdf(document).output();
    expect(pdf.startsWith("%PDF-")).toBe(true);
    expect(pdf).toContain("Retorno piloto confirmado");
    expect(pdf).toContain("Marcador privado de teste");
    expect(pdf).toContain("/S /URI");
    expect(pdf).toContain("https://doi.org/10.2307/2666999");
    expect(communicationBrief(document)).not.toContain("Marcador privado de teste");
  });
});
