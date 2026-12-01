import { expect, test } from "bun:test";
import { searchQ1Evidence } from "./q1-evidence-search";

test("consulta por termo com acento e por ID do instrumento", () => {
  const support = searchQ1Evidence("Como melhorar o apoio da supervisão?");
  expect(support.kind === "themes" && support.rows.map(({ id }) => id)).toEqual(["interpersonal_relationships", "leadership"]);
  const item = searchQ1Evidence("O que observar no item 14A?");
  expect(item.kind === "themes" && item.rows.map(({ id }) => id)).toEqual(["work_family_conflicts"]);
});

test("recupera as orientações revisadas e rejeita perguntas sem fonte", () => {
  expect(searchQ1Evidence("O COPSOQ é obrigatório?").kind).toBe("answer");
  expect(searchQ1Evidence("Posso usar os cortes de Portugal?").kind).toBe("answer");
  expect(searchQ1Evidence("Qual o prazo obrigatório para enviar ao eSocial?").kind).toBe("unmatched");
  expect(searchQ1Evidence(" ").kind).toBe("empty");
});
