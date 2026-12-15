import { describe, expect, test } from "bun:test";
import { challenges, canContribute, progressFor } from "./cooperative-challenges";

describe("Regras demonstrativas do painel", () => {
  const byId = (id: string) => challenges.find((c) => c.id === id)!;
  test("crédito coletivo interequipes é único por perfil de exemplo", () => {
    const c = byId("oficina-musica");
    expect(progressFor(c, "gestao", ["gestao", "gestao", "operacoes"])).toEqual({
      current: 260,
      remaining: 40,
      recorded: true,
    });
  });
  test("perfil de gestão de outro setor não entra em desafio exclusivo", () => {
    const c = byId("semana-foco");
    expect(canContribute(c, "gestao")).toBe(false);
    expect(progressFor(c, "gestao", ["gestao"]).current).toBe(4);
    expect(progressFor(c, "atendimento", ["atendimento"]).remaining).toBe(0);
  });
  test("meta pessoal é independente da prática de outro perfil", () => {
    expect(progressFor(byId("pratica-individual"), "operacoes", ["gestao"]).current).toBe(0);
  });
  test("meta comunitária satura e mantém o destinatário", () => {
    const c = byId("livros-em-rede");
    expect(progressFor(c, "operacoes", ["gestao", "atendimento"]).current).toBe(c.target);
    expect(c.beneficiary).toContain("Biblioteca");
  });
  test("cada etapa tem entrada e as ofertas vinculadas têm ficha única", () => {
    expect(new Set(challenges.map((c) => c.stage)).size).toBe(4);
    const ids = challenges.flatMap((c) => (c.offer ? [c.offer] : []));
    expect(new Set(ids).size).toBe(ids.length);
    expect(challenges.some((c) => c.offer === "familias")).toBe(false);
  });
});
