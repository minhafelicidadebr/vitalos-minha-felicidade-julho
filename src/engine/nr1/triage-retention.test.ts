// Regra TT · total da triagem retido na visão do SST quando pode expor recortes protegidos.
// O SST designado sabe o cadastro de grupos e o estado do ciclo. O ataque tenta apontar o grupo
// protegido que carrega o relato. O controle mostra que o ataque funciona sem a regra.
import { describe, expect, test } from "bun:test";
import { publishSentinel, type PublishedSentinel } from "./publication-projection";
import { computeSentinelTriage, SENTINEL_CONFIG_SYNTHETIC_V1, type SentinelResult, type SentinelRespondent } from "./sentinel-triage-engine";

const ORDER = ["a", "b", "c"];
const people = (spec: Record<string, { n: number; yes: number }>): SentinelRespondent[] =>
  ORDER.flatMap((g) => Array.from({ length: spec[g]!.n }, (_, i) => ({ recortes: { grupo: g }, answers: { "21": i < spec[g]!.yes ? 1 : 0 } })));
const run = (spec: Record<string, { n: number; yes: number }>): SentinelResult =>
  computeSentinelTriage({ config: SENTINEL_CONFIG_SYNTHETIC_V1, respondents: people(spec), partitions: [{ id: "grupo", keys: ORDER }], disclosurePartition: "grupo", dataOrigin: "synthetic" });

/** Publicação ANTERIOR (S1 + total): recortes protegidos removidos, total mantido se o motor deixou. */
function publishBeforeTT(r: SentinelResult): PublishedSentinel {
  if (r.status !== "computed") return { state: "indisponivel" };
  const d = (x: { state: string }) => (x.state === "triage_required" || x.state === "no_triage_signal" ? ({ state: x.state } as const) : ({ state: "indisponivel" } as const));
  return {
    state: "computed",
    configId: r.configId,
    calibration: r.calibration,
    total: d(r.total),
    partitions: r.partitions.map((p) => ({
      partitionId: p.partitionId,
      recortes: p.recortes.filter((x) => x.disclosure.state !== "protected" && x.disclosure.state !== "not_disclosed").map((x) => ({ key: x.key, disclosure: d(x.disclosure) })),
    })),
  };
}

/**
 * O que o SST sabe: o cadastro, o estado do ciclo e, por fora do app, que HOUVE um relato (ex.: pelo
 * canal de acolhimento). Ataque: a publicação distingue "relato num grupo publicável" de "relato num
 * grupo protegido"? Se distingue, ela informa sobre o grupo protegido.
 */
const REPORT_IN_A = { a: { n: 8, yes: 1 }, b: { n: 6, yes: 0 }, c: { n: 3, yes: 0 } };
const REPORT_IN_C = { a: { n: 8, yes: 0 }, b: { n: 6, yes: 0 }, c: { n: 3, yes: 1 } };
const C_HAS_REPORT = REPORT_IN_C;
const distinguishes = (pub: (r: SentinelResult) => PublishedSentinel) => JSON.stringify(pub(run(REPORT_IN_A))) !== JSON.stringify(pub(run(REPORT_IN_C)));

describe("regra TT · controle", () => {
  test("sem a regra, o total distingue relato em grupo publicável (A) de relato no grupo protegido (C)", () => {
    expect(distinguishes(publishBeforeTT)).toBe(true);
    const inC = publishBeforeTT(run(REPORT_IN_C));
    // Sabendo que houve relato, "total não exibido" + nenhum recorte com relato ⇒ o relato está num grupo oculto.
    if (inC.state !== "computed") throw new Error();
    expect(inC.total).toEqual({ state: "indisponivel" });
    expect(inC.partitions[0]!.recortes.every((r) => r.disclosure.state === "no_triage_signal")).toBe(true);
  });

  test("com a regra, as duas situações publicam exatamente o mesmo", () => {
    expect(distinguishes(publishSentinel)).toBe(false);
  });
});

describe("regra TT · no ciclo", () => {
  test("com recorte protegido, nenhum recorte e nenhum total: nada a atribuir", () => {
    const v = publishSentinel(run(C_HAS_REPORT));
    if (v.state !== "computed") throw new Error();
    expect(v.partitions[0]!.recortes).toEqual([]);
    expect(v.total).toEqual({ state: "indisponivel" });
  });

  test("C com e sem relato, B ou C protegido: publicações idênticas byte a byte", () => {
    const outs = [
      C_HAS_REPORT,
      { a: { n: 8, yes: 0 }, b: { n: 6, yes: 0 }, c: { n: 3, yes: 0 } },
      { a: { n: 8, yes: 1 }, b: { n: 3, yes: 0 }, c: { n: 6, yes: 0 } },
      { a: { n: 8, yes: 0 }, b: { n: 2, yes: 2 }, c: { n: 2, yes: 0 } },
    ].map((s) => JSON.stringify(publishSentinel(run(s))));
    expect(new Set(outs).size).toBe(1);
  });

  test("sem recorte protegido, recortes e total saem normalmente", () => {
    const v = publishSentinel(run({ a: { n: 8, yes: 1 }, b: { n: 6, yes: 0 }, c: { n: 5, yes: 0 } }));
    if (v.state !== "computed") throw new Error();
    expect(v.partitions[0]!.recortes.map((r) => r.key)).toEqual(ORDER);
    expect(v.total).toEqual({ state: "triage_required" });
  });
});

describe("regra TT · entre ciclos", () => {
  test("T1 publicado (todos ≥ 5, sem relato) e T2 com C pequeno e relato: T2 não deixa atribuir", () => {
    const t1 = publishSentinel(run({ a: { n: 8, yes: 0 }, b: { n: 6, yes: 0 }, c: { n: 5, yes: 0 } }));
    const t2 = publishSentinel(run(C_HAS_REPORT));
    if (t1.state !== "computed") throw new Error();
    expect(t1.total).toEqual({ state: "no_triage_signal" });
    // Com T1 mostrando A, B e C sem relato, T2 com relato em A ou em C publica o mesmo.
    expect(JSON.stringify(t2)).toBe(JSON.stringify(publishSentinel(run(REPORT_IN_A))));
    expect(JSON.stringify(publishBeforeTT(run(C_HAS_REPORT)))).not.toBe(JSON.stringify(publishBeforeTT(run(REPORT_IN_A))));
  });

  test("T1 retido e T2 publicado: T2 cobre todos e não aponta grupo de T1", () => {
    const t1 = publishSentinel(run(C_HAS_REPORT));
    const t2 = publishSentinel(run({ a: { n: 8, yes: 0 }, b: { n: 6, yes: 0 }, c: { n: 6, yes: 1 } }));
    if (t2.state !== "computed") throw new Error();
    expect(t1.state === "computed" && t1.total).toEqual({ state: "indisponivel" });
    expect(t2.partitions[0]!.recortes.find((r) => r.key === "c")!.disclosure).toEqual({ state: "triage_required" });
  });
});

describe("regra TT · 1000 cenários aleatórios", () => {
  test("todo cenário com recorte protegido publica o MESMO objeto; sem a regra, publicaria vários", () => {
    let s = 23;
    const rand = () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    let risky = 0;
    const withRule = new Set<string>();
    const withoutRule = new Set<string>();
    for (let i = 0; i < 1000; i++) {
      const spec = Object.fromEntries(ORDER.map((g) => {
        const n = Math.floor(rand() * 10);
        return [g, { n, yes: Math.floor(rand() * (n + 1) * (rand() < 0.3 ? 1 : 0)) }];
      }));
      const r = run(spec);
      const v = publishSentinel(r);
      if (ORDER.some((g) => spec[g]!.n < 5)) {
        risky++;
        if (v.state === "computed") {
          expect(v.total).toEqual({ state: "indisponivel" });
          expect(v.partitions[0]!.recortes).toEqual([]);
        }
        withRule.add(JSON.stringify(v));
        withoutRule.add(JSON.stringify(publishBeforeTT(r)));
      }
    }
    expect(risky).toBeGreaterThan(300);
    expect(withRule.size).toBe(1);
    expect(withoutRule.size).toBeGreaterThan(1);
  });
});
