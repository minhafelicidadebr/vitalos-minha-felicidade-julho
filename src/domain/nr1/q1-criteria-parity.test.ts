import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { Q1_CRITERIA_REGISTRY, Q1_CRITERIA_V1 } from "@/engine/nr1/q1-criteria";
import { classifyRisk, probabilityFromLoad } from "@/engine/nr1/pgr-engine";
import { Q1_CRITERIA_DOC_PATH, renderQ1CriteriaDocument } from "./q1-criteria-document";

// Normaliza fim de linha: o checkout no Windows pode trazer CRLF.
const doc = readFileSync(Q1_CRITERIA_DOC_PATH, "utf8").replace(/\r\n/g, "\n");

/** Linhas de uma tabela markdown que começa logo após o cabeçalho dado. */
function table(heading: string): string[][] {
  const lines = doc.split("\n");
  const start = lines.findIndex((l) => l.startsWith(heading));
  expect(start).toBeGreaterThan(-1);
  const rows: string[][] = [];
  let inTable = false;
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith("## ")) break;
    if (line.startsWith("|")) {
      inTable = true;
      rows.push(line.split("|").slice(1, -1).map((c) => c.trim()));
    } else if (inTable) break;
  }
  return rows.slice(2); // sem cabeçalho e separador
}

// Classificador INDEPENDENTE do motor: lê só o documento.
const docProb = table("## 1.").map(([code, , pts, min]) => ({ code, score: Number(pts), min: Number(min) }));
const docLevels = table("## 4.").map(([code, , min, max, priority]) => ({ code, min: Number(min), max: Number(max), priority }));
function probFromDoc(load: number) {
  return [...docProb].sort((a, b) => b.min - a.min).find((p) => load >= p.min) ?? docProb[docProb.length - 1]!;
}
function levelFromDoc(score: number) {
  return docLevels.find((l) => score >= l.min && score <= l.max)!.code;
}

// Cópia literal do comportamento anterior à Onda 1 (pin numérico: v1 não pode mudar nada).
function legacyProb(load: number) {
  if (load >= 75) return { band: "muito_alta", score: 4 };
  if (load >= 60) return { band: "alta", score: 3 };
  if (load >= 40) return { band: "media", score: 2 };
  return { band: "baixa", score: 1 };
}
function legacyLevel(score: number) {
  return score >= 12 ? "critico" : score >= 8 ? "alto" : score >= 4 ? "moderado" : "baixo";
}

const LOADS = Array.from({ length: 2001 }, (_, i) => i / 20 - 0); // 0..100 em passos de 0,05
const EDGE_LOADS = [-1, 0, 39.999, 40, 59.999, 60, 74.999, 75, 100, 101];

describe("E2 · q1-criteria.v1 — paridade cálculo × documento", () => {
  test("o documento versionado é exatamente o gerado do contrato", () => {
    expect(doc).toBe(renderQ1CriteriaDocument(Q1_CRITERIA_V1));
  });

  test("probabilidade: motor = tabela do documento = comportamento anterior, em toda a faixa", () => {
    for (const load of [...LOADS, ...EDGE_LOADS]) {
      const engine = probabilityFromLoad(load);
      expect(engine).toEqual(legacyProb(load) as never);
      const fromDoc = probFromDoc(load);
      expect(fromDoc.code).toBe(engine.band);
      expect(fromDoc.score).toBe(engine.score);
    }
  });

  test("matriz e níveis: motor = documento = anterior para as 16 células", () => {
    for (let p = 1; p <= 4; p++)
      for (let s = 1; s <= 4; s++) {
        const { level, score } = classifyRisk(p, s);
        expect(score).toBe(p * s);
        expect(level).toBe(legacyLevel(score) as never);
        expect(levelFromDoc(score)).toBe(level);
        expect(doc).toContain(` ${score} ${level} `);
      }
  });

  test("níveis cobrem 1..16 sem buraco nem sobreposição", () => {
    const covered = new Set<number>();
    for (const l of docLevels) for (let s = l.min; s <= l.max; s++) {
      expect(covered.has(s)).toBe(false);
      covered.add(s);
    }
    expect([...covered].sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
  });

  test("a matriz é 4×4 e nenhum texto do motor fala em 5×5", () => {
    expect(Q1_CRITERIA_V1.matrix.probabilityScores).toHaveLength(4);
    expect(Q1_CRITERIA_V1.matrix.severityScores).toHaveLength(4);
    const src = readFileSync("src/engine/nr1/pgr-engine.ts", "utf8");
    expect(src).not.toContain("5×5");
    expect(doc).toContain("Matriz 4×4");
  });

  test("contrato versionado: a v1 está registrada e a pontuação máxima é 16", () => {
    expect(Q1_CRITERIA_REGISTRY["q1-criteria.v1"]).toBe(Q1_CRITERIA_V1);
    expect(Math.max(...docLevels.map((l) => l.max))).toBe(16);
  });

  test("cortes 40/60/75 e 4/8/12 ficam classificados como critério interno pendente, com fontes e lacunas no documento", () => {
    const m = Q1_CRITERIA_V1.methodStatus;
    expect([m.probabilityCuts, m.levelCuts, m.deadlines]).toEqual([
      "criterio_interno_pendente_revisao_metodologica",
      "criterio_interno_pendente_revisao_metodologica",
      "criterio_interno_pendente_revisao_metodologica",
    ]);
    expect(doc).toContain("Faixas de probabilidade (40/60/75): Critério interno VitalOS, pendente de revisão metodológica.");
    expect(doc).toContain("Cortes de nível (4/8/12): Critério interno VitalOS, pendente de revisão metodológica.");
    expect(m.gaps).toHaveLength(3);
    for (const h of ["2865e511aa76e58e", "6f713c2b73743516", "01c3f225c3ca29a0"]) expect(doc).toContain(h);
    expect(doc).not.toMatch(/sustentado por fonte oficial/i);
  });
});
