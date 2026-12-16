import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import raw from "./arvore-gro-q1.v1.json";
import { ARVORE_GRO_Q1_V1, carregarArvoreGro, resumirArvoreGro, SITUACOES_GRO } from "./arvore-gro";
import { ARVORE_GRO_DOC_PATH, renderArvoreGroDocument } from "./arvore-gro-document";

const clone = () => JSON.parse(JSON.stringify(raw)) as any;
const doc = readFileSync(ARVORE_GRO_DOC_PATH, "utf8").replace(/\r\n/g, "\n");

/** Linhas de uma tabela markdown logo após o cabeçalho dado (sem cabeçalho e separador). */
function table(heading: string): string[][] {
  const lines = doc.split("\n");
  const start = lines.findIndex((l) => l.startsWith(heading));
  expect(start).toBeGreaterThan(-1);
  const rows: string[][] = [];
  let inTable = false;
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith("#")) break;
    if (line.startsWith("|")) {
      inTable = true;
      rows.push(line.split("|").slice(1, -1).map((c) => c.trim()));
    } else if (inTable) break;
  }
  return rows.slice(2);
}

describe("G9 · árvore GRO Q1 — catálogo e loader", () => {
  test("o catálogo oficial carrega: 8 ramos, 34 folhas, 18 fatias", () => {
    expect(ARVORE_GRO_Q1_V1.versao).toBe("arvore-gro-q1.v1");
    expect(ARVORE_GRO_Q1_V1.ramos).toHaveLength(8);
    expect(ARVORE_GRO_Q1_V1.folhas).toHaveLength(34);
    expect(Object.keys(ARVORE_GRO_Q1_V1.fatias)).toHaveLength(18);
  });

  test("resumo: 4 diferenciais, 3 já fazemos, 14 parciais, 13 lacunas", () => {
    const r = resumirArvoreGro(ARVORE_GRO_Q1_V1);
    expect(r.porSituacao).toEqual({ diferencial: 4, ja_fazemos: 3, parcial: 14, lacuna: 13 });
    expect(r.total).toBe(34);
    expect(r.porRamo.map((p) => p.total)).toEqual([4, 5, 5, 7, 3, 5, 2, 3]);
    expect(r.porRamo.reduce((s, p) => s + p.total, 0)).toBe(34);
    for (const p of r.porRamo) expect(SITUACOES_GRO.reduce((s, k) => s + p.porSituacao[k], 0)).toBe(p.total);
  });

  test("índice fatia → folhas: G2 fecha 3.2, 4.3, 5.1, 8.3; G9 e M7 não têm folha própria", () => {
    const r = resumirArvoreGro(ARVORE_GRO_Q1_V1);
    expect(r.folhasPorFatia.G2).toEqual(["3.2", "4.3", "5.1", "8.3"]);
    expect(r.folhasPorFatia.G1).toEqual(["1.1", "1.2", "1.3"]);
    expect(r.folhasPorFatia.G5).toEqual(["2.4", "8.1", "8.2"]);
    expect(r.folhasPorFatia.G9).toEqual([]);
    expect(r.folhasPorFatia.M7).toEqual([]);
  });

  const casos: Array<[string, (c: any) => void, RegExp]> = [
    ["id duplicado", (c) => (c.folhas[1].id = c.folhas[0].id), /folha duplicada: 1\.1/],
    ["ramo inexistente", (c) => (c.folhas[0].ramo = 9), /ramo inexistente: 9/],
    ["folha fora do prefixo do ramo", (c) => (c.folhas[0].ramo = 2), /não pertence ao ramo 2/],
    ["fatia fora do mapa", (c) => (c.folhas[0].fatias = ["G99"]), /fatia fora do mapa: G99/],
    ["fatia repetida", (c) => (c.folhas[0].fatias = ["G1", "G1"]), /repete a fatia G1/],
    ["situação inventada", (c) => (c.folhas[0].situacao = "conforme"), /situação inválida: conforme/],
    ["exigência vazia", (c) => (c.folhas[0].exigencia = "  "), /sem exigência/],
    ["evidência vazia", (c) => (c.folhas[0].evidencia = ""), /sem evidência/],
    ["lacuna sem fatia", (c) => (c.folhas.find((f: any) => f.id === "1.4").fatias = []), /1\.4 \(lacuna\) sem fatia/],
    ["ramo duplicado", (c) => c.ramos.push({ id: 1, nome: "x" }), /ramo duplicado: 1/],
    ["situações fora da ordem", (c) => c.situacoes.reverse(), /situacoes deve ser exatamente/],
    ["data malformada", (c) => (c.data = "16/12/2026"), /data fora do formato/],
    ["código de fatia inválido", (c) => (c.fatias.X1 = "x"), /código de fatia inválido: X1/],
  ];
  for (const [nome, mutar, erro] of casos)
    test(`recusa o catálogo com ${nome}`, () => {
      const c = clone();
      mutar(c);
      expect(() => carregarArvoreGro(c)).toThrow(erro);
    });

  test("diferencial e já fazemos podem não ter fatia (já coberto)", () => {
    const sem = ARVORE_GRO_Q1_V1.folhas.filter((f) => f.fatias.length === 0).map((f) => f.situacao);
    expect(sem.length).toBeGreaterThan(0);
    for (const s of sem) expect(["diferencial", "ja_fazemos"]).toContain(s);
  });
});

describe("G9 · árvore GRO Q1 — paridade catálogo × documento", () => {
  test("o documento versionado é exatamente o gerado do catálogo", () => {
    expect(doc).toBe(renderArvoreGroDocument(ARVORE_GRO_Q1_V1));
  });

  test("contagens recalculadas das tabelas do documento batem com o catálogo", () => {
    const folhas = ARVORE_GRO_Q1_V1.ramos.flatMap((r) => table(`### Ramo ${r.id} `));
    expect(folhas.map((f) => f[0])).toEqual(ARVORE_GRO_Q1_V1.folhas.map((f) => f.id));
    const porSituacao = Object.fromEntries(SITUACOES_GRO.map((s) => [s, folhas.filter((f) => f[3] === s).length]));
    expect(porSituacao).toEqual({ diferencial: 4, ja_fazemos: 3, parcial: 14, lacuna: 13 });
    const tabelaSituacoes = table("## 1.").filter((l) => l[0] !== "total");
    for (const [code, , , n] of tabelaSituacoes) expect(Number(n)).toBe(porSituacao[code as keyof typeof porSituacao]);
  });

  test("o documento mostra evidência e nunca afirma conformidade", () => {
    expect(doc).not.toMatch(/conforme (a )?NR-?1/i);
    expect(doc).not.toMatch(/em conformidade com/i);
    expect(doc).toContain("ele não atesta conformidade legal");
  });
});
