// Rodada de supressão: a publicação não revela QUANTOS nem QUAIS recortes foram suprimidos.
import { describe, expect, test } from "bun:test";
import { computeCoverage, type CoverageRecorteInput } from "./coverage-engine";
import { publishCoverage, publishSentinel } from "./publication-projection";
import { SENTINEL_CONFIG_SYNTHETIC_V1, computeSentinelTriage, type SentinelConfig, type SentinelRespondent } from "./sentinel-triage-engine";

const hidden = (input: CoverageRecorteInput[]) => {
  const shown = new Set(publishCoverage(computeCoverage(input)).recortes.map((r) => r.key));
  return input.filter((r) => !shown.has(r.key));
};

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}

describe("publicação · um único grupo suprimido", () => {
  test("um só grupo com n < 5 nunca fica sozinho: outro é suprimido junto e a soma oculta é ≥ 5", () => {
    const input = [
      { key: "a", responses: 14, headcount: 20 },
      { key: "b", responses: 9, headcount: 18 },
      { key: "c", responses: 3, headcount: 6 },
    ];
    const h = hidden(input);
    expect(h.map((r) => r.key).sort()).toEqual(["b", "c"]);
    expect(h.reduce((s, r) => s + r.responses, 0)).toBeGreaterThanOrEqual(5);
  });

  test("500 cenários: ou nada é suprimido, ou ≥ 2 recortes somando ≥ 5 (ou o total é ocultado)", () => {
    const rand = rng(42);
    for (let i = 0; i < 500; i++) {
      const n = 2 + Math.floor(rand() * 5);
      const input = Array.from({ length: n }, (_, j) => {
        const responses = Math.floor(rand() * 15);
        return { key: `g${j}`, responses, headcount: responses + Math.floor(rand() * 10) };
      });
      const pub = publishCoverage(computeCoverage(input));
      const h = hidden(input);
      if (h.length === 0) continue;
      if (pub.total.state === "indisponivel") continue;
      expect(h.length).toBeGreaterThanOrEqual(2);
      expect(h.reduce((s, r) => s + r.responses, 0)).toBeGreaterThanOrEqual(5);
    }
  });
});

describe("publicação · diferença entre total e recortes", () => {
  test("total − recortes publicados nunca isola um recorte: o resto oculto soma ≥ 5", () => {
    const input = [
      { key: "a", responses: 30, headcount: 40 },
      { key: "b", responses: 6, headcount: 8 },
      { key: "c", responses: 2, headcount: 5 },
    ];
    const pub = publishCoverage(computeCoverage(input));
    const total = input.reduce((s, r) => s + r.responses, 0);
    const shown = input.filter((r) => pub.recortes.some((x) => x.key === r.key)).reduce((s, r) => s + r.responses, 0);
    expect(total - shown).toBeGreaterThanOrEqual(5);
    expect(pub.recortes.map((r) => r.key)).toEqual(["a"]);
  });

  test("protegido sai sem motivo: n < 5 e supressão secundária ficam indistinguíveis", () => {
    const pub = publishCoverage(computeCoverage([{ key: "a", responses: 3, headcount: 6 }]));
    expect(pub.total).toEqual({ state: "indisponivel" });
    expect(JSON.stringify(publishCoverage(computeCoverage([
      { key: "a", responses: 14, headcount: 20 },
      { key: "b", responses: 9, headcount: 18 },
      { key: "c", responses: 3, headcount: 6 },
    ])))).not.toMatch(/reason|below_k|secondary|"b"|"c"/);
  });
});

describe("publicação · comparação entre períodos", () => {
  test("recorte visível num ciclo e suprimido no outro: some sem motivo e sem isolar por diferença", () => {
    const t1 = [
      { key: "a", responses: 14, headcount: 20 },
      { key: "b", responses: 9, headcount: 18 },
      { key: "c", responses: 6, headcount: 6 },
    ];
    const t2 = t1.map((r) => (r.key === "c" ? { ...r, responses: 3 } : r));
    const p1 = publishCoverage(computeCoverage(t1));
    const p2 = publishCoverage(computeCoverage(t2));
    expect(p1.recortes.map((r) => r.key)).toEqual(["a", "b", "c"]);
    expect(p2.recortes.map((r) => r.key)).toEqual(["a"]);
    // Em T2 o oculto (b + c) soma ≥ 5: comparar T1 e T2 não devolve o n de c em T2.
    expect(t2.filter((r) => r.key !== "a").reduce((s, r) => s + r.responses, 0)).toBeGreaterThanOrEqual(5);
  });

  test("mesma forma publicada quando o recorte some por n < 5 ou por supressão secundária", () => {
    const below = publishCoverage(computeCoverage([
      { key: "a", responses: 20, headcount: 20 },
      { key: "b", responses: 3, headcount: 18 },
      { key: "c", responses: 3, headcount: 6 },
    ]));
    const secondary = publishCoverage(computeCoverage([
      { key: "a", responses: 20, headcount: 20 },
      { key: "b", responses: 9, headcount: 18 },
      { key: "c", responses: 3, headcount: 6 },
    ]));
    expect(below.recortes.map((r) => r.key)).toEqual(secondary.recortes.map((r) => r.key));
  });
});

describe("publicação · troca de filtros (partições) na triagem", () => {
  const config: SentinelConfig = SENTINEL_CONFIG_SYNTHETIC_V1;
  const people: SentinelRespondent[] = [
    ...Array.from({ length: 8 }, (_, i) => ({ recortes: { grupo: "a", turno: i < 4 ? "dia" : "noite" }, answers: { "21": 0 } })),
    ...Array.from({ length: 6 }, (_, i) => ({ recortes: { grupo: "b", turno: i < 3 ? "dia" : "noite" }, answers: { "21": 0 } })),
    ...Array.from({ length: 3 }, () => ({ recortes: { grupo: "c", turno: "noite" }, answers: { "21": 1 } })),
  ];
  const partitions = [
    { id: "grupo", keys: ["a", "b", "c"] },
    { id: "turno", keys: ["dia", "noite"] },
  ];

  test("só a partição divulgada lista recortes; a outra não, e recorte suprimido não aparece", () => {
    for (const disclosurePartition of ["grupo", "turno"]) {
      const r = publishSentinel(computeSentinelTriage({ config, respondents: people, partitions, disclosurePartition, dataOrigin: "synthetic" }));
      if (r.state !== "computed") throw new Error(r.state);
      const other = r.partitions.find((p) => p.partitionId !== disclosurePartition)!;
      expect(other.recortes).toEqual([]);
      expect(JSON.stringify(r)).not.toMatch(/"protected"|"not_disclosed"|"c"/);
    }
  });
});

describe("publicação · troca de filtro entre publicações (risco documentado)", () => {
  test("publicar por 'grupo' e depois por 'turno' permite deduzir o sinal do grupo oculto; por isso o servidor fixa a partição", () => {
    const people: SentinelRespondent[] = [
      ...Array.from({ length: 8 }, (_, i) => ({ recortes: { grupo: "a", turno: i < 4 ? "dia" : "noite" }, answers: { "21": 0 } })),
      ...Array.from({ length: 6 }, (_, i) => ({ recortes: { grupo: "b", turno: i < 3 ? "dia" : "noite" }, answers: { "21": 0 } })),
      ...Array.from({ length: 3 }, () => ({ recortes: { grupo: "c", turno: "noite" }, answers: { "21": 1 } })),
    ];
    const partitions = [
      { id: "grupo", keys: ["a", "b", "c"] },
      { id: "turno", keys: ["dia", "noite"] },
    ];
    const run = (d: string) => publishSentinel(computeSentinelTriage({ config: SENTINEL_CONFIG_SYNTHETIC_V1, respondents: people, partitions, disclosurePartition: d, dataOrigin: "synthetic" }));
    const byGroup = run("grupo");
    const byShift = run("turno");
    if (byGroup.state !== "computed" || byShift.state !== "computed") throw new Error();
    // Por turno: "noite" com sinal. Antes da regra TT, "por grupo" listava a e b sem sinal e, juntas,
    // as duas publicações apontavam c. Com a regra TT, "por grupo" (c protegido) não lista recorte nem
    // total — o cruzamento deixa de apontar c. A partição continua fixa no servidor (guarda P-S-2).
    expect(byShift.partitions[1]!.recortes.find((r) => r.key === "noite")!.disclosure.state).toBe("triage_required");
    expect(byGroup.partitions[0]!.recortes).toEqual([]);
    expect(byGroup.total).toEqual({ state: "indisponivel" });
  });
});
