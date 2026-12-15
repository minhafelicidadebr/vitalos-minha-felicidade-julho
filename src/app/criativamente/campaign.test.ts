import { describe, expect, test } from "bun:test";
import { campaignHtml, createCampaignSlides } from "./campaign";
import { recommend, type DecisionDocument } from "./decision";

const document: DecisionDocument = {
  theme: "voice",
  proposal: recommend("voice", "demo", "team", "unavailable")[1],
  schedule: "unavailable",
  approvedOn: "2026-12-04T12:00:00Z",
};

describe("Apresentação do Criativamente", () => {
  test("leva a decisão, a condição de acesso, o acompanhamento e a fonte à apresentação", () => {
    const slides = createCampaignSlides(document);
    expect(slides).toHaveLength(5);
    expect(slides[1].title).toBe(document.proposal.title);
    expect(slides[2].body).toContain("Sem horário acessível");
    expect(slides[3].body).toContain(document.proposal.measure);
    expect(campaignHtml(slides)).toContain('href="https://doi.org/10.2307/2666999"');
  });

  test("renderiza a edição como texto e usa somente o link curado", () => {
    const html = campaignHtml([
      {
        section: "Proposta",
        title: "Aprender <em>juntos</em>",
        body: "Ouvir & revisar",
        source: "https://example.invalid/nao-curado",
      },
    ]);
    expect(html).toContain("Aprender &lt;em&gt;juntos&lt;/em&gt;");
    expect(html).toContain("Ouvir &amp; revisar");
    expect(html).not.toContain("example.invalid");
    expect(html).not.toContain("<script");
  });
});
