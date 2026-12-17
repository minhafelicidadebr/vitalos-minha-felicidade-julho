import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { mulberry32 } from "@/engine/nr1/importancia-empirica-engine";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { depsFor, newWorld, ORG_A, TOKEN } from "./q1-access.test-support";
import { importanciaDemo } from "./importancia-q1.demo";
import { lacunasDeAcoes, respondentScores } from "./importancia-q1";
import { loadImportanciaQ1, type ImportanciaQ1Deps } from "./importancia-q1.server";

const NOW = () => new Date("2027-02-20T12:00:00.000Z");
const DIMS = NR1_CROSSWALK.dimensions.filter((d) => d.instrument === "copsoq" && !d.isOutcome).map((d) => d.id);
const ITEMS = [...DIMS, "burnout"].map((p) => ({ itemId: `${p}_1`, pillarId: p }));
const SURVEY = { items: ITEMS, scale: { min: 1, max: 5 } };

function answers(n: number, seed = 9) {
  const r = mulberry32(seed);
  return Array.from({ length: n }, () => {
    const a: Record<string, number> = {};
    for (const d of DIMS) a[`${d}_1`] = 1 + Math.floor(r() * 5);
    a.burnout_1 = Math.max(1, Math.min(5, a.demands_quant_1! + Math.round((r() - 0.5) * 2)));
    return { answers: a };
  });
}

const PANEL = { status: "ready", forms: [], links: [], versions: [], actions: [] };
const client = (panel: unknown = PANEL) => ({ rpc: async () => ({ data: panel, error: null }) });

function deps(who: string, over: Partial<ImportanciaQ1Deps> = {}, reads = { waves: 0, answers: 0 }): ImportanciaQ1Deps {
  const w = newWorld();
  return {
    ...depsFor(w, who),
    now: NOW,
    client: client(),
    survey: () => SURVEY,
    latestSealedWave: async (org) => {
      reads.waves++;
      expect(org).toBe(ORG_A);
      return { id: "11111111-aaaa-bbbb-cccc-000000000000", sealedAt: "2027-02-10", packId: "enterprise" };
    },
    loadAnswers: async () => (reads.answers++, answers(80)),
    ...over,
  };
}

// Cada leitura com n ≥ 50 roda a dominância (2^12 subconjuntos) × 201 amostras: sob a carga do gate
// inteiro passa dos 5 s padrão do bun. O limite é de tempo de teste, não de produto.
const PESADO = 60_000;

describe("camada empírica · servidor (W5)", () => {
  const src = (f: string) =>
    readFileSync(join(import.meta.dir, f), "utf8")
      .split("\n")
      .filter((l) => !l.trimStart().startsWith("//"))
      .join("\n");

  test("o caminho real não importa a base sintética nem persona de setor", () => {
    for (const f of ["importancia-q1.ts", "importancia-q1.server.ts"]) expect(src(f)).not.toMatch(/importancia-q1\.demo|demoRows|nr1-sector-exposure|DEMO_COPSOQ_EXPOSURE/);
  });

  test("RH, SST, CHRO e C-level: onda encerrada com n ≥ 50 → importância empírica da própria organização", async () => {
    for (const who of ["rh", "sst", "chro", "clevel"]) {
      const r = await loadImportanciaQ1({ accessToken: TOKEN }, deps(who));
      if (!r.ok || r.importancia.origem !== "q1_empirico") throw new Error(`esperava q1_empirico para ${who}`);
      expect(r.importancia.leitura.n).toBe(80);
      expect(r.importancia.leitura.selo).toBe("mista");
      expect(r.importancia.leitura.matrixVersion).toBe(NR1_CROSSWALK.version);
      expect(r.importancia.onda).toBe("11111111");
    }
  }, PESADO);

  test("colaborador, liderança e CIPA são recusados sem ler onda nem resposta", async () => {
    const reads = { waves: 0, answers: 0 };
    for (const who of ["colab", "lider", "cipa"]) expect((await loadImportanciaQ1({ accessToken: TOKEN }, deps(who, {}, reads))).ok).toBe(false);
    expect(reads).toEqual({ waves: 0, answers: 0 });
  });

  test("sem onda encerrada → referência e nenhuma resposta lida; n < 50 → referência com o motivo e o n", async () => {
    const reads = { waves: 0, answers: 0 };
    const a = await loadImportanciaQ1({ accessToken: TOKEN }, deps("rh", { latestSealedWave: async () => null }, reads));
    expect(a.ok && a.importancia).toMatchObject({ origem: "referencia", motivo: "sem_onda_encerrada" });
    expect(reads.answers).toBe(0);
    const b = await loadImportanciaQ1({ accessToken: TOKEN }, deps("rh", { loadAnswers: async () => answers(49) }));
    expect(b.ok && b.importancia).toMatchObject({ origem: "referencia", motivo: "n_insuficiente", n: 49 });
    if (b.ok) expect(b.importancia.leitura.selo).toBe("referencia");
  });

  test("nada por pessoa sai: só agregados por driver, sem réplicas, respostas nem desfecho como driver", async () => {
    const r = await loadImportanciaQ1({ accessToken: TOKEN }, deps("rh"));
    if (!r.ok) throw new Error(r.error);
    const json = JSON.stringify(r);
    expect(json).not.toMatch(/replicates|answers|_1"|burnout|offensive/);
    expect(r.importancia.leitura.drivers.map((d) => d.driverId)).toEqual(NR1_CROSSWALK.drivers.map((d) => d.id));
    expect(json.length).toBeLessThan(6000);
  }, PESADO);

  test("reprodutível: duas leituras da mesma onda são idênticas", async () => {
    const a = await loadImportanciaQ1({ accessToken: TOKEN }, deps("rh"));
    const b = await loadImportanciaQ1({ accessToken: TOKEN }, deps("rh"));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  }, PESADO);

  test("falha de leitura → backend, nada mostrado", async () => {
    const r = await loadImportanciaQ1({ accessToken: TOKEN }, deps("rh", { loadAnswers: async () => { throw new Error("x"); } }));
    expect(r).toMatchObject({ ok: false, category: "backend" });
  });

  test("lacuna sai das ações registradas sobre o inventário assinado pelo RT", async () => {
    const panel = {
      ...PANEL,
      versions: [{ id: "inv-1", kind: "inventario", version: 1, signatures: [{ role: "rt", signedAt: "2027-01-10" }, { role: "organizacao", signedAt: "2027-01-10" }], status: "assinado" }],
      actions: [
        { versionId: "inv-1", dimensionId: "demands_quant", driverId: "carga", tier: "eliminacao", count: 1 },
        { versionId: "outra", dimensionId: "influence", driverId: "autonomia", tier: "eliminacao", count: 1 },
      ],
    };
    const r = await loadImportanciaQ1({ accessToken: TOKEN }, deps("rh", { client: client(panel) }));
    if (!r.ok) throw new Error(r.error);
    expect(r.importancia.lacunas.carga).toBeLessThan(1);
    expect(r.importancia.lacunas.autonomia).toBe(1);
  }, PESADO);

  test("escores por respondente aplicam a reversão; lacunas cobrem os 12 drivers", () => {
    const s = respondentScores([{ answers: { a: 1, b: 5 } }], [{ itemId: "a", pillarId: "x" }, { itemId: "b", pillarId: "x", reverse: true }], { min: 1, max: 5 });
    expect(s).toEqual([{ x: 1 }]);
    expect(Object.keys(lacunasDeAcoes([], [])).length).toBe(12);
  });

  test("demonstração: base sintética com n suficiente, sempre com selo de demonstração", () => {
    const d = importanciaDemo();
    expect(d.origem).toBe("demo_sintetica");
    expect(d.leitura.n).toBeGreaterThanOrEqual(50);
  });
});
