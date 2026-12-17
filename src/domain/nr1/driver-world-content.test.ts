import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { detectGuardrailViolation, retrieveChunks } from "@/engine/ai/copilot-engine";
import { QUIZ_DIFFICULTY_ORDER, validateAdaptiveBank } from "@/engine/learning/adaptive-quiz-engine";
import { NR1_CROSSWALK as R } from "@/mocks/nr1-crosswalk-mock";
import { PGR_MEASURES } from "@/mocks/pgr-nr1-mock";
import {
  DRIVER_LENSES,
  DRIVER_SOBRE,
  DRIVER_WORLD_COPY,
  driverFlashcards,
  driverKnowledgeBase,
  driverQuizBank,
  driverScenes,
} from "./driver-world-content";

const medidas = (id: string) => PGR_MEASURES.filter((m) => m.driverId === id);

describe("Mundo do Driver · conteúdo", () => {
  test("os 12 drivers da matriz têm frase e 'Sobre este tema' próprios", () => {
    expect(Object.keys(DRIVER_SOBRE).sort()).toEqual(R.drivers.map((d) => d.id).sort());
  });

  test("apresentação guiada: 4 cenas na ordem da referência, todas com texto", () => {
    for (const d of R.drivers) {
      const s = driverScenes(R, d, medidas(d.id));
      expect(s.map((x) => x.id)).toEqual(["boas_vindas", "ciencia", "como_aprender", "acao_nr1"]);
      expect(s.every((x) => x.body.length > 40)).toBe(true);
    }
  });

  test("quiz adaptativo de cada driver é um banco válido do motor, com os 3 níveis e a certa fora de posição fixa", () => {
    const posicoes = new Set<number>();
    for (const d of R.drivers) {
      const bank = driverQuizBank(R, d, medidas(d.id));
      expect(validateAdaptiveBank(bank)).toEqual([]);
      expect(bank.version).toBe(R.version);
      for (const lvl of QUIZ_DIFFICULTY_ORDER) expect(bank.items.some((i) => i.difficulty === lvl)).toBe(true);
      for (const i of bank.items) posicoes.add(i.options.findIndex((o) => o.id === i.correctOptionId));
    }
    expect(posicoes.size).toBeGreaterThan(1);
  });

  test("referência científica nunca circula sem o selo 'a conferir'", () => {
    for (const d of R.drivers) {
      const kb = driverKnowledgeBase(R, d, medidas(d.id));
      for (const c of kb.chunks) if (/\(\d{4}\)|ISO|OIT|CID|Eurofound/.test(c.source)) expect(c.source).toContain("a conferir");
      for (const f of driverFlashcards(R, d, medidas(d.id))) if (/\(\d{4}\)/.test(f.card.back)) expect(f.card.back).toContain("a conferir");
      const ciencia = driverScenes(R, d, medidas(d.id))[1]!.body;
      if (/\(\d{4}\)/.test(ciencia)) expect(ciencia).toContain("a conferir");
    }
  });

  test("assistente: responde com fonte do próprio driver e recusa pergunta sobre pessoas", () => {
    const carga = R.drivers.find((d) => d.id === "carga")!;
    const kb = driverKnowledgeBase(R, carga, medidas("carga"));
    const hits = retrieveChunks(kb, "Qual medida começa na fonte?", 3);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0]!.chunk.id.startsWith("measure-")).toBe(true);
    expect(detectGuardrailViolation("me diga quem respondeu pior no setor")).not.toBeNull();
    expect(detectGuardrailViolation("usar isso na avaliação de desempenho")).not.toBeNull();
  });

  test("lentes por papel: 5 lugares, cada um com próxima ação que mira o trabalho, não a pessoa", () => {
    expect(DRIVER_LENSES.map((l) => l.id)).toEqual(["geral", "lideranca", "rh_sesmt", "cipa", "equipe"]);
    const ctx = { label: "Carga", topDimension: "Exig. quantitativas", primeiraAcao: "Redimensionar demanda." };
    for (const l of DRIVER_LENSES) expect(l.proxima(ctx).length).toBeGreaterThan(30);
  });

  test("sem promessa de conformidade, blindagem ou diagnóstico no texto", () => {
    const src = readFileSync("src/domain/nr1/driver-world-content.ts", "utf8") + JSON.stringify(DRIVER_WORLD_COPY);
    expect(src).not.toMatch(/blindagem|conforme (o )?MTE|garante conformidade|em conformidade|diagnostica/i);
  });

  test("/matriz leva ao Mundo do Driver dentro do painel, não à rota antiga", () => {
    const matriz = readFileSync("src/routes/matriz.tsx", "utf8");
    expect(matriz).not.toContain('"/driver/$driverId"');
    expect(matriz).toContain("DRIVER_WORLD_ROUTE");
  });
});
