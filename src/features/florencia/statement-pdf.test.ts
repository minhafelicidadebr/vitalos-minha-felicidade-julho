import { expect, test } from "bun:test";
import { themes } from "./discoveries";
import { statementPdf } from "./statement-pdf";

const logos = {
  ift: await Bun.file("src/assets/instituto-felicidade-para-todos-logo-transparent.png").bytes(),
  vitalos: await Bun.file("public/brand/vitalos/vitalos-logo-horizontal-on-light.png").bytes(),
};
const ids = themes.flatMap((theme) => theme.items.map((item) => item.id));

test("sem prática reconhecida não há declaração", () => {
  expect(() => statementPdf(["desconhecida"], "", logos)).toThrow("Sem práticas");
});

for (const done of [ids.slice(0, 1), ids]) {
  test(`PDF com ${done.length} prática(s) contém as duas marcas em A4 horizontal`, () => {
    const doc = statementPdf(done, "João Gonçalves", logos);
    expect(doc.getNumberOfPages()).toBe(1);
    expect(doc.internal.pageSize.getWidth()).toBeCloseTo(841.89, 1);
    const pdf = doc.output();
    expect(pdf).toContain("/Width 2400");
    expect(pdf).toContain("/Width 1200");
  }, 15000);
}

test("a declaração de coleção rejeita lote inexistente, incompleto ou com marca duplicada", () => {
  const marks = ["TED-001", "TED-002", "TED-003", "TED-004", "TED-004", "TED-006"];
  for (const batch of [0, 1, 2, 10]) {
    expect(() => statementPdf(marks, "", logos, batch)).toThrow("Coleção incompleta");
  }
});
