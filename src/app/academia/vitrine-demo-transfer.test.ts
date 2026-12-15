import { describe, expect, test } from "bun:test";
import { parseDemoOfferDraft, type DemoOfferDraft } from "./vitrine-demo-transfer";

const draft: DemoOfferDraft = {
  title: "Oficina de escuta",
  description: "Prática voluntária em horário acessível.",
  audience: "Lideranças da equipe piloto",
  destination: "Cuidar de nós",
};

describe("Rascunho demonstrativo da Lojinha", () => {
  test("aceita somente os campos da passagem", () => {
    const result = parseDemoOfferDraft(
      JSON.stringify({ ...draft, sponsor: "Fictício", approved: true }),
    );
    expect(result).toEqual(draft);
  });

  test("recusa conteúdo inválido ou que não cabe no formulário", () => {
    for (const raw of [
      null,
      "{}",
      "não é JSON",
      JSON.stringify({ ...draft, destination: "sem destino" }),
      JSON.stringify({ ...draft, title: "a".repeat(101) }),
    ]) {
      expect(parseDemoOfferDraft(raw)).toBeNull();
    }
  });
});
