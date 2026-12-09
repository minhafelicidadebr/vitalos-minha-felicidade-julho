import { describe, expect, test } from "bun:test";
import { buildFormativeFeedback } from "@/domain/survey/q1-formative-feedback";
import { Q1_PROTECTED_COPY_REAL_PROPOSAL as P } from "./q1-protected-copy.real-proposal";
import { ONDA1_COPY } from "./q1-onda1-copy";

const all = [P.where, P.anyCutHidden, ...Object.values(P.next)];

describe("microcopy real do estado protegido · proposta versionada", () => {
  test("sem faixa nem número de contagem, sem quantidade nem identidade de grupo", () => {
    for (const t of all) {
      expect(t).not.toMatch(/\d/);
      expect(t).not.toMatch(/menos de|mais de|abaixo de|limiar|respostas válidas|poucas respostas|um grupo|dois grupos|grupos protegidos/i);
    }
  });

  test("não está ligada ao pré-teste: o texto de referência do pré-teste segue intocado", () => {
    expect(P.linkedToPretest).toBe(false);
    expect(P.status).toBe("proposta");
    const pretest = buildFormativeFeedback({ state: "protected", synthetic: true, cycle: "x", label: "y" } as never, "trabalhador");
    expect(JSON.stringify(pretest)).toContain("Este grupo tem menos de 5 respostas válidas. Para proteger quem respondeu, não há leitura por grupo.");
  });

  test("a frase de recortes ocultos é a mesma já usada nas telas", () => {
    expect(P.anyCutHidden).toBe(ONDA1_COPY.anonymityNotice);
  });
});
