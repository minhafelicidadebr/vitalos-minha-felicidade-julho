import { describe, expect, test } from "bun:test";
import { ARVORE_GRO_Q1_V1 } from "./gro-tree/arvore-gro";
import { PAINEL_MODULES } from "./painel-copy";
import { folhasDoModulo, PAINEL_MODULE_FOLHAS } from "./painel-guia-mte";

describe("W2 · módulos do painel × árvore GRO (Guia MTE)", () => {
  const declaradas = Object.values(PAINEL_MODULE_FOLHAS).flat();

  test("as 34 folhas aparecem em algum módulo, cada uma em um só", () => {
    expect(ARVORE_GRO_Q1_V1.folhas).toHaveLength(34);
    for (const f of ARVORE_GRO_Q1_V1.folhas) expect(declaradas).toContain(f.id);
    expect(new Set(declaradas).size).toBe(declaradas.length);
    expect(declaradas).toHaveLength(34);
  });

  test("nenhuma folha inventada e nenhum módulo inexistente", () => {
    const ids = new Set(ARVORE_GRO_Q1_V1.folhas.map((f) => f.id));
    for (const id of declaradas) expect(ids.has(id)).toBe(true);
    const modulos = new Set(PAINEL_MODULES.map((m) => m.id));
    for (const m of Object.keys(PAINEL_MODULE_FOLHAS)) expect(modulos.has(m)).toBe(true);
  });

  test("todo módulo declara ao menos uma folha; módulo 'a fazer' declara a folha que o libera", () => {
    for (const m of PAINEL_MODULES) {
      expect(folhasDoModulo(m.id).length).toBeGreaterThan(0);
      if (m.destination.kind === "a_fazer") expect(PAINEL_MODULE_FOLHAS[m.id]).toContain(m.destination.leaf.folha);
    }
  });
});
