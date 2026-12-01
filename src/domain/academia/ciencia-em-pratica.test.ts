import { describe, expect, test } from "bun:test";
import { CATALOG, RADAR, SE_ENTAO, THEMES, checkPlan } from "./ciencia-em-pratica";

describe("catálogo Ciência em prática", () => {
  test("ids estáveis, versão, fontes com DOI e limites, hipóteses rotuladas", () => {
    expect(CATALOG.map((c) => c.id)).toEqual(["radar-atencao", "plano-se-entao"]);
    for (const c of CATALOG) {
      expect(c.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(c.sources.length).toBeGreaterThan(0);
      for (const s of c.sources) {
        expect(s.url.startsWith("https://doi.org/10.")).toBe(true);
        expect(s.limits.length).toBeGreaterThan(40);
        expect(s.verified).toContain("Crossref");
      }
      expect(c.hypotheses.every((h) => /hipótese/i.test(h))).toBe(true);
      expect(THEMES.some((t) => t.id === c.theme)).toBe(true);
    }
  });
  test("fonte sem resumo conferido não afirma direção nem tamanho de efeito", () => {
    for (const c of CATALOG)
      for (const s of c.sources) {
        if (s.abstractChecked) continue;
        const text = [s.observed, ...c.supportedClaims].join(" ");
        expect(text).not.toMatch(/alcanç(ou|aram) mais|associad|aument|reduz|melhor(a|ou)/i);
        expect(s.observed).toMatch(/não conferido/i);
      }
    expect(CATALOG.some((c) => c.sources.some((s) => !s.abstractChecked))).toBe(true);
  });
  test("sem afirmação de efeito garantido, percentual ou conclusão clínica", () => {
    const text = JSON.stringify({ CATALOG, RADAR, SE_ENTAO });
    expect(text).not.toMatch(/garante|comprovad[oa] que|cientificamente provado|\d+\s?%/i);
  });
  test("cada papel tem uma escolha adequada e uma fora do papel no Radar", () => {
    for (const r of Object.values(RADAR.apply)) {
      expect(r.choices.some((c) => c.fits)).toBe(true);
      expect(r.choices.some((c) => !c.fits)).toBe(true);
    }
  });
});

describe("checkPlan", () => {
  const good = {
    trigger: "Se dois pedidos chegarem com o mesmo prazo",
    owner: "Eu",
    action: "pedir confirmação de prioridade pelo canal combinado",
    review: "Na próxima reunião",
  };
  test("plano completo passa; genérico e incompleto recebem orientação", () => {
    expect(checkPlan(good, "equipe")).toEqual([]);
    expect(
      checkPlan({ ...good, action: "melhorar a comunicação da equipe" }, "equipe")[0],
    ).toContain("genérica");
    expect(checkPlan({ trigger: "", owner: "", action: "", review: "" }, null)).toHaveLength(4);
  });
  test("obstáculo de outra instância exige levar o tema a quem decide", () => {
    expect(
      checkPlan({ ...good, action: "resolver o prazo com a equipe hoje mesmo" }, "superior").join(
        " ",
      ),
    ).toContain("outra instância");
    expect(
      checkPlan(
        { ...good, action: "levar o prazo à área que decide, na reunião mensal" },
        "superior",
      ),
    ).toEqual([]);
  });
});
