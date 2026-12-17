// Rodada N · o payload não revela a CAUSA da indisponibilidade.
// Toda indisponibilidade (n < 5, supressão por diferença, total retido, triagem retida, sem dados,
// triagem desligada ou não publicada) sai como o MESMO objeto `{ state: "indisponivel" }`: mesmas
// chaves, mesmos tipos, mesma ordem, mesmo tamanho, sem campo de motivo.
import { describe, expect, test } from "bun:test";
import { computeCoverage } from "@/engine/nr1/coverage-engine";
import { buildInventoryDraft } from "@/engine/nr1/inventory-draft-engine";
import { publishCoverage, publishInventory, publishSentinel } from "@/engine/nr1/publication-projection";
import { computeSentinelTriage, SENTINEL_CONFIG_SYNTHETIC_V1 } from "@/engine/nr1/sentinel-triage-engine";
import { TOKEN, depsFor, newWorld, type World } from "./q1-access.test-support";
import { loadOnda1RoleView } from "./onda1-role-view.server";

const NEUTRAL = JSON.stringify({ state: "indisponivel" });
const skeleton = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(skeleton) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, skeleton(x)])) : typeof v;
const CAUSE_WORDS = /reason|below_k|secondary|withheld|protected|not_disclosed|calibration_pending|config_disabled|synthetic_only|no_active_rule|hold|keep|withdraw|ausente|sem_dados_motivo/;

describe("forma · cada causa produz o mesmo objeto neutro", () => {
  test("adesão: n < 5, por diferença, total retido e sem respostas → mesmo total neutro", () => {
    const causes = [
      [{ key: "a", responses: 14, headcount: 20 }, { key: "b", responses: 9, headcount: 18 }, { key: "c", responses: 3, headcount: 6 }], // n<5 + diferença
      [{ key: "a", responses: 14, headcount: 20 }, { key: "b", responses: 9, headcount: 18 }, { key: "c", responses: 0, headcount: 6 }], // sem dados
      [{ key: "a", responses: 3, headcount: 6 }], // total < 5
      [{ key: "a", responses: 14, headcount: 20 }, { key: "b", responses: 2, headcount: 18 }, { key: "c", responses: 2, headcount: 6 }], // vários
    ];
    for (const c of causes) {
      const pub = publishCoverage(computeCoverage(c));
      expect(JSON.stringify(pub.total)).toBe(NEUTRAL);
      expect(JSON.stringify(pub)).not.toMatch(CAUSE_WORDS);
    }
  });

  test("triagem: desligada, calibração pendente, só sintética, não publicada e retida → mesmo objeto", () => {
    const base = { respondents: [], partitions: [{ id: "grupo", keys: ["a"] }], disclosurePartition: "grupo", dataOrigin: "synthetic" as const };
    const outs = [
      publishSentinel(computeSentinelTriage({ ...base, config: { ...SENTINEL_CONFIG_SYNTHETIC_V1, enabled: false } })),
      publishSentinel(computeSentinelTriage({ ...base, config: { ...SENTINEL_CONFIG_SYNTHETIC_V1, calibration: "pendente" } })),
      publishSentinel(computeSentinelTriage({ ...base, config: SENTINEL_CONFIG_SYNTHETIC_V1, dataOrigin: "real" })),
      publishSentinel(computeSentinelTriage({ ...base, config: { ...SENTINEL_CONFIG_SYNTHETIC_V1, rules: [] } })),
      publishSentinel(null), // publicação retida (hold/keep/withdraw)
    ].map((o) => JSON.stringify(o));
    expect(new Set(outs)).toEqual(new Set([NEUTRAL]));
  });

  test("inventário: sinal protegido e sinal ausente (sem dados) → mesmo objeto", () => {
    const d = publishInventory(
      buildInventoryDraft({
        groups: [{ groupId: "g1", visible: false, dimensions: [] }, { groupId: "g2", visible: true, dimensions: [] }],
        dimensionIds: ["d1"],
        registry: { dimensions: [{ id: "d1", label: "D1", isOutcome: false }], drivers: [], links: [], cells: [] } as never,
        evidence: [],
        reviews: [],
        factors: [{ id: "f1", dimensionIds: ["d1"], controlKeys: [] }],
      }),
    );
    expect(d.lines.map((l) => JSON.stringify(l.signal))).toEqual([NEUTRAL, NEUTRAL]);
  });
});

describe("forma · payload real do servidor por papel", () => {
  const view = async (w: World, who: string, scenario: "base" | "diferenca") => {
    const r = await loadOnda1RoleView({ accessToken: TOKEN, cycle: "2027-T1", scenario }, depsFor(w, who));
    if (!r.ok) throw new Error(r.error);
    return r.view;
  };

  for (const who of ["rh", "lider", "sst", "colab"]) {
    test(`${who}: cenários com causas diferentes (C com relato × só C com relato por diferença) dão payload idêntico`, async () => {
      const a = await view(newWorld(), who, "base");
      const b = await view(newWorld(), who, "diferenca");
      const strip = (v: typeof a) => ({ ...v, sentinel: v.sentinel && { ...v.sentinel, scenario: "x" } });
      expect(JSON.stringify(strip(a))).toBe(JSON.stringify(strip(b)));
      expect(skeleton(a)).toEqual(skeleton(b));
      expect(JSON.stringify(a)).not.toMatch(/"reason"|below_k|secondary|withheld|"protected"|not_disclosed|calibration_pending|"publication"/);
    });
  }
});

describe("privacidade · 0, 1 ou vários recortes suprimidos, por papel", () => {
  const view = async (w: World, who: string, scenario: "base" | "completo" | "varios", cycle = "2027-T1") => {
    const r = await loadOnda1RoleView({ accessToken: TOKEN, cycle, scenario }, depsFor(w, who));
    if (!r.ok) throw new Error(r.error);
    return r.view;
  };
  const strip = (v: Awaited<ReturnType<typeof view>>) => JSON.stringify({ ...v, sentinel: v.sentinel && { ...v.sentinel, scenario: "x" } });

  for (const who of ["rh", "lider", "sst", "colab"]) {
    test(`${who}: um suprimido e vários suprimidos publicam exatamente o mesmo (cadastro, leituras, totais, inventário, triagem)`, async () => {
      const w = newWorld();
      expect(strip(await view(w, who, "base"))).toBe(strip(await view(w, who, "varios")));
    });
  }

  test("nenhum suprimido: RH, liderança e SST veem leitura por grupo e total; o cadastro é o mesmo nos três cenários", async () => {
    const w = newWorld();
    for (const who of ["rh", "lider", "sst"]) {
      const full = await view(w, who, "completo");
      const one = await view(w, who, "base");
      expect(full.coverage!.recortes.map((r) => r.key)).toEqual(["turno_a", "turno_b", "equipe_c"]);
      expect(full.coverage!.total.state).toBe("visible");
      expect(Object.keys(full.groupLabel!)).toEqual(Object.keys(one.groupLabel!));
      expect(one.coverage!.recortes).toEqual([]);
    }
  });

  test("entre períodos: T1 completo e T2 com supressão não deixam diferença que aponte grupo", async () => {
    const w = newWorld();
    w.designations.set("org-alfa|2027-T2", "u-sst");
    for (const who of ["rh", "lider", "sst"]) {
      const t2one = await view(w, who, "base", "2027-T2");
      const t2many = await view(w, who, "varios", "2027-T2");
      expect(strip(t2one)).toBe(strip(t2many));
      expect(t2one.coverage!.recortes).toEqual([]);
      expect(t2one.coverage!.total).toEqual({ state: "indisponivel" });
    }
  });

  test("superfícies que consomem a leitura: só a visão do rascunho (adesão, perigos, inventário, triagem)", async () => {
    const consumers = new Set<string>();
    const glob = new Bun.Glob("src/**/*.{ts,tsx}");
    for await (const f of glob.scan(".")) {
      if (/\.test\.|test-support/.test(f)) continue;
      const src = await Bun.file(f).text();
      if (/publishCoverage|publishSentinel|publishInventory|loadOnda1RoleView|splitCadastroPublicacao/.test(src)) consumers.add(f.split("\\").join("/"));
    }
    expect([...consumers].sort()).toEqual([
      "src/engine/nr1/publication-projection.ts",
      "src/engine/nr1/sst-group-separation.ts",
      "src/lib/api/onda1-role-view.functions.ts",
      "src/lib/nr1/onda1-role-view.server.ts",
      // Painel do Ciclo GRO, só no modo demonstração: aplica a regra T e passa adiante apenas o total publicado.
      "src/lib/nr1/painel-gro.demo.ts",
      "src/routes/inventario-q1-rascunho.tsx",
    ]);
  });
});
