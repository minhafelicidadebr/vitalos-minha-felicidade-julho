// Painel do Ciclo GRO · contrato do mapa de módulos, da jornada e da copy (P1).
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ARVORE_GRO_Q1_V1 } from "./gro-tree/arvore-gro";
import {
  PAINEL_COPY,
  PAINEL_FORBIDDEN_WORDS,
  PAINEL_JOURNEY,
  PAINEL_JOURNEY_COPY,
  PAINEL_KPI_COPY,
  PAINEL_LEARNING_PATH,
  PAINEL_MODULES,
  PAINEL_PENDING_BLOCKS,
  PAINEL_PHASES,
  PAINEL_PRIORITY_COPY,
  PAINEL_SAFEGUARD_COPY,
  PAINEL_SHORTCUTS,
} from "./painel-copy";

const tree = readFileSync(join(import.meta.dir, "..", "..", "routeTree.gen.ts"), "utf8");
const folhas = new Map(ARVORE_GRO_Q1_V1.folhas.map((f) => [f.id, f]));

describe("Painel do Ciclo GRO · mapa de módulos", () => {
  test("4 fases na ordem da referência e 14 módulos com id único", () => {
    expect(PAINEL_PHASES.map((p) => p.code)).toEqual(["01", "02", "03", "04"]);
    expect(PAINEL_MODULES).toHaveLength(14);
    expect(new Set(PAINEL_MODULES.map((m) => m.id)).size).toBe(14);
    expect(PAINEL_PHASES.map((p) => PAINEL_MODULES.filter((m) => m.phase === p.id).length)).toEqual([4, 4, 4, 2]);
  });

  test("todo destino de rota aponta para uma rota que existe no app", () => {
    for (const m of PAINEL_MODULES) {
      if (m.destination.kind !== "rota") continue;
      expect(tree.includes(`fullPath: '${m.destination.to}'`)).toBe(true);
    }
  });

  test("módulo 'a fazer' aponta folha real da árvore GRO, com fatias que a fecham de fato", () => {
    const todo = PAINEL_MODULES.filter((m) => m.destination.kind === "a_fazer");
    expect(todo.map((m) => m.id)).toEqual(["aep", "aet"]);
    for (const m of todo) {
      if (m.destination.kind !== "a_fazer") continue;
      const f = folhas.get(m.destination.leaf.folha);
      expect(f).toBeDefined();
      for (const code of m.destination.leaf.fatias) expect(f!.fatias).toContain(code);
    }
  });

  test("blocos em 'a fazer' (6, 7, 9–12) citam folha e fatias reais", () => {
    expect(PAINEL_PENDING_BLOCKS.map((b) => b.n)).toEqual([6, 7, 9, 10, 11, 12]);
    for (const b of PAINEL_PENDING_BLOCKS) {
      const f = folhas.get(b.leaf.folha);
      expect(f).toBeDefined();
      for (const code of b.leaf.fatias) expect(f!.fatias).toContain(code);
    }
  });

  test("jornada: 7 etapas, folhas existentes, módulo de destino existente", () => {
    expect(PAINEL_JOURNEY).toHaveLength(7);
    const ids = new Set(PAINEL_MODULES.map((m) => m.id));
    for (const step of PAINEL_JOURNEY) {
      expect(step.leaves.length).toBeGreaterThan(0);
      for (const l of step.leaves) expect(folhas.has(l)).toBe(true);
      expect(ids.has(step.module)).toBe(true);
    }
  });

  test("atalhos e KPIs levam a módulos que existem", () => {
    const ids = new Set(PAINEL_MODULES.map((m) => m.id));
    for (const s of PAINEL_SHORTCUTS) expect(ids.has(s)).toBe(true);
    for (const k of ["ciclo", "adesao", "fatores", "medidas", "documentos"] as const) expect(ids.has(PAINEL_KPI_COPY[k].module)).toBe(true);
  });
});

describe("Painel do Ciclo GRO · copy (I6)", () => {
  const texts = JSON.stringify([
    PAINEL_COPY,
    PAINEL_MODULES,
    PAINEL_LEARNING_PATH,
    PAINEL_KPI_COPY,
    PAINEL_PRIORITY_COPY,
    PAINEL_JOURNEY,
    PAINEL_JOURNEY_COPY,
    PAINEL_PENDING_BLOCKS,
    Object.values(PAINEL_SAFEGUARD_COPY).map((s) => [s.title, s.body(5)]),
  ]).toLowerCase();

  test("nenhuma palavra vedada (blindagem, conforme MTE, laudo, garantido)", () => {
    for (const w of PAINEL_FORBIDDEN_WORDS) expect(texts.includes(w)).toBe(false);
  });

  test("o aviso deixa claro que questionário é rastreio e que risco exige assinatura do RT (I7)", () => {
    expect(PAINEL_COPY.disclaimer).toContain("rastreio");
    expect(PAINEL_COPY.disclaimer).toContain("assinatura do responsável técnico");
  });

  test("cada passo do roteiro tem as três partes da janela 'i'", () => {
    expect(PAINEL_LEARNING_PATH.map((s) => s.title)).toEqual(["Entender", "Decidir", "Acompanhar"]);
    for (const s of PAINEL_LEARNING_PATH) for (const k of ["meaning", "next", "limit"] as const) expect(s.guide[k].length).toBeGreaterThan(20);
  });
});
