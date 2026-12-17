import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buildDriverCatalog } from "@/engine/nr1/driver-catalog-engine";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { depsFor, newWorld, ORG_A, TOKEN } from "./q1-access.test-support";
import { exposicaoDeCapsulas, exposuresDe, type CapsulaPublicada } from "./exposicao-q1";
import { exposicaoDemo } from "./exposicao-q1.demo";
import { loadExposicaoQ1 } from "./exposicao-q1.server";

const NOW = () => new Date("2027-02-20T12:00:00.000Z");
const cap = (cohortId: string, dims: Array<[string, number, boolean?]>): CapsulaPublicada => ({
  cohortId,
  closedOn: "2027-02-10",
  dimensions: dims.map(([dimensionId, loadScore, visible = true]) => ({ dimensionId, loadScore, visible })),
});

describe("ponto único de exposição do Q1 (W3)", () => {
  // Só o que o arquivo importa ou usa (comentários não contam).
  const src = (f: string) =>
    readFileSync(join(import.meta.dir, f), "utf8")
      .split("\n")
      .filter((l) => !l.trimStart().startsWith("//"))
      .join("\n");

  test("o caminho real não importa persona de setor nem DEMO_COPSOQ_EXPOSURE", () => {
    for (const f of ["exposicao-q1.ts", "exposicao-q1.server.ts"]) {
      const s = src(f);
      expect(s).not.toMatch(/nr1-sector-exposure|DEMO_COPSOQ_EXPOSURE|use-sector-nr1|exposicao-q1\.demo/);
    }
    const matriz = readFileSync(join(import.meta.dir, "..", "..", "routes", "matriz.tsx"), "utf8");
    expect(matriz).not.toMatch(/useSectorNR1|use-sector-nr1|DEMO_COPSOQ_EXPOSURE/);
    expect(matriz).toMatch(/useExposicaoQ1/);
  });

  test("RH, SST designado, CHRO e C-level leem a coorte publicada mais recente da própria organização", async () => {
    const w = newWorld();
    const seen: string[] = [];
    const history = async (org: string) => {
      seen.push(org);
      return [cap("c1", [["demands_quant", 30]]), cap("c2", [["demands_quant", 82], ["social_support", 20]])];
    };
    for (const who of ["rh", "sst", "chro", "clevel"]) {
      const r = await loadExposicaoQ1({ accessToken: TOKEN }, { ...depsFor(w, who), loadHistory: history, now: NOW });
      expect(r.ok).toBe(true);
      if (!r.ok || r.exposicao.origem !== "q1_publicado") throw new Error("esperava q1_publicado");
      expect(r.exposicao.ciclo).toBe("c2");
      expect(r.exposicao.matrixVersion).toBe(NR1_CROSSWALK.version);
    }
    expect(new Set(seen)).toEqual(new Set([ORG_A]));
  });

  test("CIPA lê a mesma exposição agregada, só da própria organização, com o mesmo selo de origem", async () => {
    const w = newWorld();
    const seen: string[] = [];
    const history = async (org: string) => {
      seen.push(org);
      return [cap("c2", [["demands_quant", 82], ["social_support", 20]])];
    };
    const rh = await loadExposicaoQ1({ accessToken: TOKEN }, { ...depsFor(w, "rh"), loadHistory: history, now: NOW });
    const cipa = await loadExposicaoQ1({ accessToken: TOKEN }, { ...depsFor(w, "cipa"), loadHistory: history, now: NOW });
    expect(cipa.ok).toBe(true);
    // Mesmo contrato, mesma origem e mesma versão da matriz que o RH: nada a mais, nada a menos.
    expect(cipa).toEqual(rh);
    expect(new Set(seen)).toEqual(new Set([ORG_A]));
  });

  test("CIPA não vê recorte com menos de 5 pessoas nem total que permita deduzi-lo", async () => {
    const w = newWorld();
    const r = await loadExposicaoQ1(
      { accessToken: TOKEN },
      { ...depsFor(w, "cipa"), loadHistory: async () => [cap("c", [["demands_quant", 70], ["work_pace", 91, false], ["influence", 33, false]])], now: NOW },
    );
    if (!r.ok || r.exposicao.origem !== "q1_publicado") throw new Error("esperava q1_publicado");
    expect(exposuresDe(r.exposicao).map((x) => x.dimensionId)).toEqual(["demands_quant"]);
    const txt = JSON.stringify(r);
    expect(txt).not.toMatch(/work_pace|influence|\b91\b|\b33\b/);
    // Sai só QUANTAS dimensões ficaram protegidas — nenhuma contagem de pessoas, nenhum total.
    expect(r.exposicao.protegidas).toBe(2);
    expect(txt).not.toMatch(/"n"|respondent|total/i);
    const tudoProtegido = await loadExposicaoQ1(
      { accessToken: TOKEN },
      { ...depsFor(w, "cipa"), loadHistory: async () => [cap("c", [["demands_quant", 70, false]])], now: NOW },
    );
    expect(tudoProtegido.ok && tudoProtegido.exposicao.origem).toBe("protegida");
  });

  test("colaborador e liderança são recusados e nada é lido", async () => {
    const w = newWorld();
    let reads = 0;
    for (const who of ["colab", "lider"]) {
      const r = await loadExposicaoQ1({ accessToken: TOKEN }, { ...depsFor(w, who), loadHistory: async () => (reads++, []), now: NOW });
      expect(r.ok).toBe(false);
    }
    expect(reads).toBe(0);
  });

  test("dimensão protegida e desfecho não saem; tudo protegido vira 'protegida'; sem coorte, 'sem_medicao'", () => {
    const e = exposicaoDeCapsulas([cap("c", [["demands_quant", 70], ["work_pace", 90, false], ["burnout", 99]])]);
    expect(e.origem).toBe("q1_publicado");
    expect(exposuresDe(e).map((x) => x.dimensionId)).toEqual(["demands_quant"]);
    expect(JSON.stringify(e)).not.toMatch(/work_pace|burnout/);
    if (e.origem === "q1_publicado") expect(e.protegidas).toBe(1);
    expect(exposicaoDeCapsulas([cap("c", [["demands_quant", 70, false]])]).origem).toBe("protegida");
    expect(exposicaoDeCapsulas([]).origem).toBe("sem_medicao");
  });

  test("a ordem do catálogo muda com o dado publicado (não com a persona)", async () => {
    const w = newWorld();
    const ordem = async (dims: Array<[string, number]>) => {
      const r = await loadExposicaoQ1({ accessToken: TOKEN }, { ...depsFor(w, "rh"), loadHistory: async () => [cap("c", dims)], now: NOW });
      if (!r.ok) throw new Error(r.error);
      return buildDriverCatalog(NR1_CROSSWALK, exposuresDe(r.exposicao)).drivers[0]!.driverId;
    };
    expect(await ordem([["demands_quant", 90], ["work_pace", 88]])).toBe("carga");
    expect(await ordem([["social_support", 90], ["community", 88]])).toBe("apoio");
  });

  test("a demonstração sai com origem 'demo_setor' e o mesmo contrato", () => {
    const d = exposicaoDemo("enterprise");
    expect(d.origem).toBe("demo_setor");
    expect(exposuresDe(d).length).toBeGreaterThan(0);
    expect(exposuresDe(d).every((x) => x.visible === true)).toBe(true);
  });

  test("falha de leitura não vira 'sem medição'", async () => {
    const r = await loadExposicaoQ1(
      { accessToken: TOKEN },
      { ...depsFor(newWorld(), "rh"), loadHistory: async () => { throw new Error("db"); }, now: NOW },
    );
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.category).toBe("backend");
  });
});
