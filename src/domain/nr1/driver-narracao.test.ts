import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { cenaNoInstante, fronteirasDaNarracao } from "@/engine/learning/narracao-engine";
import { NARRACAO_DO_DRIVER, diferencasDaFala, narracaoPorSlug, narracoesDoDriver } from "./driver-narracao";
import { NARRACOES_PLAYBOOK } from "./driver-narracao.data";

const PUBLIC = join(import.meta.dir, "..", "..", "..", "public");

describe("narrações gravadas dos drivers (17/12/2026)", () => {
  test("o manifesto bate com os arquivos: os mesmos 16 MP3, com tamanho e SHA-256", () => {
    const arquivos = readdirSync(join(PUBLIC, "audio", "drivers")).filter((f) => f.endsWith(".mp3")).sort();
    expect(arquivos).toEqual(NARRACOES_PLAYBOOK.map((n) => `${n.slug}.mp3`).sort());
    expect(NARRACOES_PLAYBOOK).toHaveLength(16);
    for (const n of NARRACOES_PLAYBOOK) {
      const b = readFileSync(join(PUBLIC, n.arquivo));
      expect(b.length).toBe(n.bytes);
      expect(createHash("sha256").update(b).digest("hex")).toBe(n.sha256);
      expect(n.duracao).toBeGreaterThan(55);
      expect(n.duracao).toBeLessThan(75);
      expect(n.cenas).toHaveLength(4);
      for (const c of n.cenas) expect(c.trim().length).toBeGreaterThan(40);
    }
  });

  test("cada driver VitalOS aponta para narrações que existem; clareza fica sem áudio", () => {
    expect(Object.keys(NARRACAO_DO_DRIVER).sort()).toEqual(NR1_CROSSWALK.drivers.map((d) => d.id).sort());
    for (const [driverId, m] of Object.entries(NARRACAO_DO_DRIVER)) {
      if (!m) continue;
      for (const slug of [m.principal, ...m.tambem]) expect(narracaoPorSlug(slug)).toBeDefined();
      expect(narracoesDoDriver(driverId)?.principal.slug).toBe(m.principal);
    }
    expect(narracoesDoDriver("clareza")).toBeNull();
    expect(narracoesDoDriver("carga")?.tambem.map((n) => n.slug)).toEqual(["stress", "energy"]);
  });

  test("fronteiras: 3 instantes crescentes por narração, cada um numa pausa detectada", () => {
    for (const n of NARRACOES_PLAYBOOK) {
      const f = fronteirasDaNarracao(n.cenas, n.duracao, n.pausas);
      expect(f).toHaveLength(3);
      expect(f[0]! > 0 && f[0]! < f[1]! && f[1]! < f[2]! && f[2]! < n.duracao).toBe(true);
      for (const t of f) expect(n.pausas.some(([a, b]) => Math.abs((a + b) / 2 - t) < 0.01)).toBe(true);
    }
  });

  test("a fala que cita PDF, simulação ou Playbook leva a nota da diferença", () => {
    const m = narracaoPorSlug("management")!;
    const notas = diferencasDaFala(m).join(" ");
    expect(notas).toMatch(/PDF/);
    expect(notas).toMatch(/simula/);
    expect(notas).toMatch(/Playbook/);
  });
});

describe("motor de narração", () => {
  test("sem pausa perto do alvo, vale a divisão proporcional", () => {
    expect(fronteirasDaNarracao(["aaaa", "aaaa"], 10, [])).toEqual([5]);
    expect(fronteirasDaNarracao(["aaaa", "aaaa"], 10, [[4.8, 5.4]])).toEqual([5.1]);
    expect(fronteirasDaNarracao(["aaaa", "aaaa"], 10, [[0.2, 0.4]])).toEqual([5]);
  });
  test("cena no instante", () => {
    expect([0, 4.9, 5, 7, 12].map((t) => cenaNoInstante([5, 10], t))).toEqual([0, 0, 1, 1, 2]);
  });
});
