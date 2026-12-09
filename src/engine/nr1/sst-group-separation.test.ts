// S2 · cadastro de grupos expostos × estado de publicação (SST designado).
// Prova: cruzar as duas visões não aponta qual grupo foi suprimido — nem por diferença, nem pela
// ordem, nem pela quantidade de linhas, nem entre ciclos.
import { describe, expect, test } from "bun:test";
import { computeCoverage, type CoverageRecorteInput } from "./coverage-engine";
import { buildInventoryDraft, type InventoryGroupInput } from "./inventory-draft-engine";
import { computeSentinelTriage, SENTINEL_CONFIG_SYNTHETIC_V1, type SentinelRespondent } from "./sentinel-triage-engine";
import { maskInventoryGroups, publishSentinelAllOrNothing, splitCadastroPublicacao } from "./sst-group-separation";

const ORDER = ["a", "b", "c"];
const cov = (n: Record<string, number>): CoverageRecorteInput[] => ORDER.map((key) => ({ key, responses: n[key]!, headcount: 20 }));
const view = (n: Record<string, number>) => splitCadastroPublicacao(ORDER, computeCoverage(cov(n)));
/** O que o SST consegue cruzar: grupos do cadastro que têm leitura própria publicada. */
const withOwnReading = (v: ReturnType<typeof view>) => v.cadastro.filter((g) => v.coverage.recortes.some((r) => r.key === g));
/** Forma pública sem os valores do total (que não identificam grupo). */
const shape = (v: ReturnType<typeof view>) => ({ cadastro: v.cadastro, publication: v.publication, rows: v.coverage.recortes.map((r) => r.key), total: v.coverage.total.state });

const NONE = { a: 14, b: 9, c: 8 };
const C_OUT = { a: 14, b: 9, c: 3 };
const B_OUT = { a: 14, b: 2, c: 8 };
const A_OUT = { a: 4, b: 9, c: 8 };
const BC_OUT = { a: 14, b: 2, c: 3 };

describe("S2 · cadastro × publicação", () => {
  test("sem supressão: publicado, uma linha por grupo do cadastro, na ordem declarada", () => {
    const v = view(NONE);
    expect(v.publication).toBe("publicado");
    expect(withOwnReading(v)).toEqual(ORDER);
  });

  test("diferença: com qualquer supressão, cadastro − publicação = todos (nunca um grupo específico)", () => {
    for (const n of [C_OUT, B_OUT, A_OUT, BC_OUT]) {
      const v = view(n);
      expect(v.publication).toBe("retido");
      expect(withOwnReading(v)).toEqual([]);
    }
  });

  test("ordem e contagem de linhas: a forma é idêntica qualquer que seja o grupo suprimido", () => {
    const shapes = [C_OUT, B_OUT, A_OUT, BC_OUT].map((n) => shape(view(n)));
    for (const s of shapes) expect(s).toEqual(shapes[0]!);
    expect(view(C_OUT).cadastro).toEqual(view(NONE).cadastro);
  });

  test("500 cenários: grupos com leitura própria são sempre nenhum ou todos", () => {
    let s = 7;
    const rand = () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    for (let i = 0; i < 500; i++) {
      const n = Object.fromEntries(ORDER.map((k) => [k, Math.floor(rand() * 16)]));
      const own = withOwnReading(view(n));
      expect(own.length === 0 || own.length === ORDER.length).toBe(true);
    }
  });

  test("entre ciclos: T1 publicado e T2 retido têm a mesma forma em T2 seja qual for o grupo que caiu", () => {
    const t1 = view(NONE);
    const t2 = [C_OUT, B_OUT, A_OUT].map((n) => shape(view(n)));
    expect(t1.publication).toBe("publicado");
    expect(t2[0]).toEqual(t2[1]);
    expect(t2[1]).toEqual(t2[2]);
    expect(t2[0]!.rows).toEqual([]);
  });
});

describe("S2 · inventário e triagem seguem a mesma regra", () => {
  const groups = (visible: Record<string, boolean>): InventoryGroupInput[] =>
    ORDER.map((groupId) => ({ groupId, visible: visible[groupId]!, dimensions: visible[groupId] ? [{ dimensionId: "d1", load: 70 }] : [] }));
  const signals = (g: InventoryGroupInput[]) =>
    buildInventoryDraft({
      groups: g,
      dimensionIds: ["d1"],
      registry: { dimensions: [{ id: "d1", label: "D1", isOutcome: false }], drivers: [], links: [], cells: [] } as never,
      evidence: [],
      reviews: [],
      factors: [{ id: "f1", dimensionIds: ["d1"], controlKeys: [] }],
    }).lines.map((l) => [l.groupId, l.signal.state]);

  test("inventário retido: todos os grupos ficam iguais (nenhum marcado como protegido sozinho)", () => {
    const cOut = signals(maskInventoryGroups(groups({ a: true, b: true, c: false }), "retido"));
    const bOut = signals(maskInventoryGroups(groups({ a: true, b: false, c: true }), "retido"));
    expect(cOut).toEqual(bOut);
    expect(new Set(cOut.map(([, s]) => s))).toEqual(new Set(["protected"]));
  });

  test("triagem: com recorte protegido, nenhum recorte é listado; sem proteção, todos", () => {
    const people = (sizes: Record<string, number>): SentinelRespondent[] =>
      ORDER.flatMap((g) => Array.from({ length: sizes[g]! }, () => ({ recortes: { grupo: g }, answers: { "21": 0 } })));
    const run = (sizes: Record<string, number>) =>
      publishSentinelAllOrNothing(
        computeSentinelTriage({ config: SENTINEL_CONFIG_SYNTHETIC_V1, respondents: people(sizes), partitions: [{ id: "grupo", keys: ORDER }], disclosurePartition: "grupo", dataOrigin: "synthetic" }),
      );
    const cOut = run({ a: 8, b: 6, c: 3 });
    const bOut = run({ a: 8, b: 3, c: 6 });
    const all = run({ a: 8, b: 6, c: 6 });
    if (cOut.status !== "computed" || bOut.status !== "computed" || all.status !== "computed") throw new Error();
    expect(cOut.partitions[0]!.recortes).toEqual([]);
    expect(cOut).toEqual(bOut);
    expect(all.partitions[0]!.recortes.map((r) => r.key)).toEqual(ORDER);
  });
});
